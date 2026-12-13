/* campus-brush.js: 🖌️ 송촌 붓글씨 교실. 주말 10~16시 대덕, 송촌 동네(daedeok-songchon, 260m), 하루 한 번.
   - 한 시간 수업에 글자 셋. 글자마다 자모 단추(진짜와 헛것이 섞임)를 쓰는 순서대로(초성, 중성, 종성) 누른다. 틀리면 먹물 번짐.
   - 세 글자가 끝나면 작품 한 장. 친구에게 선물하면(그 친구 이름 첫 글자를 한 번 더 써서) 우정 +4, 아니면 가방에 두고 보면 마음이 차분해진다.
   - 수업에 함께 다니는 어르신들(지어낸 인물)과 세 번째 수업부터 말을 트고, 다섯 번째에 낙관(도장)을 받는다.
   이벤트 brush {miss, gift, n}
   API: KRPG.brush = {open(), start(), stroke(j), gift(id), keep(), jamo(ch), state, cur}  저장 "kaist.brush.v1"  끄기 ?brush=0, 시험 ?brushany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]brush=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.brush.v1", ANY = /[?&]brushany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  let S = { day: -1, n: 0, gifts: 0, clean: 0, seal: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
  // 한글 한 글자를 쓰는 순서대로 자모로
  const jamo = ch => { const c = ch.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171) return [ch]; const jo = c % 28, ju = ((c - jo) / 28) % 21, ch0 = Math.floor(c / 588); return [CHO[ch0], JUNG[ju], JONG[jo]].filter(Boolean); };
  // [글자, 뜻]
  const WORDS = [["벗", ["친구", "friend"]], ["꿈", ["꿈", "dream"]], ["봄", ["봄", "spring"]], ["길", ["길", "path"]], ["힘", ["힘", "strength"]], ["별", ["별", "star"]], ["숲", ["숲", "forest"]], ["빛", ["빛", "light"]], ["정", ["정", "affection"]], ["물", ["물", "water"]], ["달", ["달", "moon"]], ["멋", ["멋", "style"]]];
  const DECOY = "ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅎㅏㅓㅗㅜㅡㅣ";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const openNow = () => ANY || ((wd() === 0 || wd() === 6) && h() >= 10 && h() < 16);
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.brushwork) K.bag.ITEMS.brushwork = { ic: "🖌️", n: ["붓글씨 한 장", "Brush calligraphy sheet"], price: 0, buff: 10, d: ["송촌 붓글씨 교실에서 쓴 글씨. 보면 10분 동안 XP +10%", "Calligraphy from the Songchon class. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    let R = null, dialog = null;
    // 글자 하나의 단추: 진짜 자모와 헛것 둘, 섞어서
    const pad = (w, k) => { const real = jamo(w), pool = [...DECOY].filter(x => !real.includes(x)), fake = [pool[mix(w + k) % pool.length], pool[mix(k + w + "x") % pool.length]].filter((x, i, a) => a.indexOf(x) === i); const all = [...real, ...fake].map((j, i) => ({ j, i, r: i < real.length })); return all.sort((a, b) => mix(d() + w + a.i) - mix(d() + w + b.i)); };
    function start() {
      if (R || S.day === d() || !near() || !openNow()) return null;
      const base = mix("bw" + d() + S.n), picks = [];
      for (let i = 0; picks.length < 3 && i < 40; i++) { const w = WORDS[mix(base + ":" + i) % WORDS.length]; if (!picks.includes(w)) picks.push(w); }
      R = { words: picks, i: 0, k: 0, miss: 0, done: false }; R.pads = picks.map((w, k) => pad(w[0], k)); S.day = d(); save(); return R;
    }
    const cur = () => R && R.words[R.i] ? jamo(R.words[R.i][0]) : null;
    // j: 지금 글자 단추 가운데 몇 번째(pads 순서)
    function stroke(j) {
      if (!R || R.done) return null;
      const p = R.pads[R.i]?.[j], want = cur(); if (!p || !want) return null;
      if (p.j !== want[R.k]) { R.miss++; return { ok: false }; }
      R.k++;
      if (R.k < want.length) return { ok: true };
      R.i++; R.k = 0;
      if (R.i < R.words.length) return { ok: true, next: true };
      R.done = true; return { ok: true, end: true };
    }
    function finish(giftTo) {
      if (!R || !R.done) return null;
      const r = R; R = null; S.n++; if (!r.miss) S.clean++; if (giftTo) S.gifts++;
      const seal = S.n >= 5 && !S.seal; if (seal) S.seal = 1; save(); reg();
      K.rpg?.addXP?.(r.miss ? 30 : 45, L("붓글씨 교실", "Calligraphy class")); K.clock?.advance?.(60); K.life?.add?.("fun", 8);
      if (seal) K.rpg?.addXP?.(40, L("낙관 받음", "Got a seal stamp"));
      K.emit("brush", { miss: r.miss, gift: giftTo || null, n: S.n });
      return { ...r, gift: giftTo || null, seal };
    }
    function gift(id) {
      if (!R || !R.done || !friends().includes(id)) return null;
      K.bonds?.add?.(id, 4, "brush"); return finish(id);
    }
    function keep() { if (!R || !R.done) return null; K.bag?.add?.("brushwork", 1); return finish(null); }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "brush"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🖌️ 송촌 붓글씨 교실", "🖌️ Songchon Calligraphy Class"));
    const elders = () => S.n >= 2 ? L("옆자리 할아버지가 먹을 갈아 주신다. \"오늘도 왔네, 젊은 선비.\"", "The grandpa next to you grinds ink for you. \"Back again, young scholar.\"") : L("어르신 넷 사이에 앉았다. 다들 나를 힐끔 본다.", "You sit among four elders. They all sneak a glance at you.");
    function writeView(last) {
      const w = R.words[R.i], want = jamo(w[0]);
      const parts = [title(), el("p", "sub", L(`${R.i + 1}/3번째 글자, 먹물 번짐 ${R.miss}`, `Character ${R.i + 1}/3, ink blots ${R.miss}`))];
      if (last) parts.push(el("p", "say", last));
      const big = el("div", null, w[0]); big.style.cssText = "font-size:64px;text-align:center;font-family:serif;line-height:1.1"; parts.push(big);
      parts.push(el("p", "sub", L(`${w[1][0] !== w[0] ? `뜻: ${w[1][0]}. ` : ""}쓰는 순서대로 누르세요 (${R.k}/${want.length})`, `Meaning: ${w[1][1]}. Tap the strokes in writing order (${R.k}/${want.length})`)));
      const sofar = el("p", null, want.slice(0, R.k).join(" ") || " "); sofar.style.cssText = "font-size:22px;text-align:center;min-height:28px"; parts.push(sofar);
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;justify-content:center";
      R.pads[R.i].forEach((p, j) => { const b = btn(p.j, () => { const r = stroke(j); if (!r) return; if (r.end) return doneView(); writeView(r.ok ? (r.next ? L("선생님: \"획이 살아 있네. 다음 글자.\"", "Teacher: \"Lively stroke. Next one.\"") : null) : L("먹물이 번졌다. 선생님: \"붓은 천천히. 순서가 반이야.\"", "Ink blots. Teacher: \"Slowly with the brush. Order is half of it.\"")); }); b.dataset.j = j; b.style.minWidth = "44px"; b.style.fontSize = "20px"; box.append(b); });
      parts.push(box); frame(parts);
    }
    function doneView() {
      const parts = [title(), el("p", null, L(`화선지에 '${R.words.map(w => w[0]).join(" ")}' 석 자가 말라 간다.`, `Three characters dry on the rice paper: '${R.words.map(w => w[0]).join(" ")}'.`))];
      const fs = friends();
      if (fs.length) {
        parts.push(el("p", "sub", L("친구에게 선물할까요? 구석에 그 친구 이름 첫 글자를 한 자 더 써 넣어요.", "Give it to a friend? You'll add the first letter of their name in the corner.")));
        const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of fs) { const b = btn(`🎁 ${emo(id)} ${nm(id)}`, () => { const r = gift(id); if (r) endView(r); }); b.dataset.gift = id; box.append(b); }
        parts.push(box);
      }
      const k = btn(L("🎒 내가 간직하기", "🎒 Keep it"), () => { const r = keep(); if (r) endView(r); }); k.id = "brush-keep"; k.style.marginTop = "8px"; parts.push(k);
      frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, r.miss ? L("🖌️ 오늘 수업 끝", "🖌️ Class done") : L("🌟 먹물 한 방울 안 튀었다", "🌟 Not a single blot")); h3.id = "brush-done";
      const parts = [title(), h3];
      if (r.gift) parts.push(el("p", null, L(`${nm(r.gift)}에게 건넸다. "이거 액자에 넣을 거야. 진짜로."`, `You hand it to ${nm(r.gift)}. "I'm framing this. For real."`)));
      else parts.push(el("p", null, L("둘둘 말아 가방에 넣었다.", "You roll it up and tuck it in your bag.")));
      if (S.n >= 3) parts.push(el("p", "say", L("어르신들: \"다음 주에도 와. 젊은 사람 있으니까 교실이 환해.\"", "The elders: \"Come next week too. The room's brighter with someone young.\"")));
      if (r.seal) parts.push(el("p", "say", L("선생님이 작은 돌 도장을 내민다. \"이제 네 이름으로 낙관 찍어도 된다.\"", "The teacher holds out a small stone seal. \"You can stamp your own name now.\"")));
      parts.push(el("p", "sub", L(`XP +${r.miss ? 30 : 45}${r.seal ? ", 낙관 +40" : ""}`, `+${r.miss ? 30 : 45} XP${r.seal ? ", seal +40" : ""}`)));
      frame(parts);
    }
    function open() {
      if (R) return R.done ? doneView() : writeView();
      const parts = [title()];
      if (S.day === d()) { parts.push(el("p", null, L("오늘 수업은 들었어요. 다음 주말에 또 와요.", "You had class today. See you next weekend."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네 주민센터 2층이에요. 버스로 가요.`, `It's on the second floor of the community center in ${pname()}. Take a bus.`))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("토, 일요일 10시부터 16시까지 수업해요.", "Classes on Saturdays and Sundays, 10:00 to 16:00."))); return frame(parts); }
      parts.push(el("p", null, elders()));
      parts.push(el("p", null, L("선생님: \"한글은 쓰는 순서만 알아도 반은 된다. 오늘은 석 자.\"", "Teacher: \"Know the stroke order and Hangul is half done. Three characters today.\"")));
      const go = btn(L("🖌️ 붓 들기", "🖌️ Pick up the brush"), () => { if (start()) writeView(); }); go.id = "brush-go"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => R ? { ic: "🖌️", color: "#5d6d7e", t: L("붓글씨 수업 중", "In calligraphy class"), m: `${Math.min(R.i + 1, 3)}/3`, go: () => open() } : null);
    K.brush = { open, start, stroke, gift, keep, jamo, get state() { return S; }, get cur() { return R; } };
  });
})();
