// Browser-level smoke test for the procedural human hand rig, with visible review renders.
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
    rig.position.set(0, 0, 0);
    K.scene.add(rig);
    rig.updateMatrixWorld(true);
    K.camera.position.set(2.25, 1.85, 4.8);
    K.camera.lookAt(0, .93, 0);
    const handPosition = new K.T.Vector3();
    leftFist.getWorldPosition(handPosition);
    return {
      leftFistPreserved: leftFist.name === "fist" && leftFist.isMesh,
      rightFistPreserved: rightFist.name === "fist" && rightFist.isMesh,
      wrists: [leftWrist, rightWrist].every(Boolean),
      fingers: leftFingers.every(Boolean) && rightFingers.every(Boolean),
      distalJoints: leftFingers.every(x => x.getObjectByName("distal-joint")) && rightFingers.every(x => x.getObjectByName("distal-joint")),
      thumbs: !!leftWrist.getObjectByName("thumb-root") && !!rightWrist.getObjectByName("thumb-root"),
      wristsRemainNeutral: u.wrists.every(x => x.rotation.x === 0 && x.rotation.y === 0 && x.rotation.z === 0),
      playerScale: rig.scale.y,
      handPosition: handPosition.toArray()
    };
  });
  console.log("human rig browser", JSON.stringify(result));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: out + "/human-rig-full-body.png" });
  await page.evaluate(() => {
    const K = window.__g, rig = K.scene.children.find(x => x.userData?.wrists);
    if (!rig) throw new Error("Review rig was not attached to scene");
    const hand = rig.userData.elbowL.children[1], position = new K.T.Vector3();
    hand.getWorldPosition(position);
    K.camera.position.set(position.x + .52, position.y + .30, position.z + 1.15);
    K.camera.lookAt(position.x, position.y - .04, position.z);
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: out + "/human-rig-hand-closeup.png" });
  if (!result.leftFistPreserved || !result.rightFistPreserved || !result.wrists || !result.fingers || !result.distalJoints || !result.thumbs || !result.wristsRemainNeutral) {
    throw new Error("Human rig browser assertion failed: " + JSON.stringify(result));
  }
  if (errors.length) throw new Error("Browser errors: " + errors.join(" | "));
  await page.close();
};
