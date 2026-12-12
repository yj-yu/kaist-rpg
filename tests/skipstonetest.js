const assert = require("node:assert/strict");
const path = require("node:path");

module.exports = async ({browser,base,out}) => {
  for (const [mode,isMobile,width] of [["pc",false,700],["touch",true,390]]) {
    const page=await browser.newPage({viewport:{width,height:700},isMobile,hasTouch:isMobile});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    try {
      await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
      await page.goto(base+"?avatar=classic&gfx=low&play=off&server=off&weather=off",{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.nature?.ponds?.length && document.querySelector("#skipstone-btn"),null,{timeout:120000});
      const spot=await page.evaluate(()=>{
        const K=__g,P=K.player,N=K.nature;
        K.renderer.setSize(210,160,false);K.closeCard();N.ice=0;
        for(const pond of N.ponds) for(const [px,pz] of pond.p) for(let k=0;k<12;k++) {
          const a=k*Math.PI/6, dx=Math.sin(a),dz=Math.cos(a);
          const x=px+2*dx,z=pz+2*dz;
          if(P.blocked(x,z) || N.inPond(x,z)!=null || N.inPond(x+dx*5,z+dz*5)!=null)continue;
          if(![3,5,8].every(d=>N.inPond(x-dx*d,z-dz*d)!=null))continue;
          P.pos.set(x,K.walkHeightAt(x,z),z);P.cam.yaw=a;
          return {x,z,a,name:pond.name};
        }
        throw Error("No reachable bank beside mapped pond");
      });
      await page.waitForFunction(()=>__g.skipstone.btn===true,null,{timeout:10000});
      const button=page.locator("#skipstone-btn");
      assert.equal(await button.isVisible(),true);
      // Reverse the view in place. The pond and the possible throw must leave the reticle together.
      await page.evaluate(a=>{__g.player.cam.yaw=a+Math.PI;},spot.a);
      await page.waitForFunction(()=>__g.skipstone.btn===false,null,{timeout:10000});
      assert.equal(await button.isVisible(),false);
      await page.evaluate(a=>{__g.player.cam.yaw=a;},spot.a);
      await button.waitFor({state:"visible",timeout:10000});
      if(isMobile) await button.tap();
      else await page.keyboard.press("k");
      const flight=await page.evaluate(()=>{
        const K=__g,P=K.player.pos,rock=K.scene.getObjectByName("skipstone");
        const front=K.camera.getWorldDirection(new K.T.Vector3());front.y=0;front.normalize();
        const dx=rock.position.x-P.x,dz=rock.position.z-P.z;
        return {visible:rock.visible,forwardDot:(dx*front.x+dz*front.z)/Math.hypot(dx,dz)};
      });
      assert.equal(flight.visible,true);assert.ok(flight.forwardDot>.98,"stone travels toward the centre of the screen");
      await page.screenshot({path:path.join(out,"skipstone-"+mode+".png")});
      await page.waitForFunction(()=>!__g.scene.getObjectByName("skipstone").visible,null,{timeout:30000});
      const record=await page.evaluate(()=>({last:__g.skipstone.last,best:__g.skipstone.best}));
      assert.ok(record.best>=record.last && record.last>=0);
      console.log(mode,JSON.stringify({pond:spot.name,forwardDot:flight.forwardDot,...record}));
      assert.deepEqual(errors,[]);
    } finally { await page.close(); }
  }
};
