// Browser-level smoke test for the procedural human hand rig.
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(base + "index.html?gfx=mid", { waitUntil: "commit" });
  await page.waitForFunction(() => window.__g && window.__g.makeStudent && window.__g.player?.mesh, null, { timeout: 90000 });
  const result = await page.evaluate(() => {
    const K = window.__g, rig = K.makeStudent(), u = rig.userData;
    const leftFist = u.elbowL.children[1], rightFist = u.elbowR.children[1];
    const leftWrist = leftFist.getObjectByName("wrist");
    const rightWrist = rightFist.getObjectByName("wrist");
    const leftFingers = [1,2,3,4].map(i => leftWrist.getObjectByName("finger-" + i));
    const rightFingers = [1,2,3,4].map(i => rightWrist.getObjectByName("finger-" + i));
    K.humanGait(rig, 1.2, true, false, 1);
    return {
      leftFistPreserved: leftFist.name === "fist" && leftFist.isMesh,
      rightFistPreserved: rightFist.name === "fist" && rightFist.isMesh,
      wrists: [leftWrist, rightWrist].every(Boolean),
      fingers: leftFingers.every(Boolean) && rightFingers.every(Boolean),
      distalJoints: leftFingers.every(x => x.getObjectByName("distal-joint")) && rightFingers.every(x => x.getObjectByName("distal-joint")),
      thumbs: !!leftWrist.getObjectByName("thumb-root") && !!rightWrist.getObjectByName("thumb-root"),
      wristMotionFinite: u.wrists.every(x => Number.isFinite(x.rotation.x) && Number.isFinite(x.rotation.z)),
      playerScale: K.player.mesh.scale.y
    };
  });
  console.log("human rig browser", JSON.stringify(result));
  await page.screenshot({ path: out + "/human-rig-browser.png" });
  if (!result.leftFistPreserved || !result.rightFistPreserved || !result.wrists || !result.fingers || !result.distalJoints || !result.thumbs || !result.wristMotionFinite) {
    throw new Error("Human rig browser assertion failed: " + JSON.stringify(result));
  }
  if (errors.length) throw new Error("Browser errors: " + errors.join(" | "));
  await page.close();
};
