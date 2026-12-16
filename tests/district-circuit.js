// Run with tests/run.js. Validate the actual game scene, including inferred positions.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
  const page=await browser.newPage({viewport:{width:600,height:340}});
  try{
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb);
    });
    await page.goto(base+"?gfx=low&city=off&play=off&avatar=classic&server=off",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.districtShopfronts&&__g?.roadCovers?.grates&&__g?.roadCovers?.manholes,null,{timeout:150000});
    const result=await page.evaluate(()=>{
      const k=__g,roads=window.KaistDistrictRoadSurvey.streets;
      const {poles,boards}=k.districtStreetProps.list;
      if(k.scene.getObjectByName("district-shop-contacts")||k.scene.getObjectByName("district-alley-contacts"))throw Error("Low tier contact pass");
      const {bags,pots,basins,mirrors}=k.districtAlleyProps;
      // Check each fitted centre, not just the first vessel of the row.
      if(basins.length!==pots.length*3)throw Error("Incomplete planter row");
      const shop=k.buildings.find(o=>o.b.osm===476615327);
      const [[sx,sz],,,[ex,ez]]=shop.p;
      const length=Math.hypot(ex-sx,ez-sz);
      const tx=(ex-sx)/length,tz=(ez-sz)/length;
      const front=basins.filter(({x,z})=>{
        const u=(x-sx)*tx+(z-sz)*tz,d=(z-sz)*tx-(x-sx)*tz;
        if(d<0||d>1.1)return false;
        if(u>2.7&&u<5.18)throw Error("Blocked restaurant door at Eoeun 23");
        return u>=5.18&&u<=9;
      });
      if(front.length!==3)throw Error("Missing Eoeun 23 window planters");
      const {bikes,tables}=k.districtShopfronts;
      const lanes=new Set(["primary","secondary","tertiary","residential","unclassified","living_street","primary_link","secondary_link","tertiary_link"]);
      const invalid=[];
      for(const [kind,items] of Object.entries({boards,bikes,mirrors,pots,basins,bags,tables})){
        items.forEach(({x,y,z},index)=>{
          if(!Number.isFinite(x+y+z)||k.buildingAt(x,z)||k.waterAt(x,z)!==null||lanes.has(k.roadAt(x,z)?.type))
            invalid.push({kind,index,x,z});
        });
      }
      // Both satellite crowns initially put a trunk in a mapped approach.
      for(const id of [1530567977,1530567981]){
        const [x,z]=k.buildings.find(({b})=>b.osm===id).b.door;
        const nearby=k.trees.points.filter(([a,b])=>Math.abs(a-x)<4 && b<z && z-b<5);
        if(nearby.some(([a])=>Math.abs(a-x)<1.25))throw Error("Blocked entrance "+id);
      }
      const samples=Object.values(roads).flat();
      const probe=k.scene.getObjectByName("district-utility-poles");
      const counts=samples.map(([x,z])=>{
        probe.userData.refreshForCamera({position:{x,z}});
        return probe.count;
      });
      // Check actual window instances at every station, including partial
      // groups at the ends of sectors. Do not depend on the grouping size.
      const T=k.T, camera=new T.PerspectiveCamera(58,16/9,.1,230);
      const m=new T.Matrix4(),box=new T.Box3(),frustum=new T.Frustum();
      const sectors=[],shells=[],plants=[];
      k.scene.updateMatrixWorld(true);
      let trimmedPlants=0;
      k.scene.traverse(o=>{
        if(o.isInstancedMesh && o.parent.isLOD &&
            (o.name.startsWith("terrain-tree-") || o.parent.name.startsWith("roadside-") || o.name.startsWith("district-twigs-")))
          plants.push(o);
        if(o.isMesh && o.name.startsWith("campus-walls-") && Number.isFinite(o.geometry.drawRange.count))
          shells.push(o);
        if(o.isInstancedMesh && o.name.startsWith("campus-windows-"))sectors.push(o);
      });
      // Geometry on the synthetic sidewalk at Nongdae 10 must clear
      // the road material's slope bias, yet stay close to the walk.
      // Probe the actual batched casting on both sides of the trunk.
      const bike=k.buildings.find(({b})=>b.osm===1531059559);
      const west=window.KaistDistrictKit.edges({polygon:bike.p}).find(e=>e.index===3);
      const [rootX,,rootZ]=west.at(west.len-.61,0,3.22);
      const grateClearance=[-.26,.26].map(delta=>{
        const x=rootX+delta,z=rootZ,h=k.walkHeightAt(x,z);
        const ray=new T.Raycaster(new T.Vector3(x,h+.1,z),new T.Vector3(0,-1,0),0,.2);
        const hit=ray.intersectObjects(shells,false)[0];
        if(!hit)throw Error('Missing tree grate at Nongdae 10');
        return hit.point.y-h;
      });
      const extraIndexBytes=shells.reduce((n,{geometry:g})=>
        n+(g.index.count-g.drawRange.count)*g.index.array.BYTES_PER_ELEMENT,0);
      let clipped=0,partial=0,farDraws=0,nearDraws=0;
      for(const [x,z,bearing] of samples){
        const angle=bearing*Math.PI/180;
        camera.position.set(x,k.hAt(x,z)+1.65,z);
        camera.lookAt(x+Math.sin(angle),camera.position.y+Math.tan(Math.PI/90),z-Math.cos(angle));
        camera.updateMatrixWorld();
        frustum.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
        for(const o of plants){
          if(!frustum.intersectsObject(o))continue;
          const total=o.count;
          o.onBeforeRender(k.renderer,k.scene,camera);
          const end=o.count;
          o.onAfterRender();
          if(o.count!==total || end>total || end<0)throw Error("Tree batch count");
          for(let i=end;i<total;i++){
            o.getMatrixAt(i,m);
            box.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld));
            if(frustum.intersectsBox(box))throw Error("Missing visible tree "+[x,z,o.name,i]);
          }
          trimmedPlants+=total-end;
        }
        for(const o of shells){
          if(!frustum.intersectsObject(o))continue;
          const g=o.geometry,full=g.drawRange.count;
          o.onBeforeRender(k.renderer,k.scene,camera);
          const {start,count}=g.drawRange;
          if(start+count>g.index.count || (start<full && start+count>full))
            throw Error('Mixed sill LOD ranges '+o.name);
          if(count>0){
            if(start>=full)farDraws++;
            else nearDraws++;
          }
          o.onAfterRender();
          if(g.drawRange.start!==0 || g.drawRange.count!==full)throw Error('Wrong shadow indices '+o.name);
        }
        for(const o of sectors){
          if(!frustum.intersectsObject(o))continue;
          const n=o.count,g=o.geometry;
          o.onBeforeRender(k.renderer,k.scene,camera);
          const drawn=g.drawRange.count===0?0:o.count;
          if(drawn>0 && drawn<n)partial++;
          clipped+=n-drawn;
          o.onAfterRender();
          if(n!==o.count || g.drawRange.start!==0 || g.drawRange.count!==Infinity)
            throw Error('Window draw not restored '+o.name);
          for(let i=drawn;i<n;i++){
            o.getMatrixAt(i,m);
            box.copy(g.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld));
            if(frustum.intersectsBox(box))throw Error('Visible pane dropped '+[x,z,bearing,o.name,i]);
          }
        }
      }
      const placed=boards.filter(b=>b.estimatedFor!=null);
      const wire=k.scene.getObjectByName("district-wires");
      const lowSurfaceBytes=["district-utility-poles","district-utility-transformers","district-aframe-boards",
        "district-alley-bags","district-alley-pots","district-alley-mirrors","district-delivery-bikes","district-street-tables"]
        .map(name=>k.scene.getObjectByName(name)).filter(Boolean)
        .reduce((n,m)=>n+(m.geometry.attributes.surfaceClass?.array.byteLength||0),0);
      const lowCovers=[k.roadCovers.grates,k.roadCovers.manholes].map(m=>({
        count:m.count,lambert:m.material.isMeshLambertMaterial,bump:!!m.material.bumpMap,
        surface:m.material.userData.coverSurface
      }));
      return {
        grateClearance,trimmedPlants,extraIndexBytes,nearDraws,farDraws,clipped,partial,roads:Object.keys(roads).length,points:samples.length,
        inside:samples.filter(([x,z])=>k.buildingAt(x,z)).length,
        buildings:[0,1].map(id=>k.buildings.filter(o=>o.b.district===id).length),
        counts:[poles,boards,bikes,mirrors,pots,bags,tables].map(group=>group.length),
        estimates:placed.length,invalid:invalid.length,conflicts:invalid,
        minPoles:Math.min(...counts),maxPoles:Math.max(...counts),
        wireFallback:wire?.isLineSegments===true,
        lowMirrorLens:!!k.scene.getObjectByName("district-alley-mirror-lenses"),lowSurfaceBytes,lowCovers
      };
    });
    console.log(JSON.stringify(result));
    assert.deepEqual(errors,[]);
    assert(result.trimmedPlants>0);
    assert(result.grateClearance.every(h=>h>.025 && h<.05));
    assert(result.nearDraws>0 && result.farDraws>0 && result.extraIndexBytes>0);
    assert(result.partial>0 && result.clipped>0);
    assert(result.roads>=30 && result.points>=341);
    assert(result.buildings.every(n=>n>0));
    assert.equal(result.inside,0);
    assert.deepEqual(result.conflicts,[]);
    assert(result.maxPoles>result.minPoles);
    assert(result.estimates>0 && result.counts.slice(0,5).every(n=>n>0));
    assert(result.wireFallback&&!result.lowMirrorLens,result);
    assert.equal(result.lowSurfaceBytes,0);
    assert(result.lowCovers.every(c=>c.count>0&&c.lambert&&!c.bump&&c.surface==="flat-low"),result);
  }finally{await page.close();}
};
