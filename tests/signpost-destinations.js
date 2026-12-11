const assert=require("node:assert/strict");
const path=require("node:path");

module.exports=async({browser,base,out})=>{
  const failures=[];
  for(const [label,touch,lang] of [["keyboard",false,"ko"],["touch",true,"en"]]){
    const page=await browser.newPage({viewport:{width:touch?390:720,height:680},isMobile:touch,hasTouch:touch});
    const errors=[];page.on("pageerror",e=>errors.push(e.message));
    try{
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        // Keep the real interaction and HUD loop; this check needs no 3D frame rendering.
        const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=cb=>{
          if(cb.name==="frame"){window.signpostFrame=cb;return 0;}
          return raf(cb);
        };
      });
      await page.goto(base+"?gfx=low&play=off&avatar=classic&lang="+lang,{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.signposts?.posts?.length && __g.wayfinding && window.signpostFrame,null,{timeout:120000});
      const site=await page.evaluate(()=>{
        const K=__g;K.closeCard();K.renderer.render=()=>{};
        let now=performance.now();performance.now=()=>now;
        window.refreshSignpost=()=>{for(let i=0;i<24;i++)window.signpostFrame(now+=1000/60);};
        const existing=K.wayfinding.current()?.building?.b.d;
        for(const p of K.signposts.posts.filter(s=>s.to.length===3 && !s.to.includes(existing))){
          for(let j=0;j<8;j++){
            const a=j*Math.PI/4, x=p.x+1.1*Math.cos(a),z=p.z+1.1*Math.sin(a);
            if(K.player.blocked(x,z))continue;
            K.player.pos.set(x,K.walkHeightAt(x,z),z);
            const buildings=p.to.map(c=>K.buildings.find(b=>b.b.in && b.b.d===c));
            const first=buildings.find(b=>!K.rpg.state.seen[K.rpg.key(b)])||buildings[0];
            const n=p.to.indexOf(first.b.d);
            window.refreshSignpost();
            return {arms:p.to,expected:[...p.to.slice(n),...p.to.slice(0,n),first.b.d]};
          }
        }
        throw Error("No accessible three-way signpost");
      });
      const use=()=>touch?page.locator("#b-act").tap():page.keyboard.press("e");
      const hint=page.locator("#hint");
      const steps=[];
      for(const code of site.expected){
        const name=await page.evaluate(c=>{const b=__g.buildings.find(b=>b.b.d===c && b.b.in).b;return I18N.lang==="en" && b.en || b.n;},code);
        if(!steps.length)await hint.filter({hasText:name}).waitFor({state:"visible",timeout:12000});
        await use();
        const pin=await page.evaluate(()=>{
          window.refreshSignpost();
          const K=__g,t=K.wayfinding.current(),b=t?.building;
          if(!b)return null;
          const entry=K.interiors.entries.find(e=>e.building===b.b);
          return {code:b.b.d,point:t.point,expected:window.KaistWayfinding.doorPoint(entry)||b.c};
        });
        steps.push(pin?.code);
        assert.equal(pin?.code,code,"the next action follows the next physical arrow: "+steps.join(" → "));
        assert.deepEqual(pin.point,pin.expected);
        const next=site.expected[steps.length];
        if(next){
          const nextName=await page.evaluate(c=>{const b=__g.buildings.find(b=>b.b.d===c && b.b.in).b;return I18N.lang==="en" && b.en || b.n;},next);
          assert.ok((await hint.textContent()).includes(nextName),"the prompt names the next building");
        }
      }
      await hint.screenshot({path:path.join(out,"signpost-destinations-"+label+".png")});
      console.log(label,steps.join(" → "));assert.deepEqual(errors,[]);
    }catch(e){failures.push(label+" "+e.message);}
    finally{await page.close();}
  }
  assert.deepEqual(failures,[]);
};
