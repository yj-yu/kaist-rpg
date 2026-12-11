// WebGL regression for two measured footprints in KoreaWorld revision 1bead1e.
// Set DAEJEON_DATA to render the full measured 63_265 tile locally.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

module.exports = async ({browser,base,out}) => {
  const page = await browser.newPage({viewport:{width:900,height:540}});
  const errors = [];
  page.on('pageerror',error => errors.push(error.message));
  const file = 'chunks/63_265.json';
  const record = {tx:63,tz:265,file,bounds:[-2331.3,-250.8,-1823.4,247.5]};
  const measured = [
    {id:'kr:63:265:137',p:[[-1981.6,-10.5],[-1987.3,9.7],[-2003.4,5.3],[-1997.7,-14.9]],c:[-1992.5,-2.6],h:30.5},
    {id:'kr:63:265:94',p:[[-2015.4,-70.4],[-2019.3,-56],[-2030.1,-58.8],[-2026.2,-73.2]],c:[-2022.8,-64.6],h:17}
  ];
  const full = process.env.DAEJEON_DATA && path.join(process.env.DAEJEON_DATA,file);
  const chunk = full && fs.existsSync(full) ? fs.readFileSync(full,'utf8') : JSON.stringify({b:measured,r:[],signs:[]});
  await page.route('**/gung-seam/**', route => route.fulfill({contentType:'application/json', body:
    route.request().url().endsWith('manifest.json') ? JSON.stringify({schema:1,regions:[{chunks:[record]}]}) : chunk}));
  try {
    await page.goto(base+'index.html?gfx=low',{waitUntil:'commit'});
    await page.waitForFunction(() => window.__g?.player,null,{timeout:90000});
    await page.addScriptTag({url:base+'daejeon-city-mask.js'});
    await page.addScriptTag({url:base+'daejeon-city-stream.js'});
    const result = await page.evaluate(async buildings => {
      const game=window.__g, T=game.T, mask=window.KaistCityMask, [overlap,neighbour]=buildings;
      const stream=await window.KaistCityStream.create(game,{heightAt:game.hAt,mask,manifestURL:'gung-seam/manifest.json'});
      try {
        stream.update(...overlap.c);
        await stream.whenIdle();
        const camera=new T.PerspectiveCamera(48,900/540,0.5,1800);
        const [x,z]=overlap.c, y=game.hAt(x,z);
        camera.position.set(x-70,y+75,z+75);
        camera.lookAt(x,y+5,z-22);
        game.renderer.render(game.scene,camera);
        const picture=game.renderer.domElement.toDataURL('image/png').split(',')[1];
        return {originalAreaOwns:mask.overlapsBuilding(overlap.p), legacyBuildings:game.buildings.length,
          cityDuplicate:stream.buildingAt(...overlap.c)?.id || null,
          cityNeighbour:stream.buildingAt(...neighbour.c)?.id || null, ready:stream.readyAt(x,z),picture};
      } finally { stream.dispose(); }
    },measured);
    assert.equal(result.ready,true);
    assert.equal(result.originalAreaOwns,false);
    assert(result.legacyBuildings>1000);
    assert.equal(result.cityDuplicate,null);
    assert.equal(result.cityNeighbour,measured[1].id);
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,'daejeon-gung-boundary.png'),Buffer.from(result.picture,'base64'));
    delete result.picture;
    console.log(JSON.stringify(result));
  } finally { await page.close(); }
};
