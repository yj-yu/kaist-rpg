/* 대전 시내 낮빛: 캠퍼스 시계(campus-clock.js)가 정한 빛을 시내에서만 고쳐 쓴다.
   - 하늘광(반구광)과 환경광을 낮춰 그늘진 쪽 벽과 나무 아래가 실제처럼 어두워지게 하고, 해를 조금 세게 한다.
     (거리뷰와 같은 시점 비교: 반구광 1.1, 환경광 .45에서는 해 쪽과 그늘 쪽 차이가 거의 없어 그림이 납작했다.)
   - 그림자 상자를 플레이어 둘레 ±90 m에서 ±150 m(중간 단계 ±120 m)로 넓혀 길 건너 건물과 가로수 그림자도 보이게 한다.
   - 하늘: 한 가지 색 배경 대신 지평선(안개 색)에서 천정(짙은 파랑)으로 바뀌는 둥근 하늘 하나(그리기 호출 1번).
     불투명 목록 맨 앞에 깊이 없이 그리므로 별, 건물, 나무는 모두 그 위에 그려진다. 밤에는 배경색과 거의 같다.
   캠퍼스로 돌아오면 1초 동안 원래 값으로 돌아간다. ?light=old 로 끌 수 있다(비교용). */
(function () {
  "use strict";
  const K = window.KRPG;
  if (!K || new URLSearchParams(location.search).get("light") === "old") return;
  K.onBuilt(() => {
    const T = K.T, scene = K.scene, sun = K.sun, hemi = K.hemi;
    if (!sun || !hemi) return;
    const ambient = scene.children.find(o => o.isAmbientLight);
    const shadowCam = sun.castShadow ? sun.shadow.camera : null;
    const box0 = shadowCam ? shadowCam.right : 90, box1 = K.tier === "high" ? 150 : 120;
    const bias0 = sun.shadow.bias, normalBias0 = sun.shadow.normalBias;
    // 시계가 마지막으로 쓴 값(우리가 쓴 값과 다르면 시계가 새로 쓴 것).
    const base = { hemi: hemi.intensity, amb: ambient ? ambient.intensity : 0, sun: sun.intensity };
    const wrote = { hemi: NaN, amb: NaN, sun: NaN };

    // 둥근 하늘: 불투명 목록에서 가장 먼저 그린다(깊이 검사, 기록 없음). 배경처럼 톤 매핑을 하지 않고,
    // 지평선은 안개 색과 같아 먼 건물이 하늘에 녹는다.
    const uniforms = { uHorizon: { value: new T.Color() }, uZenith: { value: new T.Color() } };
    const sky = new T.Mesh(new T.SphereGeometry(900, 24, 12), new T.ShaderMaterial({
      uniforms, side: T.BackSide, depthTest: false, depthWrite: false, fog: false, toneMapped: false,
      vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `uniform vec3 uHorizon, uZenith; varying vec3 vDir;
        void main(){
          float h = clamp(vDir.y, 0., 1.);
          vec3 c = mix(uHorizon, uZenith, pow(h, .6));
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    }));
    sky.name = "daejeon-sky-dome"; sky.renderOrder = -1e6; sky.frustumCulled = false; sky.visible = false;
    scene.add(sky);
    const ZENITH = new T.Color("#3f7cc6");

    let city = 0;
    const state = { get city() { return city; }, box: box0 };
    K.daejeonLighting = state;
    K.onFrame((dt) => {
      // 시내로 들어온 플레이어(inCity), 또는 캠퍼스 지도 밖으로 걸어 나간 플레이어.
      const P = K.player, b = K.bounds, pos = P?.pos;
      const outside = !!(pos && b && (pos.x < b[0] - 40 || pos.x > b[2] + 40 || pos.z < b[1] - 40 || pos.z > b[3] + 40));
      const inCity = !!(K.daejeon?.active?.size && (P?.inCity || outside));
      const target = inCity ? 1 : 0;
      if (city !== target) city = target > city ? Math.min(1, city + (dt || .016)) : Math.max(0, city - (dt || .016));
      // 시계가 다시 쓴 값이면 기준값으로 받는다.
      if (hemi.intensity !== wrote.hemi) base.hemi = hemi.intensity;
      if (ambient && ambient.intensity !== wrote.amb) base.amb = ambient.intensity;
      if (sun.intensity !== wrote.sun) base.sun = sun.intensity;
      const light = Math.min(1, Math.max(0, (base.sun - .05) / 2.15)); // 낮 1, 밤 0
      const k = city * light;
      hemi.intensity = wrote.hemi = base.hemi * (1 - .3 * k);
      if (ambient) ambient.intensity = wrote.amb = base.amb * (1 - .45 * k);
      sun.intensity = wrote.sun = base.sun * (1 + .18 * k);
      if (shadowCam) {
        const box = box0 + (box1 - box0) * city;
        if (Math.abs(box - state.box) > .5 || (city === 0 && state.box !== box0) || (city === 1 && state.box !== box1)) {
          const b = city === 0 ? box0 : city === 1 ? box1 : box;
          shadowCam.left = shadowCam.bottom = -b; shadowCam.right = shadowCam.top = b; shadowCam.updateProjectionMatrix();
          // 칸이 커진 만큼 그림자 여드름을 막는 치우침도 키운다.
          sun.shadow.bias = bias0 * b / box0; sun.shadow.normalBias = normalBias0 * b / box0;
          state.box = b;
        }
      }
      sky.visible = city > 0;
      if (sky.visible) {
        const bg = scene.background;
        sky.position.copy(K.camera.position);
        uniforms.uHorizon.value.copy(bg);
        uniforms.uZenith.value.copy(bg).lerp(ZENITH, .8 * light * city);
      }
    });
  });
})();
