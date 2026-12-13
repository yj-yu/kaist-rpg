/* campus-memorialday.js: 🇰🇷 국경일과 현충일. 게임 달력의 3월 1일(삼일절), 8월 15일(광복절)엔 기숙사 카드에 '창문에 태극기 달기' 단추가, 6월 6일(현충일) 오전 10시엔 사이렌과 묵념 창이 뜬다.
   - 태극기: 그날 6~19시 기숙사 카드에서 한 번. XP 조금, 기록 한 줄.
   - 현충일: 9시 50분~10시 10분 사이 어디서든 알림과 창. 멈춰 서서 묵념하면(정해진 초 동안 움직이지 않기) 기록이 남는다. 움직이면 다시.
     국립대전현충원은 도시철도 1호선 현충원역 근처에 있다는 안내 한 줄.
   - 장난스러운 글은 쓰지 않는다.
   이벤트 memorialDay {kind: flag|silence, holiday, year}
   API: KRPG.memorialDay = {open(), holiday(), flag(), silence(), state}  저장 "kaist.memorialday.v1"  끄기 ?memorialday=0, 시험 ?memorialany=1(날짜 무시, 명절 고르기는 &memorialhol=jun6 처럼 이름으로), 묵념 초 ?silencesec=n */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]memorialday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.memorialday.v1", ANY = /[?&]memorialany=1\b/.test(location.search);
  const FORCE = (location.search.match(/[?&]memorialhol=(\w+)/) || [])[1];
  const SEC = +((location.search.match(/[?&]silencesec=(\d+)/) || [])[1] || 20);
  const HOL = {
    mar1: [3, 1, ["삼일절", "Independence Movement Day"], ["1919년 3월 1일 만세 운동을 기억하는 날.", "Remembering the March 1st Movement of 1919."]],
    jun6: [6, 6, ["현충일", "Memorial Day"], ["나라를 위해 목숨을 바친 분들을 기리는 날. 오전 10시에 사이렌이 울리면 1분 동안 묵념한다.", "A day to honor those who gave their lives for the country. At 10 a.m. a siren sounds for a minute of silence."]],
    aug15: [8, 15, ["광복절", "Liberation Day"], ["1945년 8월 15일 광복을 기념하는 날.", "Marking liberation on August 15, 1945."]]
  };
  let S = { done: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, done: o.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 };
    const h = () => K.clock?.hour ?? 12;
    function holiday() {
      if (ANY) return FORCE && HOL[FORCE] ? FORCE : "mar1";
      const c = cal(); return Object.keys(HOL).find(k => HOL[k][0] === c.month && HOL[k][1] === c.date) || null;
    }
    const tag = k => `${k}:${cal().year}`;
    const flagNow = () => { const k = holiday(); return k && k !== "jun6" && (ANY || (h() >= 6 && h() < 19)) && !S.done[tag(k) + ":flag"]; };
    const sirenNow = () => holiday() === "jun6" && (ANY || (h() >= 9 + 50 / 60 && h() < 10 + 10 / 60)) && !S.done[tag("jun6") + ":silence"];
    function flag() {
      if (!flagNow()) return null;
      const k = holiday(); S.done[tag(k) + ":flag"] = 1; save();
      K.rpg?.addXP?.(15, L("태극기 달기", "Hanging the flag"));
      K.emit("memorialDay", { kind: "flag", holiday: k, year: cal().year });
      return { k };
    }
    function silence() {
      if (!sirenNow()) return null;
      S.done[tag("jun6") + ":silence"] = 1; save();
      K.rpg?.addXP?.(20, L("현충일 묵념", "Memorial Day silence"));
      K.emit("memorialDay", { kind: "silence", holiday: "jun6", year: cal().year });
      return { ok: true };
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !flagNow()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#memorialday-card")?.remove();
      const box = el("div", "fact"); box.id = "memorialday-card";
      const b = el("button", null, L(`🇰🇷 ${P(HOL[holiday()][2])}, 창문에 태극기 달기`, `🇰🇷 ${P(HOL[holiday()][2])}: hang the flag in your window`)); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });
    let tick = 0, shown = "";
    K.onFrame(dt => {
      tick += dt; if (tick < 2) return; tick = 0;
      if (!sirenNow() || shown === tag("jun6") || document.querySelector("dialog[open]")) return;
      shown = tag("jun6");
      K.toast?.(L("🕯️ 오전 10시, 현충일 사이렌이 울린다.", "🕯️ 10 a.m. The Memorial Day siren sounds."), true);
      open();
    });
    (K.goalHooks = K.goalHooks || []).push(() => flagNow() ? { ic: "🇰🇷", color: "#6c8ebf", t: L(`오늘은 ${P(HOL[holiday()][2])}`, `Today is ${P(HOL[holiday()][2])}`), m: L("기숙사 창문에 태극기 달기", "Hang the flag in your dorm window"), later: true, go: () => open() } : null);

    let dialog = null, timer = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "memorialday"; document.body.append(dialog); dialog.addEventListener("close", () => { if (timer) { clearInterval(timer); timer = null; } }); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      const k = holiday(), parts = [el("h2", null, k ? `${k === "jun6" ? "🕯️" : "🇰🇷"} ${P(HOL[k][2])}` : L("🇰🇷 국경일", "🇰🇷 National days"))];
      if (msg) { const p = el("p", "say", msg); p.id = "memorialday-say"; parts.push(p); }
      if (!k) { if (!msg) parts.push(el("p", null, L("삼일절, 광복절엔 기숙사 창문에 태극기를 달고, 현충일 오전 10시엔 사이렌에 맞춰 묵념해요.", "On March 1 and August 15 you can hang the flag in your dorm window. On June 6 at 10 a.m., pause for the siren."))); return frame(parts); }
      parts.push(el("p", null, P(HOL[k][3])));
      if (k === "jun6") {
        parts.push(el("p", "sub", L("국립대전현충원은 도시철도 1호선 현충원역 가까이에 있다.", "Daejeon National Cemetery is near Hyeonchungwon Station on Line 1.")));
        if (sirenNow()) {
          const bar = el("p", "sub"); bar.id = "memorialday-bar";
          const b = btn(L("🕯️ 멈춰 서서 묵념하기", "🕯️ Stand still in silence"), () => {
            if (timer) return;
            const p0 = K.player?.pos ? [K.player.pos.x, K.player.pos.z] : null; let left = SEC;
            bar.textContent = L(`${left}초`, `${left}s`);
            timer = setInterval(() => {
              const p = K.player?.pos; if (p0 && p && Math.hypot(p.x - p0[0], p.z - p0[1]) > 0.5) { clearInterval(timer); timer = null; bar.textContent = L("움직였다. 다시 멈춰 서 보자.", "You moved. Stand still and try again."); return; }
              left--; bar.textContent = left > 0 ? L(`${left}초`, `${left}s`) : "";
              if (left <= 0) { clearInterval(timer); timer = null; silence(); open(L("사이렌이 멎는다. 주변 사람들도 하나둘 고개를 든다.", "The siren fades. People around you slowly raise their heads.")); }
            }, 1000);
          });
          b.id = "memorialday-silence"; parts.push(b, bar);
        } else if (S.done[tag("jun6") + ":silence"]) parts.push(el("p", null, L("오늘 오전 10시에 묵념했다.", "You paused in silence at 10 a.m. today.")));
        else parts.push(el("p", null, L("오전 10시에 사이렌이 울려요.", "The siren sounds at 10 a.m.")));
        return frame(parts);
      }
      if (flagNow()) { const b = btn(L("🇰🇷 창문에 태극기 달기", "🇰🇷 Hang the flag"), () => { if (flag()) open(L("창틀에 태극기를 단다. 바람에 천이 조용히 흔들린다. 건너편 방 창문에도 하나둘 보인다.", "You fix the flag to the window frame. The cloth stirs in the wind. A few appear in windows across the way.")); }); b.id = "memorialday-flag"; parts.push(b); }
      else parts.push(el("p", null, L("오늘 창문에 태극기를 달았다.", "Your flag is up today.")));
      frame(parts);
    }
    K.memorialDay = { open, holiday, flag, silence, get state() { return S; } };
  });
})();
