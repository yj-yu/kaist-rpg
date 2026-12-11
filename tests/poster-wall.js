const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

module.exports = async ({ browser, base, out }) => {
  for (const lang of ["ko", "en"]) {
    const page = await browser.newPage({viewport: {width: 700, height: 420}});
    try {
      await page.addInitScript(() => localStorage.setItem("kaist.worldLetter.v1", "1"));
      await page.goto(base + "?gfx=low&lang=" + lang, {waitUntil: "commit"});
      await page.waitForFunction(() => window.__g?.posterWall, null, {timeout: 120000});
      const result = await page.evaluate(() => {
        const K = window.__g;
        const {wall, posters} = K.posterWall;
        const atlas = posters.material.map.image;
        const inkMasks = [];
        // Sample just the illustration. Paper colour and titles must not distinguish the cells.
        const ctx = atlas.getContext("2d");
        for (let i = 0; i < 8; i++) {
          const col = (i % 4) * 256, row = (i >> 2) * 256;
          const pixels = ctx.getImageData(col + 32, row + 42, 192, 82).data;
          const paper = ctx.getImageData(col + 6, row + 42, 1, 1).data;
          let mask = "";
          for (let k = 0; k < pixels.length; k += 16) {
            const distance = Math.abs(pixels[k] - paper[0]) + Math.abs(pixels[k+1] - paper[1]) + Math.abs(pixels[k+2] - paper[2]);
            mask += distance > 100 ? "1" : "0";
          }
          inkMasks.push(mask);
        }
        const faces = posters.geometry.attributes.position;
        // Face the two sheets on the second panel from the path at reading distance.
        const yc = (faces.getY(4) + faces.getY(6)) / 2;
        const zc = (faces.getZ(4) + faces.getZ(10)) / 2;
        const camera = K.camera.clone();
        camera.aspect = 700 / 420;
        camera.updateProjectionMatrix();
        camera.position.set(K.posterWall.x - 2.4, yc + .24, zc);
        camera.lookAt(K.posterWall.x, yc, zc);
        let wallDraws = 0, paperDraws = 0;
        wall.onBeforeRender = () => wallDraws++;
        posters.onBeforeRender = () => paperDraws++;
        K.renderer.setSize(700, 420, false);
        K.renderer.render(K.scene, camera);
        return {atlas: [atlas.width, atlas.height], sheets: faces.count / 4, wallDraws, paperDraws,
          shapes: new Set(inkMasks).size, hasInk: inkMasks.every(s => s.includes("1")),
          shot: K.renderer.domElement.toDataURL("image/png")};
      });
      assert.deepEqual(result.atlas, [1024, 512]);
      assert.equal(result.sheets, 11);
      assert.equal(result.shapes, 8);
      assert.ok(result.hasInk);
      assert.deepEqual([result.wallDraws, result.paperDraws], [1,1]);
      if (out) fs.writeFileSync(path.join(out, "poster-wall-" + lang + ".png"), Buffer.from(result.shot.split(",")[1], "base64"));
    } finally { await page.close(); }
  }
};
