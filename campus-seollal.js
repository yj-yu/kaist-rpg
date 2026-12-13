/* campus-seollal.js: 🧧 설날 윷놀이와 떡국. 설 연휴(2027년 2월 6~9일, 2028년 1월 25~27일)에 고향에 안 간 친구 하나와 기숙사 휴게실에서 윷놀이 한 판.
   - 윷가락 넷: 도 4/16, 개 6/16, 걸 4/16, 윷 1/16, 모 1/16. 윷, 모가 나오면 한 번 더. 말은 하나씩, 바깥길 20칸을 먼저 돌면 이긴다.
     상대 말이 있는 칸에 서면 그 말을 잡아 처음으로 돌려보내고 한 번 더 던진다.
   - 끝나면 떡국 한 그릇(배부름 +60). 이기면 친구 우정 +4, 지면 +2(그래도 재밌었으니). 연휴마다 한 판.
   이벤트 seollal {id, win, caught}
   API: KRPG.seollal = {open(), start(id), toss(), active(), state, cur}  저장 "kaist.seollal.v1"  끄기 ?seollal=0, 시험 ?seollalany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]seollal=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.seollal.v1", ANY = /[?&]seollalany=1\b/.test(location.search), GOAL = 20;
  const DATES = { 2027: [2, 6, 9], 2028: [1, 25, 27] };
  let S = { done: {}, n: 0, wins: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, done: o.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  // 0~15 → 도(4) 개(6) 걸(4) 윷(1) 모(1)
  const THROW = [[4, 1, "도", "Do"], [6, 2, "개", "Gae"], [4, 3, "걸", "Geol"], [1, 4, "윷", "Yut"], [1, 5, "모", "Mo"]];
  const roll = r => { let v = r % 16; for (const t of THROW) { if (v < t[0]) return t; v -= t[0]; } return THROW[0]; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 };
    const active = () => { if (ANY) return true; const c = cal(), w = DATES[c.year]; return !!w && c.month === w[0] && c.date >= w[1] && c.date <= w[2]; };
    const yearKey = () => String(cal().year);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    let G = null;
    function start(id) {
      if (G || !active() || S.done[yearKey()] || !friends().includes(id)) return null;
      G = { id, me: 0, them: 0, turn: "me", k: 0, log: [], caught: 0, seed: mix("yut" + yearKey() + id + (K.clock?.day ?? 0)), done: false };
      return G;
    }
    // 한 번 던지기(내 차례). 상대 차례는 이어서 자동으로 던진다.
    function step(who) {
      const t = roll(mix(G.seed + ":" + G.k++)); let extra = t[1] >= 4;
      const other = who === "me" ? "them" : "me";
      G[who] = Math.min(GOAL, G[who] + t[1]);
      if (G[who] < GOAL && G[who] === G[other] && G[other] > 0) { G[other] = 0; extra = true; if (who === "me") G.caught++; G.log.push([who, t, "catch"]); }
      else G.log.push([who, t, null]);
      if (G[who] >= GOAL) { G.done = who; return; }
      if (!extra) G.turn = other;
    }
    function toss() {
      if (!G || G.done || G.turn !== "me") return null;
      const from = G.log.length;
      step("me");
      for (let i = 0; i < 20 && !G.done && G.turn === "them"; i++) step("them");
      const r = { log: G.log.slice(from), done: G.done };
      if (G.done) finish();
      return r;
    }
    function finish() {
      const win = G.done === "me";
      S.done[yearKey()] = 1; S.n++; if (win) S.wins++; save();
      K.bonds?.add?.(G.id, win ? 4 : 2, "seollal");
      K.rpg?.addXP?.(win ? 60 : 40, L("설날 윷놀이", "New Year yut game")); K.life?.add?.("hunger", 60); K.life?.add?.("fun", 15); K.clock?.advance?.(60);
      K.emit("seollal", { id: G.id, win, caught: G.caught });
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "seollal"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🧧 설날 윷놀이", "🧧 New Year yut nori"));
    const track = () => {
      const box = el("div"); box.id = "yut-track"; box.style.cssText = "display:grid;grid-template-columns:repeat(10,1fr);gap:2px;margin:8px 0";
      for (let i = 1; i <= GOAL; i++) { const c = el("div", null, (G.me === i ? "🔴" : "") + (G.them === i ? "🔵" : "") || "·"); c.style.cssText = "height:26px;display:flex;align-items:center;justify-content:center;background:#1d2a3e;border-radius:5px;font-size:14px"; box.append(c); }
      return box;
    };
    const say = e => { const [who, t, c] = e; const w = who === "me" ? L("나", "Me") : nm(G.id); return `${w}: ${L(t[2], t[3])} (${t[1]})${c ? L(" 잡았다!", " caught!") : ""}`; };
    function gameView(last) {
      const parts = [title(), el("p", "sub", L(`🔴 나 ${G.me}/${GOAL}, 🔵 ${nm(G.id)} ${G.them}/${GOAL}`, `🔴 Me ${G.me}/${GOAL}, 🔵 ${nm(G.id)} ${G.them}/${GOAL}`)), track()];
      if (last) { const lg = el("div", "sub"); lg.id = "yut-log"; lg.textContent = last.map(say).join(" → "); parts.push(lg); }
      if (G.done) {
        const h3 = el("h3", null, G.done === "me" ? L("🎉 내가 이겼다!", "🎉 I won!") : L(`😆 ${nm(G.id)} 승리`, `😆 ${nm(G.id)} wins`)); h3.id = "yut-done";
        parts.push(h3, el("p", null, L("한 판 끝나고 휴게실 전자레인지에 데운 떡국을 나눠 먹었다. 한 살 더 먹었다.", "After the game you share rice cake soup warmed in the lounge microwave. One year older.")));
      } else { const b = btn(L("🥢 윷 던지기", "🥢 Throw the sticks"), () => { const r = toss(); if (r) gameView(r.log); }); b.id = "yut-toss"; b.style.fontSize = "18px"; parts.push(b); }
      frame(parts);
    }
    function open() {
      if (G && !G.done) return gameView();
      const parts = [title()];
      if (!active()) { parts.push(el("p", null, L("설 연휴에 열려요.", "Opens during the Lunar New Year holiday."))); return frame(parts); }
      if (S.done[yearKey()]) { parts.push(el("p", null, L("올해 윷놀이는 했어요. 새해 복 많이 받아요!", "You've played this year. Happy New Year!"))); return frame(parts); }
      const fs = friends();
      if (!fs.length) { parts.push(el("p", null, L("기숙사가 텅 비었다. 다들 고향에 갔나 보다.", "The dorm is empty. Everyone must have gone home."))); return frame(parts); }
      parts.push(el("p", null, L("기숙사 휴게실. 고향에 못 간 사람들이 윷가락을 꺼냈다. 누구랑 할까?", "The dorm lounge. Those who didn't go home have pulled out yut sticks. Who's your opponent?")));
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const id of fs.slice(0, 8)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (start(id)) gameView(); }); b.dataset.vs = id; box.append(b); }
      parts.push(box); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => !ANY && active() && !S.done[yearKey()] && friends().length ? { ic: "🧧", color: "#c0392b", t: L("설날 윷놀이", "New Year yut nori"), m: L("기숙사 휴게실", "Dorm lounge"), go: () => open() } : null);
    K.seollal = { open, start, toss, active, roll, get state() { return S; }, get cur() { return G; } };
  });
})();
