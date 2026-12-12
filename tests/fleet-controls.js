const assert = require("node:assert/strict");

const catalogue = [
  "avante","bongo","cybercab","cybertruck","grandeur","ioniq5police","modely",
  "pcx","ray","roadster","rover","shuttle","sl63","sonata","sorento","tucson"
].sort();

module.exports = async ({browser,base}) => {
  for (const mobile of [false,true]) {
    const page=await browser.newPage(mobile
      ? {hasTouch:true,isMobile:true,viewport:{width:390,height:844}} : {});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    try {
      await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
      await page.goto(base+"?gfx=low&lang=en");
      await page.locator("#c-close").click({timeout:90000});
      await page.evaluate(async()=>{
        const K=__g, V=K.vehicles;
        await K.ground.userData.ready;
        const hooks=K.frameHooks.splice(0);
        let time=performance.now();
        window.frames=n=>{
          for (let i=0;i<n;i++) {
            time+=1000/60;
            for (const hook of hooks) hook(1/60,time,1/60);
          }
        };
        // Present each actual traffic actor at the same unobstructed road for the
        // keyboard and touch entry handlers. The autonomous taxi stays on its own route.
        const original=new Map();
        window.prepare=id=>{
          V.releasePlayer();
          if (window.subject && original.has(subject)) {
            Object.assign(subject,original.get(subject));
            subject.mesh.position.set(subject.x,K.walkHeightAt(subject.x,subject.z)+.035,subject.z);
            subject.mesh.rotation.set(0,subject.yaw,0);
          }
          const car=V.fleet.find(v=>v.modelId===id);
          window.subject=car;
          original.set(car,{x:car.x,z:car.z,yaw:car.yaw,s:car.s,mode:car.mode,speed:car.speed,driver:car.driver});
          if (!car.autonomous) {
            Object.assign(car,{x:168,z:-671,yaw:Math.atan2(123.7,31.9),mode:"parked",speed:0,driver:false});
            car.occupant.visible=false;
          } else { car.speed=0; car.wait=1; }
          car.mesh.position.set(car.x,K.walkHeightAt(car.x,car.z)+.035,car.z);
          car.mesh.rotation.set(0,car.yaw,0);car.mesh.updateMatrixWorld(true);
          const {doorSide,handleZ}=car.mesh.userData;
          const pos=car.mesh.localToWorld(new K.T.Vector3(doorSide*(car.spec.width/2+.70),0,handleZ));
          K.player.pos.set(pos.x,K.walkHeightAt(pos.x,pos.z),pos.z);
          frames(2);
        };
      });
      const frame=n=>page.evaluate(n=>frames(n),n);
      const board=async id=>{
        await page.evaluate(id=>prepare(id),id);
        if (mobile) await page.locator("#b-act").tap(); else await page.keyboard.press("e");
        await page.evaluate(()=>{
          for (let i=0;i<500 && __g.vehicles.active!==subject;i++) frames(1);
          frames(4);
        });
        assert.equal(await page.evaluate(()=>__g.vehicles.active?.modelId),id,"board "+id);
      };
      if (!mobile) {
        // The patrol joins the roster only after the wanted dispatcher sends a unit.
        const roster=await page.evaluate(()=>{
          const K=__g;
          const random=Math.random;
          try { Math.random=()=>0; K.wanted.report("theft",0); } finally { Math.random=random; }
          for (let i=0;i<180 && !K.wanted.units.length;i++) frames(1);
          return {models:[...new Set(K.vehicles.fleet.map(v=>v.modelId))].sort(),
            patrol:K.wanted.units[0]?.car.modelId};
        });
        assert.equal(roster.patrol,"ioniq5police");assert.deepEqual(roster.models,catalogue);
        await page.waitForFunction(()=>{
          const K=__g, models=new Map(K.vehicles.fleet.map(v=>[v.modelId,v]));
          return Object.keys(FleetSpecs).every(id=>{
            const root=models.get(id).mesh;
            K.updateFleetLOD(root,150,false);
            const exists=root.getObjectByName("distant-body")?.visible;
            K.updateFleetLOD(root,2,false);
            return exists && !root.getObjectByName("distant-body").visible && root.children[0].visible;
          });
        },null,{timeout:30000});
        for (const id of ["avante","tucson","grandeur","ray","sorento","modely","cybertruck","bongo","sonata","shuttle"]) await board(id);
      }
      await board("roadster");
      const client=mobile ? await page.context().newCDPSession(page) : null;
      const touch=async (action,points)=>{
        await client.send("Input.dispatchTouchEvent",{type:action,touchPoints:points});
      };
      const buttonPoint=async name=>{
        const b=await page.locator('[data-fleet="'+name+'"]').boundingBox();
        assert.ok(b,"visible "+name+" touch button");
        return {x:b.x+b.width/2,y:b.y+b.height/2};
      };
      if (mobile) {
        const lift=await buttonPoint("lift"),boost=await buttonPoint("boost");
        await touch("touchStart",[{...lift,id:0}]); await touch("touchStart",[{...lift,id:0},{...boost,id:1}]);
      } else {
        await page.keyboard.down("Space");await page.keyboard.down("ControlLeft");await page.keyboard.down("w");
      }
      await frame(42);
      const flight=await page.evaluate(()=>({
        alt:subject.alt, boost:subject.boost, speed:subject.speed, raised:subject.mesh.position.y-__g.walkHeightAt(subject.x,subject.z),
        plume:subject.mesh.getObjectByName("boost-nozzles").children.some(nozzle=>nozzle.children[0].visible)
      }));
      assert.ok(flight.alt>4 && flight.raised>4 && flight.boost && flight.plume,JSON.stringify(flight));
      if (!mobile) assert.ok(flight.speed>15,"boost accelerates above the unboosted speed after 42 frames");
      if (mobile) await touch("touchEnd",[]);
      else {await page.keyboard.up("w");await page.keyboard.up("ControlLeft");await page.keyboard.up("Space");}
      await frame(110);
      assert.deepEqual(await page.evaluate(()=>[subject.alt,subject.boost,subject.mesh.getObjectByName("thrusters").visible]),[0,false,false]);
      await board("sl63");
      const toggle=()=>mobile ? page.locator('[data-fleet="roof"]').tap() : page.keyboard.press("r");
      for (const open of [true,false]) {
        await toggle();await frame(75);
        assert.deepEqual(await page.evaluate(()=>[subject.roofOpen,subject.roofFraction,subject.mesh.getObjectByName("soft-top").visible]),[open,Number(open),!open]);
      }
      if (!mobile) {
        for (const id of ["pcx","rover"]) {
          await board(id);
          const start=await page.evaluate(()=>[subject.x,subject.z]);
          await page.keyboard.down("w");await frame(60);await page.keyboard.up("w");
          const result=await page.evaluate(()=>{
            let rider=subject.mesh.getObjectByName("occupant-0"),visible=true;
            for (let p=rider;p;p=p.parent) visible=visible && p.visible;
            return {x:subject.x,z:subject.z,speed:subject.speed,rider:!!rider && visible,roll:subject.rollAngle};
          });
          assert.ok(result.rider && result.speed>1 && Math.hypot(result.x-start[0],result.z-start[1])>2 && Math.abs(result.roll)>.01,id+" "+JSON.stringify(result));
        }
        await board("cybercab");
        const start=await page.evaluate(()=>subject.s);
        await page.keyboard.down("s");await page.keyboard.down("d");await page.keyboard.down("Space");
        await frame(270);
        await page.keyboard.up("Space");await page.keyboard.up("d");await page.keyboard.up("s");
        const ride=await page.evaluate(()=>{
          const p=subject.route.at(subject.s), K=__g;
          return {seated:K.vehicles.passenger===subject && subject.mesh.getObjectByName("occupant-1").visible,
            hiddenDriver:!subject.occupant.visible,mode:subject.mode,s:subject.s,steer:subject.driverSteer||0,
            follows:Math.hypot(subject.x-p.x,subject.z-p.z),seatDistance:Math.hypot(subject.x-K.player.pos.x,subject.z-K.player.pos.z)};
        });
        assert.ok(ride.seated && ride.hiddenDriver && ride.mode==="traffic" && ride.s>start+2 &&
          ride.steer===0 && ride.follows<.5 && ride.seatDistance<.1,JSON.stringify(ride));
      }
      assert.deepEqual(errors,[]);
    } finally { await page.close(); }
  }
};
