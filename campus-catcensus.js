/* campus-catcensus.js: 🐾 고양이 명부 다시 쓰기. '고양이 집사 대학원생'(catkeeper)과 친한 사이(우정 2단계)가 되고 열닷새가 지나면, 선배가 비 맞아 번진 고양이 명부를 같이 다시 쓰자고 한다. 한 번만.
   - 캠퍼스 7~19시. 급식소 앞 고양이 다섯(털색, 꼬리, 발 모양이 보인다)과 번진 명부 다섯 줄(이름과 남은 특징 두 개)을 맞춘다.
   - 다 맞추면 선배가 새 명부 맨 끝 '사람' 칸에 내 이름을 적는다. 명부 한 장 복사본(가방). 선배 우정 +4(넷 이상 +1, 다섯이면 +1 더).
   - 친구 스토리의 "고양이 명부에 사람 이름을 적은 건 처음이야"를 잇는다.
   이벤트 catCensus {step: ask|done, hits}  why "catcensus"
   API: KRPG.catCensus = {open(), offer(), finish(picks), order(), CATS, ROSTER, state}  저장 "kaist.catcensus.v1"  끄기 ?catcensus=0, 시험 ?catcensusany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]catcensus=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.catcensus.v1", ANY = /[?&]catcensusany=1\b/.test(location.search), WHO = "catkeeper";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 고양이: 아이콘, 털, 꼬리, 발
  const CATS = [
    ["🐈", ["치즈색", "orange"], ["꼬리 짧음", "short tail"], ["흰 양말", "white socks"]],
    ["🐈", ["치즈색", "orange"], ["꼬리 김", "long tail"], ["양말 없음", "no socks"]],
    ["🐈‍⬛", ["까만색", "black"], ["꼬리 김", "long tail"], ["흰 양말", "white socks"]],
    ["🐈‍⬛", ["까만색", "black"], ["꼬리 짧음", "short tail"], ["양말 없음", "no socks"]],
    ["🐅", ["고등어 줄무늬", "tabby stripes"], ["꼬리 김", "long tail"], ["흰 양말", "white socks"]]
  ];
  // 명부: 이름, 번지고 남은 특징 둘, 맞는 고양이
  const ROSTER = [
    [["노랑이", "Yellowbean"], ["치즈색, 양말 신음", "orange, wears socks"], 0],
    [["먹물", "Ink"], ["까만색, 꼬리 짧음", "black, short tail"], 3],
    [["장화", "Boots"], ["흰 양말, 줄무늬", "white socks, stripes"], 4],
    [["밤톨", "Chestnut"], ["까만색, 꼬리 김", "black, long tail"], 2],
    [["단무지", "Pickle"], ["치즈색, 꼬리 김", "orange, long tail"], 1]
  ];
  let S = { at: -1, done: false, hits: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("고양이 집사 대학원생", "the cat-keeper grad student"), emo = () => K.specials?.info?.(WHO)?.emoji || "🐈";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || (h() >= 7 && h() < 19));
    // 급식소 앞에 앉은 순서(알린 날로 섞음)
    const order = () => CATS.map((_, i) => i).sort((a, b) => mix(S.at + ":cat" + a) - mix(S.at + ":cat" + b));
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.cat_roster) I.cat_roster = { ic: "📜", n: ["새 고양이 명부 복사본", "Copy of the new cat roster"], price: 0, buff: 10, d: ["노랑이, 먹물, 장화, 밤톨, 단무지. 맨 끝 '사람' 칸에 내 이름과 '츄르 잘 나눠 주는 사람'. 들고 있으면 10분 동안 XP +10%.", "Yellowbean, Ink, Boots, Chestnut, Pickle. In the last 'humans' row: my name, 'shares treats well.' Holding it gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"비가 와서 고양이 명부가 다 번졌어... 낮에 급식소 앞에서 누가 누군지 같이 맞춰 줄래?\"", "\"The rain smeared the whole cat roster... Help me figure out who's who at the feeding station, during the day?\""));
      K.emit("catCensus", { step: "ask" });
      return true;
    }
    function finish(picks) {
      if (!can() || !Array.isArray(picks) || picks.length !== ROSTER.length || picks.some(p => !CATS[p])) return null;
      const hits = picks.filter((p, i) => p === ROSTER[i][2]).length;
      S.done = true; S.hits = hits; save();
      reg(); K.bag?.add?.("cat_roster", 1);
      K.bonds?.add?.(WHO, 4 + (hits >= 4 ? 1 : 0) + (hits === 5 ? 1 : 0), "catcensus");
      K.rpg?.addXP?.(30 + hits * 8, L("고양이 명부", "Cat roster"));
      K.life?.add?.("fun", 10); K.clock?.advance?.(40);
      K.emit("catCensus", { step: "done", hits });
      return { hits };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 15 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "📜", color: "#ff8a65", t: L("번진 고양이 명부 다시 쓰기", "Rewrite the smeared cat roster"), m: L("캠퍼스 7~19시, 고양이 다섯", "On campus 7:00-19:00, five cats"), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null, picks = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "catcensus"; document.body.append(dialog); }
      const parts = [el("h2", null, L("📜 고양이 명부 다시 쓰기", "📜 Rewriting the cat roster"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L("새 명부 맨 끝 '사람' 칸에 내 이름이 있어요. 고양이들도 동의했대요.", "My name is in the last 'humans' row of the new roster. The cats agreed, apparently."))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("고양이 집사 선배와 더 친해지면 명부를 보여 줄지도 몰라요.", "Get closer to the cat keeper and they might show you the roster."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("캠퍼스에서 7~19시에 급식소 앞으로.", "Come to the feeding station on campus, 7:00-19:00."))); return fin(); }
      if (!picks) {
        parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"이름 옆 특징이 반은 지워졌어. 남은 두 개로 누가 누군지 짚어 줘.\"", "\"Half of the features next to each name washed away. Use the two left to point out who's who.\"")}`));
        const b = btn(L("🐾 급식소 앞에 앉기", "🐾 Sit by the feeding station"), () => { picks = []; open(); }); b.id = "catcensus-go"; parts.push(b);
        return fin();
      }
      const k = picks.length;
      if (k < ROSTER.length) {
        const R = ROSTER[k];
        parts.push(el("p", "sub", L(`명부 ${k + 1}/${ROSTER.length}`, `Roster ${k + 1}/${ROSTER.length}`)), el("p", "say", `📜 ${P(R[0])}: ${P(R[1])}`));
        for (const i of order()) { const c = CATS[i]; const b = btn(`${c[0]} ${P(c[1])}, ${P(c[2])}, ${P(c[3])}`, () => { picks = [...picks, i]; open(); }); b.dataset.cat = i; parts.push(b); }
        return fin();
      }
      const ps = picks; picks = null; const r = finish(ps); if (!r) return open();
      const p = el("div"); p.id = "catcensus-done";
      p.append(el("p", "sub", L(`맞게 짚은 고양이 ${r.hits}/${ROSTER.length}`, `Cats matched: ${r.hits}/${ROSTER.length}`)), el("p", "say", `${emo()} ${nm()}: ${r.hits === 5 ? L("\"다 맞았어! 그리고 마지막 줄은 고양이가 아니라... 너. '츄르 잘 나눠 주는 사람.'\"", "\"All correct! And the last line isn't a cat... it's you. 'Shares treats well.'\"") : L("\"헷갈리는 애들은 나중에 같이 다시 보자. 근데 마지막 줄은 확실해. 너야.\"", "\"We'll check the confusing ones again later. But the last line is certain. It's you.\"")}`), el("p", "sub", L("명부 복사본을 가방에 받았어요.", "You got a copy of the roster for your bag.")));
      open(p);
    }
    K.catCensus = { open, offer, finish, order, CATS, ROSTER, get state() { return S; } };
  });
})();
