// High-quality street details should use lit surfaces while low quality keeps
// its cheaper fallbacks. This inspects the actual built scene, not source text.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
  const page=await browser.newPage({viewport:{width:800,height:450}}),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  try{
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb);
    });
    await page.route("https://api.open-meteo.com/**",r=>r.fulfill({json:{current:{weather_code:0,temperature_2m:12}}}));
    await page.goto(base+"?city=off&play=off&avatar=classic&server=off&gfx=high&still=1",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.districtAlleyProps&&__g?.districtStreetProps&&__g?.trees,null,{timeout:180000});
    const result=await page.evaluate(()=>{
      const k=__g,wire=k.scene.getObjectByName("district-wires");
      const wireMeshes=wire?.isGroup?wire.children:[wire];
      const housing=k.scene.getObjectByName("district-alley-mirrors");
      const lens=k.scene.getObjectByName("district-alley-mirror-lenses");
      const alley=k.scene.getObjectByName("district-alley-contacts");
      const {pots,bags,mirrors}=k.districtAlleyProps;
      const bases=3*(pots.length+bags.length)+mirrors.length;
      if(!alley.isInstancedMesh||alley.castShadow||alley.material.depthWrite||
         !alley.material.transparent||alley.instanceMatrix.count!==bases)throw Error("Missing alley contacts");
      const mirror=mirrors[0];
      if(mirror){
        const camera={position:{x:mirror.x,z:mirror.z}};
        wire.userData.refreshForCamera(camera);
        housing.userData.refreshForCamera(camera);
        lens.userData.refreshForCamera(camera);
        alley.userData.refreshForCamera(camera);
        if(!alley.count)throw Error("Missing mirror contact");
      }
      const reed=k.scene.getObjectByName("gapcheon-reed-grass");
      const surfaceProps=["district-utility-poles","district-utility-transformers","district-aframe-boards",
        "district-alley-bags","district-alley-pots","district-alley-mirrors","district-delivery-bikes","district-street-tables"]
        .map(name=>k.scene.getObjectByName(name)).filter(Boolean).map(mesh=>({
          name:mesh.name,key:mesh.material.customProgramCacheKey(),
          classes:[...new Set(Array.from(mesh.geometry.attributes.surfaceClass?.array||[]))].sort()
        }));
      const boards=k.scene.getObjectByName("district-aframe-boards");
      const uv=boards.geometry.getAttribute("printUV");
      const printed=Array.from(uv.array).filter((v,i)=>i%2===0&&v>=0).length;
      // Compare against the submitted triangles too. A missing sidewalk
      // in walkHeightAt would otherwise pass a test of its own output.
      const surfaces=[];
      k.scene.traverse(o=>{
        if(!o.isMesh||!o.geometry.index)return;
        const apron=o.name.startsWith("district-buildings-"),entry=o.name.startsWith("campus-walls-");
        if(!apron&&!entry&&!o.name.startsWith("road-surface-"))return;
        const g=o.geometry;
        if(!g.boundingBox)g.computeBoundingBox();
        surfaces.push({g,apron,entry});
      });
      // Restore all cells before probing covers outside the player's view.
      const view=new k.T.OrthographicCamera(-5000,5000,5000,-5000,.1,10000);
      view.position.set(0,4000,0);view.up.set(0,0,-1);view.lookAt(0,0,0);
      view.updateMatrixWorld();
      k.scene.onBeforeRender(k.renderer,k.scene,view);
      const matrix=new k.T.Matrix4();
      for(const name of ["grates","manholes"]){
        const mesh=k.roadCovers[name];
        if(mesh.count!==k.roadCovers.stats[name])throw Error("Missing "+name);
        for(let i=0;i<mesh.count;i++){
          mesh.getMatrixAt(i,matrix);
          const g=mesh.geometry.clone().applyMatrix4(matrix);
          g.computeBoundingBox();
          surfaces.push({g});
        }
      }
      const ray=new k.T.Ray(),hit=new k.T.Vector3();
      const a=new k.T.Vector3(),b=a.clone(),c=a.clone();
      ray.direction.set(0,-1,0);
      function pavingHeight(p){
        let height=k.hAt(p.x,p.z);
        ray.origin.set(p.x,10000,p.z);
        // Road vertices and the near LOD (sector and mesh translations
        // cancel) are authored in world coordinates.
        for(const {g,apron,entry} of surfaces){
          const {min,max}=g.boundingBox;
          if(p.x<min.x||p.z<min.z||p.x>max.x||p.z>max.z)continue;
          const {position,tileId}=g.attributes,idx=g.index.array;
          for(let i=0;i<idx.length;i+=3){
            if(apron){
              const tile=tileId.getX(idx[i]);
              if(tile!==24&&tile!==25&&tile!==27)continue;
            }
            a.fromBufferAttribute(position,idx[i]);
            b.fromBufferAttribute(position,idx[i+1]);
            c.fromBufferAttribute(position,idx[i+2]);
            // Include entry plates and garage drains, not walls or roofs.
            if(ray.intersectTriangle(a,b,c,false,hit)&&(!entry||hit.y<=p.y+.20))
              height=Math.max(height,hit.y);
          }
        }
        return height;
      }
      function contactStats(items,feet){
        const meshGaps=[];
        const gaps=items.flatMap(i=>feet.map(([x,z])=>{
          const p=new k.T.Vector3(x,0,z).applyMatrix4(i.m);
          meshGaps.push(Math.abs(p.y-pavingHeight(p)));
          return Math.abs(p.y-k.walkHeightAt(p.x,p.z));
        }));
        return {samples:gaps.length,mean:gaps.reduce((s,n)=>s+n,0)/gaps.length,
          meshMax:Math.max(...meshGaps),meshMean:meshGaps.reduce((s,n)=>s+n,0)/meshGaps.length,
          max:Math.max(...gaps),over20mm:gaps.filter(g=>g>.02).length};
      }
      // A seated centre can still hide a step running under the base.
      // Compare both support planes at the same 12 XZ probes inside
      // the rubber foot. Do not rotate samples with the individual pot.
      function baseClearance(){
        const rows=[],individual=[];
        const normal=o=>new k.T.Vector3(0,1,0).applyEuler(
          new k.T.Euler(o.tilt||0,o.yaw,o.roll||0,"YXZ"));
        const clearance=(o,n,p,h)=>o.y-((p.x-o.x)*n.x+(p.z-o.z)*n.z)/n.y-h;
        for(const [i,pot] of k.districtAlleyProps.basins.entries()){
          const row=pots[Math.floor(i/3)],nr=normal(row),np=normal(pot);
          for(let j=0;j<12;j++){
            const angle=row.yaw+j*Math.PI/6,r=.32*.80*pot.scale;
            const p=new k.T.Vector3(pot.x+r*Math.sin(angle),pot.y,pot.z+r*Math.cos(angle));
            const h=pavingHeight(p);
            rows.push(clearance(row,nr,p,h));
            individual.push(clearance(pot,np,p,h));
          }
        }
        const stats=gaps=>{
          const abs=gaps.map(Math.abs),max=Math.max(...abs),index=abs.indexOf(max);
          const {x,z}=k.districtAlleyProps.basins[Math.floor(index/12)];
          return {samples:gaps.length,over4mm:abs.filter(d=>d>.004).length,
            mean:abs.reduce((sum,d)=>sum+d,0)/abs.length,max,x,z};
        };
        // Track the crossfall view by position, independent of spawn order.
        const base80=individual.filter((_,i)=>{
          const pot=k.districtAlleyProps.basins[Math.floor(i/12)];
          return Math.hypot(pot.x+1083.09,pot.z-884.96)<1.1;
        });
        return {rows:stats(rows),individual:{...stats(individual),
          base80Samples:base80.length,base80Max:Math.max(...base80.map(Math.abs))}};
      }
      const signs=k.districtStreetProps.list.boards;
      const supports=[-.21,.21].flatMap(x=>[-.17,.17].map(z=>[x,z]));
      const variants=[0,0,0];
      for(const sign of signs)variants[sign.variant]++;
      for(const position of [signs[0],signs.at(-1),signs[0]]){
        boards.userData.refreshForCamera({position});
        const nearby=signs.filter(v=>Math.hypot(v.x-position.x,v.z-position.z)<120);
        const attr=boards.geometry.getAttribute("posterIndex");
        if(nearby.length!==boards.count||nearby.some((v,i)=>v.variant!==attr.getX(i)))
          throw Error("Board artwork detached on camera switch");
        for(const buf of [attr,boards.instanceMatrix,boards.instanceColor]){
          if(buf.updateRanges.length!==1||buf.updateRanges[0].count!==boards.count*buf.itemSize)
            throw Error("Partial upload mismatch");
        }
      }
      const {tables,stools}=k.districtShopfronts;
      const legs=r=>[-r,r].flatMap(x=>[-r,r].map(z=>[x,z]));
      const update=k.frameHooks.find(h=>h.name==="updateStreetTables");
      const visibility=[12,18,0,1].map(hour=>{
        k.clock.setTime(hour);update();
        return ["street-tables","street-stools","table-contacts"].map(n=>k.scene.getObjectByName("district-"+n).visible);
      });
      k.clock.setTime(12);update();
      // The surveyed shoulder extends beyond the lane query at both sites.
      // Check it against terrain independently of the sign fitting code.
      const shoulders=[[-1143.912,749.604],[-520.446,935.002],[-898.545,792.695]];
      const shoulderLift=shoulders.map(([x,z])=>k.walkHeightAt(x,z)-k.hAt(x,z));
      const contacts=k.scene.getObjectByName("district-shop-contacts");
      contacts.userData.refreshForCamera({position:signs[0]});
      return {
        contactBatch:contacts.isInstancedMesh && contacts.count>0 && contacts.geometry.index.count===6 &&
          !contacts.castShadow && !contacts.material.depthWrite && contacts.material.transparent,
        variants,visibility,tableLegs:contactStats(tables,legs(.34)),stoolLegs:contactStats(stools,legs(.124)),
        shoulderLift,feet:contactStats(signs,supports),
        board201:contactStats(signs.filter(i=>i.estimatedFor==="addr-3020012200104970006012568"),supports),
        board204:contactStats(signs.filter(i=>i.estimatedFor==="addr-3020012300101000009011563"),supports),
        board212:contactStats(signs.filter(i=>i.estimatedFor==="addr-3020012300101080006010841"),supports),
        board167:contactStats(signs.filter(i=>i.estimatedFor==="addr-3020012200104090009009071"),supports),
        board91:contactStats(signs.filter(i=>i.estimatedFor===492589308),supports),
        tires:contactStats(k.districtShopfronts.bikes,[[0,-.62],[0,.62]]),
        adjusted:signs.filter(i=>i.shopAnchor).map(i=>[i.shopAnchor.yaw===i.yaw && i.shopAnchor.estimatedFor===i.estimatedFor,
          Math.hypot(i.shopAnchor.x-i.x,i.shopAnchor.z-i.z)]),
        bags:contactStats(k.districtAlleyProps.bags,[[0,0],[.42,.1],[.15,.4]]),
        footClearance:baseClearance(),
        basins:contactStats(k.districtAlleyProps.basins,[[0,0]]),rows:pots.length,
        mirrors:contactStats(k.districtAlleyProps.mirrors,[[0,0]]),
        boards:k.districtStreetProps.list.boards.length,printed,
        boardTriangles:boards.geometry.index.count/3,boardVertices:boards.geometry.attributes.position.count,
        tier:k.tier,wireMesh:wireMeshes.every(m=>m?.isMesh),
        wireLit:wireMeshes.every(m=>m?.material?.isMeshStandardMaterial),wireChunks:wireMeshes.length,
        visibleWireChunks:wireMeshes.filter(m=>m?.visible).length,
        wireNormals:wireMeshes.reduce((n,m)=>n+(m?.geometry?.attributes?.normal?.count||0),0),
        wireVertices:wireMeshes.reduce((n,m)=>n+(m?.geometry?.attributes?.position?.count||0),0),
        wireShadow:wireMeshes.some(m=>m?.castShadow),
        leafLit:k.trees.leaf.material.isMeshStandardMaterial,
        leafKey:k.trees.leaf.material.customProgramCacheKey(),
        reedLit:reed?.material?.isMeshStandardMaterial,reedRoughness:reed?.material?.roughness,
        lensPhysical:lens?.material?.isMeshPhysicalMaterial,lensClearcoat:lens?.material?.clearcoat,
        housingCount:housing?.count,lensCount:lens?.count,mirrorCount:k.districtAlleyProps.mirrors.length,
        surfaceProps
      };
    });
    assert.equal(result.tier,"high");
    assert(result.contactBatch,result);
    assert(result.variants.every(n=>n>0)&&result.variants.reduce((a,b)=>a+b)===result.boards);
    assert.deepEqual(result.visibility,[false,true,true,false].map(v=>[v,v,v]));
    assert(result.tableLegs.samples>0 && result.stoolLegs.samples===4*result.tableLegs.samples);
    assert(result.tableLegs.meshMax<=.004 && result.stoolLegs.meshMax<=.004,result);
    assert(result.shoulderLift.every(h=>Math.abs(h-.032)<1e-5),result.shoulderLift);
    assert.equal(result.feet.over20mm+result.tires.over20mm,0);
    assert(result.feet.meshMax<=.001 && result.tires.meshMax<=.02,result);
    assert(result.bags.samples>0&&result.bags.meshMax<.005,result.bags);
    assert(result.rows>0&&result.basins.samples===3*result.rows&&result.basins.meshMax<.0001,result.basins);
    for(const stats of Object.values(result.footClearance)){
      assert.equal(stats.samples,12*result.basins.samples);
      assert(Number.isFinite(stats.mean+stats.max));
    }
    for(const key of ["mean","max","over4mm"])
      assert(result.footClearance.individual[key]<=result.footClearance.rows[key],result.footClearance);
    // A row-level comparison alone misses regressions on steep banks.
    // Keep an absolute limit on both the peak and the affected count.
    assert(result.footClearance.individual.max<.0021,result.footClearance);
    assert.equal(result.footClearance.individual.over4mm,0);
    const {base80Samples,base80Max}=result.footClearance.individual;
    assert.equal(base80Samples,36);
    assert(base80Max<.00025,result.footClearance.individual);
    // Check both metrics. A smaller peak used to hide a worse mean here.
    assert.equal(result.board201.samples,4);
    assert(result.board201.meshMean<.00006 && result.board201.meshMax<.00007,result.board201);
    for(const stats of [result.board204,result.board212]){
      assert.equal(stats.samples,4);
      assert(stats.meshMean<.00003 && stats.meshMax<.00004,stats);
    }
    assert.equal(result.board167.samples,4);
    assert(result.board167.meshMax<.00013 && result.board167.meshMean<.00012,result.board167);
    assert.equal(result.board91.samples,4);
    assert(result.board91.meshMax<.0003,result.board91);
    assert(result.mirrors.samples===result.mirrorCount&&result.mirrors.meshMax<.00001,result.mirrors);
    assert(result.boards>0&&result.printed===8&&result.boardTriangles===260&&result.boardVertices<600,result);
    assert(result.feet.mean<.001 && result.tires.mean<.001,result);
    assert(result.feet.samples===904 && result.feet.meshMean<.000015 && result.feet.meshMax<.00013,result.feet);
    assert(result.adjusted.every(([sameAnchor,d])=>sameAnchor && d>0 && d<=.240001),result);
    assert(result.wireMesh&&result.wireLit&&result.wireChunks>4&&result.wireNormals===result.wireVertices&&
      result.wireVertices>1000&&result.wireVertices<100000&&!result.wireShadow,result);
    assert(result.visibleWireChunks>0&&result.visibleWireChunks<result.wireChunks,result);
    assert(result.leafLit&&result.leafKey==="foliage-near-leaves-v2",result);
    assert(result.reedLit&&result.reedRoughness===1,result);
    assert(result.lensPhysical&&result.lensClearcoat===1,result);
    assert(result.mirrorCount>0&&result.housingCount===result.lensCount&&result.lensCount>0,result);
    assert(result.surfaceProps.length===8&&result.surfaceProps.every(p=>
      p.key.startsWith("kaist-prop-surfaces-v1-")&&p.classes.some(n=>n>0)),result);
    assert.deepEqual(errors,[]);
    console.log(result);
  }finally{await page.close();}
};
