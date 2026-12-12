/* campus-graduation.js: 학위수여식 무렵(게임 달력 2월 15~28일, 8월 20~31일) 대강당(E15) 앞 사진 틀과 꽃다발 좌판, 풍선.
   자리: E15 출입구(K.entrancePlanters.doorList) 앞 7m에 사진 틀, 양옆 5m에 꽃 좌판 둘. 빈 땅이 아니면 조금씩 물러난다. 문구와 배치는 지어낸 것.
   틀과 좌판 KaistProps.near 1개 + 틀 글씨 1개 + 꽃다발과 풍선 1개(그리기 호출 3번, 그 철에만).
   E: 사진 틀 앞에서 기념사진(철마다 처음 +10XP), 좌판에서 꽃 구경. 시험: ?graduation=on */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P) return;
  const force = /[?&]graduation=on\b/.test(location.search);
  let tries = 0;
  const start = () => { const E = K.entrancePlanters; if (!E || !E.doorList) { if (tries++ < 30) setTimeout(start, 500); return; } build(E.doorList); };
  setTimeout(start, 0);
  function build(doors) {
    const door = doors.find(d => d.b && d.b.d === "E15");
    const B = K.D.b.find(b => b.d === "E15");
    if (!door && !B) return;
    let ox, oz, nx, nz;
    if (door) { ox = door.x; oz = door.z; nx = door.nx; nz = door.nz; }
    else { const w = P.nearestWay(K, B.c[0], B.c[1], ["footway", "pedestrian"]); if (!w) return; ox = w.px; oz = w.pz; const d = Math.hypot(w.px - B.c[0], w.pz - B.c[1]) || 1; nx = (w.px - B.c[0]) / d; nz = (w.pz - B.c[1]) / d; }
    const tx = -nz, tz = nx, yaw = Math.atan2(nx, nz); // 앞(+z, 글씨)이 건물 반대쪽. 찍는 사람은 바깥에서 건물을 배경으로 찍는다
    const spot = (d, side) => {
      for (let k = 0; k < 8; k++) {
        const x = ox + nx * (d + k * .8) + tx * side, z = oz + nz * (d + k * .8) + tz * side;
        if (P.free(K, x, z) && !(K.roadAt(x, z) && !/footway|pedestrian|path/.test(K.roadAt(x, z).type)) && !P.crowded(K, x, z, 1.2)) return { x, y: K.hAt(x, z), z, yaw };
      }
      return null;
    };
    const frame = spot(7, 0), stalls = [spot(6, 5), spot(6, -5)].filter(Boolean);
    if (!frame) return;
    // 사진 틀: 두 기둥과 위 판, 아래 꽃 장식. 판 글씨는 따로.
    const frameGeo = P.build(add => {
      for (const x of [-1.3, 1.3]) P.box(add, .16, 2.6, .16, x, 1.3, 0, "#f4f1e6");
      P.box(add, 2.9, .7, .12, 0, 2.75, 0, "#1f3b6e");
      for (let i = 0; i < 9; i++) add(new T.SphereGeometry(.13, 6, 4).translate(-1.2 + i * .3, .15, .1), ["#e86aa8", "#f2c230", "#f4f1e6"][i % 3]);
    });
    const stallGeo = P.build(add => {
      P.box(add, 1.6, .8, .7, 0, .4, 0, "#8a6a44");
      P.box(add, 1.7, .05, .8, 0, .82, 0, "#e8e4d6");
      for (const x of [-.8, .8]) P.box(add, .05, 2.1, .05, x, 1.05, -.3, "#5a5a5a");
      const roof = new T.BoxGeometry(1.9, .05, 1.1); roof.rotateX(-.2); add(roof.translate(0, 2.15, -.05), "#f2a6c0");
      for (let i = 0; i < 6; i++) { // 꽃다발: 포장지 원뿔과 꽃송이
        const x = -.6 + i * .24;
        add(new T.ConeGeometry(.1, .35, 6).rotateX(Math.PI).translate(x, 1.02, .1), i % 2 ? "#f4f1e6" : "#c9e2f2");
        add(new T.SphereGeometry(.1, 6, 4).translate(x, 1.24, .1), ["#e8344a", "#f2c230", "#e86aa8"][i % 3]);
      }
    });
    const balloons = P.build(add => {
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * .22, h = 3.4 + (i % 2) * .3;
        add(new T.SphereGeometry(.2, 8, 6).scale(1, 1.2, 1).translate(x + 1.5, h, 0), ["#e8344a", "#3f7fd6", "#f2c230", "#4caf6a", "#e86aa8"][i]);
        P.bar(add, [x + 1.5, h - .24, 0], [1.4, 1.2, 0], .005, "#dddddd", 3);
      }
    });
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128;
    const g = cv.getContext("2d");
    g.fillStyle = "#1f3b6e"; g.fillRect(0, 0, 512, 128);
    g.fillStyle = "#f2c230"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 46px sans-serif";
    g.fillText(L("졸업을 축하합니다", "Congratulations, Graduates"), 256, 52);
    g.fillStyle = "#f4f1e6"; g.font = "22px sans-serif"; g.fillText(L("학위수여식", "Commencement"), 256, 100);
    const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
    const face = new T.PlaneGeometry(2.8, .64).translate(0, 2.75, .065);
    const R = { range: 120, lowRange: 70, shadow: false };
    const m1 = P.near(K, frameGeo, [frame], { ...R, name: "campus-grad-frame" });
    const m2 = P.near(K, face, [frame], { ...R, name: "campus-grad-label", material: new T.MeshLambertMaterial({ map: tex }) });
    const m3 = stalls.length ? P.near(K, stallGeo, stalls, { ...R, name: "campus-grad-stalls" }) : null;
    const m4 = P.near(K, balloons, [frame], { ...R, name: "campus-grad-balloons" });
    const season = () => {
      if (force) return true;
      const s = P.season(K);
      return s.month === 2 && s.date >= 15 || s.month === 8 && s.date >= 20;
    };
    let wait = 0, on = null;
    K.onFrame(dt => {
      wait -= dt || .016; if (wait > 0) return; wait = 3;
      const o = season(); if (o === on) return; on = o;
      for (const m of [m1, m2, m3, m4]) if (m) m.mesh.visible = o;
    });
    const KEY = "kaist.graduation.v1";
    let got = ""; try { got = localStorage.getItem(KEY) || ""; } catch (e) {}
    const term = () => { const s = P.season(K); return (K.clock && K.clock.calendar ? K.clock.calendar.year : 2026) + "-" + (s.month <= 2 ? "w" : "s"); };
    const near = () => {
      const p = K.player && K.player.pos;
      if (!on || !p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
      const fx = frame.x + Math.sin(yaw) * 1.5, fz = frame.z + Math.cos(yaw) * 1.5;
      if ((fx - p.x) ** 2 + (fz - p.z) ** 2 < 5) return "frame";
      return stalls.some(s => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < 4) ? "stall" : null;
    };
    K.interactors = K.interactors || [];
    K.interactors.push({
      prompt() { const n = near(); return n === "frame" ? L("졸업 사진 틀 앞에서 기념사진", "Take a photo at the graduation frame") : n === "stall" ? L("꽃다발 좌판 구경", "Browse the flower stall") : null; },
      interact() {
        const n = near(); if (!n) return false;
        if (n === "stall") { K.toast("💐 " + L("안개꽃 섞은 꽃다발이 제일 잘 나가요. 다들 누군가의 졸업을 축하하러 왔어요.", "Bouquets with baby's breath sell best. Everyone is here for someone's big day.")); return true; }
        let msg = "📸 " + L("학사모는 없지만 틀 안에 들어가 브이. 언젠가 진짜로 설 자리예요.", "No cap and gown yet, but you strike a pose in the frame. Someday for real.");
        if (got !== term()) { got = term(); try { localStorage.setItem(KEY, got); } catch (e) {} if (K.rpg) { K.rpg.addXP(10, L("졸업 사진 틀", "Graduation frame")); msg += "  +10 XP"; } }
        K.toast(msg); K.emit && K.emit("propAction", { kind: "graduation" });
        return true;
      }
    });
    K.graduation = { frame, stalls, get on() { return !!on; } };
  }
});
