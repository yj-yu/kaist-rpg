/* kaist-campus-link.js: 공용 엔진(yj-yu/univ-rpg-template)의 소셜 모듈(campus-travel, campus-chat, campus-social,
   campus-friends)을 KAIST 판에 그대로 쓰기 위한 연결. 그 모듈들은 window.SCHOOL, window.UNIV_SERVER, K.addButton을 기대한다.
   KAIST 게임 코드와 그래픽은 건드리지 않고, 없는 것만 채운다. */
(function () {
  "use strict";
  window.SCHOOL = window.SCHOOL || { id: "kaist", short: ["KAIST", "KAIST"], full: ["한국과학기술원", "KAIST"], campus: ["대전 본원", "Daejeon main campus"] };
  // 학교 색과 상징물(공용 갈래 줄 campus-dock.js가 상태판, 줄 테두리에 쓴다)
  window.SCHOOL.colors = window.SCHOOL.colors || { main: "#004191", accent: "#7fc8ff" };
  // KAIST 대표 기능 거위는 갈래 판에 넣지 않고 줄에 바로 둔다
  window.SCHOOL.ui = Object.assign({ pin: ["goose"] }, window.SCHOOL.ui || {});
  window.SCHOOL.mascot = window.SCHOOL.mascot || { emoji: "🟦", name: ["넙죽이", "Neopjuki"] };
  if (!window.UNIV_SERVER && window.KAIST_SERVER) window.UNIV_SERVER = window.KAIST_SERVER;
  const K = window.KRPG;
  if (!K.addButton) K.addButton = (id, icon, label, fn) => {
    const m = document.getElementById("menu"), b = document.createElement("button");
    b.type = "button"; b.id = "b-" + id; b.textContent = icon; b.title = label; b.setAttribute("aria-label", label);
    b.onclick = () => { b.blur(); fn(); }; m && m.prepend(b);
    const place = () => {
      const bar = document.getElementById("hx-bar"); if (!bar || document.getElementById("hx-" + id)) return;
      const d = document.createElement("button"); d.type = "button"; d.id = "hx-" + id; d.title = label;
      const i = document.createElement("span"); i.className = "i"; i.setAttribute("aria-hidden", "true"); i.textContent = icon;
      const t = document.createElement("span"); t.textContent = label.replace(/\s*\(.*\)$/, ""); d.append(i, t);
      d.onclick = () => { d.blur(); fn(); }; bar.insertBefore(d, document.getElementById("hx-more"));
    };
    place(); setTimeout(place, 0); setTimeout(place, 1500);
    return b;
  };
  // 채팅 소켓이 연결되는 동안 방 입장/이름 변경/퇴장을 하면 hello가 전송되지 않는다.
  // 채팅 연결 완료 시 확정된 멀티플레이 상태를 다시 보내 공용 모듈은 그대로 유지한다.
  K.on("chatOpen", () => {
    const s = K.net?.status();
    if (!s) return;
    K.chat?.send({ t: "hello", ...(s.state === "online" ? { name: s.name, room: s.room } : { room: "" }) });
  });
  // 짧은 효과음(공용 엔진 K.audio.blip과 같은 꼴). 첫 입력 뒤에만 소리를 낸다.
  if (!K.audio) {
    let ctx = null;
    const start = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} };
    addEventListener("pointerdown", start, { once: true }); addEventListener("keydown", start, { once: true });
    K.audio = { blip(freq, dur, type, vol, slide) {
      if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || "sine"; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime((vol || .15) * .6, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .02);
    } };
  }
})();
