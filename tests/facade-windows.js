// Exercise the game's instanced facade mesh through WebGL at three camera distances.
// node tests/run.js tests/facade-windows.js
const assert = require("node:assert/strict");

module.exports = async ({browser, base}) => {
  const page = await browser.newPage({viewport:{width:640,height:400}});
  const shaderErrors=[];
  page.on("console",message=>{
    if (/shader error|validate_status|GL_INVALID|WebGL: INVALID/i.test(message.text())) shaderErrors.push(message.text());
  });
  try {
    await page.goto(base + "?gfx=low");
    await page.waitForFunction(() => window.__g?.buildingMeshes?.campus);
    const sample = await page.evaluate(() => {
      const {buildingMeshes, renderer} = window.__g;
      const frames = buildingMeshes.campus.filter(mesh => mesh.isInstancedMesh);
      const variants = new Set(), occupied = new Set();
      for (const mesh of frames) {
        const sash = mesh.geometry.getAttribute("sash");
        if (!sash?.isInstancedBufferAttribute || sash.count !== mesh.count)
          throw Error("창틀 유형과 실제 창문 개수가 다릅니다.");
        for (const value of sash.array) variants.add(value);
        const room=mesh.geometry.getAttribute("roomState");
        if(room.itemSize!==3 || room.count!==mesh.count) throw Error("창별 실내 정보 누락");
        for(let i=0;i<room.count;i++) occupied.add(room.getZ(i)>0);
      }
      const mesh = frames[0], parent = mesh.parent, scene = new THREE.Scene();
      const geometry = mesh.geometry, positions = geometry.getAttribute("position");
      const kinds = geometry.getAttribute("surfaceKind");
      const depth = {};
      for (let i = 0; i < kinds.count; i++) {
        const kind = kinds.getX(i), z = positions.getZ(i);
        const extent = depth[kind] ||= [Infinity, -Infinity];
        extent[0] = Math.min(extent[0], z);
        extent[1] = Math.max(extent[1], z);
      }
      // Isolate one live render batch so renderer.info counts only its triangles.
      scene.add(mesh);
      const box = mesh.boundingBox, centre = box.getCenter(new THREE.Vector3());
      const camera = new THREE.PerspectiveCamera(60,1.6,.1,3000);
      function draw(distance) {
        camera.position.set(centre.x,centre.y,box.max.z+distance);
        camera.lookAt(centre);
        renderer.render(scene,camera);
        if (renderer.info.render.calls !== 1) throw Error("창문 배치가 한 번에 그려지지 않았습니다.");
        return renderer.info.render.triangles / mesh.count;
      }
      try {
        const triangles=[2,64,640,2].map(draw);
        const uniforms=renderer.properties.get(mesh.material).uniforms;
        if(!uniforms.campusReflection) throw Error("실제 캠퍼스 반사 지도가 연결되지 않았습니다.");
        const texture=uniforms.campusReflection.value;
        const version=texture.version;
        mesh.onBeforeRender(renderer,scene,camera);
        if(texture.version!==version) throw Error("정지 중 반사 지도가 다시 그려졌습니다.");
        // Stand outdoors near a known occupied wing and face its façade.
        const e14=window.__g.buildings.find(site=>site.b.d==="E14");
        camera.position.set(e14.box[2]+5, e14.y0+1.7, e14.c[1]);
        mesh.onBeforeRender(renderer,scene,camera);
        const {data}=texture.image;
        let covered=0;
        for(let i=3;i<data.length;i+=4) if(data[i]) covered++;
        return {depth,variants:[...variants].sort(),occupied:[...occupied].sort(),triangles,
          moved:texture.version>version, covered, area:data.length/4};
      } finally {
        parent.add(mesh);
      }
    });
    assert.deepEqual(sample.variants,[0,1,2,3], "two-light, transomed, fixed and three-light sashes");
    assert.deepEqual(shaderErrors,[],"창문의 WebGL 셰이더 컴파일");
    assert.deepEqual(sample.occupied,[false,true],"시설 창과 재실 공간 창의 구분");
    assert.ok(sample.moved && sample.covered>0 && sample.covered<sample.area,"시점의 건물과 열린 방향을 함께 담는 반사 지도");
    const [near,middle,far,back] = sample.triangles;
    assert.ok(near > middle && middle > far, "each distance removes physical geometry");
    assert.equal(far,2,"the distant pane is a single quad");
    assert.equal(back,near,"close geometry returns when walking back");

    const glass = sample.depth[1][1];
    for (const kind of [2,3]) {
      const [rear,front] = sample.depth[kind];
      assert.ok(rear >= glass && front-rear > .045,"uprights and transom have metal return faces");
    }
    assert.ok(sample.depth[5][1] - glass > .18,"the sill nose projects beyond the inset pane");
    console.log("창 1개당 근거리, 중거리, 원거리 삼각형", near,middle,far);
  } finally {
    await page.close();
  }
};
