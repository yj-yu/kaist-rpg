/* campus-camping.js: 🏕️ 호숫가 캠핑. 봄(4~6월), 가을(9~10월) 토요일 14~22시, 대덕 송촌 동네(260m) 물가 캠핑장(지어낸 곳).
   - 친구를 하나에서 셋까지 데려간다. 짐 여덟 가지 가운데 넷을 챙긴다. 꼭 필요한 넷(망치, 랜턴, 침낭, 물통)을 빠뜨리면 그만큼 작은 소동이 생긴다.
   - 모닥불 앞에서 이야깃거리를 고른다(옛날 이야기, 요즘 고민, 십 년 뒤). 밤에는 별 보기 또는 일찍 자기.
   - 자리값 20,000원. 친구마다 +3(짐을 다 맞게 챙기면 +1 더). 첫 캠핑 때 캠핑 머그를 받는다. 한 주에 한 번.
   - 친구마다 모닥불 앞에서 하고 싶은 이야기가 하나 있다(id로 정함). 맞으면 그 친구 +1 더, 취향 노트 "모닥불 이야기" 칸.
   이벤트 campTrip {ids, pack, topic, night, n, likes}
   API: KRPG.camping = {open(), go(ids, pack, topic, night), season(), state}  저장 "kaist.camping.v1"  끄기 ?camping=0, 시험 ?campany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]camping=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.camping.v1", ANY = /[?&]campany=1\b/.test(location.search), PLACE = "daedeok-songchon", FEE = 20000;
  const GEAR = [
    ["peg", "🔨", ["팩 망치", "Tent-peg mallet"], 1, ["망치가 없어서 돌멩이로 팩을 박았다. 손바닥이 얼얼하다.", "No mallet, so you drove the pegs with a rock. Your palm stings."]],
    ["lamp", "🏮", ["랜턴", "Lantern"], 1, ["랜턴이 없어서 휴대폰 손전등 셋을 모아 밥을 지었다. 배터리가 운다.", "No lantern, so three phone flashlights lit dinner. The batteries weep."]],
    ["bag", "🛌", ["침낭", "Sleeping bag"], 1, ["침낭을 빠뜨려 겉옷을 다 껴입고 잤다. 새벽 네 시에 다 같이 깼다.", "Forgot sleeping bags, so you slept in every layer you had. Everyone woke at 4 a.m."]],
    ["water", "💧", ["물통", "Water jug"], 1, ["물통이 없어서 관리동 수도까지 컵라면 용기로 물을 날랐다.", "No water jug, so you ferried water from the office tap in instant-noodle cups."]],
    ["speaker", "🔊", ["큰 스피커", "Big speaker"], 0, ["스피커는 옆 텐트 아기가 잠든 걸 보고 도로 가방에 넣었다.", "You saw the baby asleep in the next tent and put the speaker back in the bag."]],
    ["firework", "🎆", ["폭죽", "Fireworks"], 0, ["캠핑장 안내판: \"폭죽 금지.\" 폭죽은 기념품이 됐다.", "The campground sign: \"No fireworks.\" The fireworks became souvenirs."]],
    ["iron", "👔", ["다리미", "Clothes iron"], 0, ["다리미는 왜 챙겼는지 아무도 설명하지 못했다.", "Nobody could explain why the iron came along."]],
    ["book", "📚", ["전공책", "Textbook"], 0, ["전공책은 텐트 바닥 수평 잡는 데 썼다. 처음으로 쓸모 있었다.", "The textbook leveled the tent floor. Its first real use."]]
  ];
  const TOPICS = {
    past: [["🔥 옛날 이야기", "🔥 Old stories"], ["입학 첫날 길 잃은 이야기가 나오자 다들 자기가 더 헤맸다고 우겼다.", "Someone brought up getting lost on the first day, and everyone insisted they'd been more lost."]],
    worry: [["🌙 요즘 고민", "🌙 What's on your mind"], ["불빛이 낮아지자 평소엔 안 하던 말이 나왔다. 아무도 끼어들지 않고 끝까지 들었다.", "As the fire burned low, things came out that usually don't. Nobody interrupted."]],
    future: [["✨ 십 년 뒤", "✨ Ten years from now"], ["십 년 뒤에도 여기 다시 오자고 했다. 누가 날짜까지 휴대폰에 적었다.", "You agreed to come back in ten years. Someone even saved the date in their phone."]]
  };
  const NIGHT = {
    stars: [["🌌 별 보기", "🌌 Stargazing"], ["호수 위로 별이 쏟아졌다. 별자리 앱이 셋 다 다른 이름을 댔다.", "Stars poured over the lake. Three star apps gave three different names."]],
    sleep: [["😴 일찍 자기", "😴 Turn in early"], ["물소리 들으며 일찍 잤다. 아침에 제일 먼저 일어나 커피를 끓였다.", "You fell asleep to the water and were first up to make coffee."]]
  };
  let S = { n: 0, last: -99, mug: 0, log: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 15;
    const cal = () => K.clock?.calendar || { month: 4, weekday: 6 };
    const season = () => { const m = cal().month; return (m >= 4 && m <= 6) || m === 9 || m === 10; };
    const week = () => Math.floor((d() + 1) / 7);
    const usedWeek = () => S.last === week();
    const isSat = () => ANY || cal().weekday === 6;
    const openNow = () => ANY || (isSat() && season() && h() >= 14 && h() < 22);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const favTopic = id => Object.keys(TOPICS)[mix("firetopic:" + id) % 3];
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.camp_mug) K.bag.ITEMS.camp_mug = { ic: "☕", n: ["캠핑 머그", "Camping mug"], price: 0, buff: 10, d: ["모닥불 그을음이 살짝 남은 머그. 보면 10분 동안 XP +10%.", "A mug with a faint trace of campfire soot. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);

    function go(ids, pack, topic, night) {
      if (usedWeek() || !openNow() || !near() || !TOPICS[topic] || !NIGHT[night]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      pack = [...new Set(pack || [])].filter(k => GEAR.some(g => g[0] === k)).slice(0, 4);
      if (!ids.length || pack.length !== 4) return null;
      if (K.wallet && !K.wallet.spend(FEE, L("호숫가 캠핑장 자리값", "Lakeside campsite fee"))) return { ok: false, why: "money" };
      const hits = GEAR.filter(g => g[3] && pack.includes(g[0])).length;
      const notes = GEAR.filter(g => (g[3] && !pack.includes(g[0])) || (!g[3] && pack.includes(g[0]))).map(g => P(g[4]));
      const plus = 3 + (hits === 4 ? 1 : 0), likes = ids.filter(id => favTopic(id) === topic);
      for (const id of ids) K.bonds?.add?.(id, plus + (likes.includes(id) ? 1 : 0), "camping");
      S.n++; S.last = week(); S.log = [...(S.log || []), { day: d(), ids, hits, topic, night }].slice(-10);
      let mug = false; if (!S.mug) { S.mug = 1; mug = true; reg(); K.bag?.add?.("camp_mug", 1); }
      save();
      K.life?.add?.("social", 25); K.life?.add?.("energy", night === "sleep" ? 50 : 20);
      K.clock?.advance?.(night === "sleep" ? 240 : 300);
      K.rpg?.addXP?.(50 + ids.length * 10 + hits * 5, L("호숫가 캠핑", "Lakeside camping"));
      K.emit("campTrip", { ids, pack, hits, topic, night, n: S.n, likes });
      return { ok: true, ids, hits, notes, mug, plus, likes };
    }

    (K.goalHooks = K.goalHooks || []).push(() => {
      if (usedWeek() || !season() || !isSat() || !friends().length) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🏕️", color: "#2a9d8f", t: L("주말 호숫가 캠핑", "Weekend lakeside camping"), m: L(`${pname()} 물가 캠핑장, 토요일 14~22시`, `Waterside campground in ${pname()}, Saturday 14:00-22:00`), x: q?.x, z: q?.z, place: pname(), later: !openNow() };
    });

    let dialog = null, sel = [], packSel = [], topicSel = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "camping"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    const wrap = () => { const w = el("div"); w.style.cssText = "display:flex;flex-wrap:wrap;gap:4px"; return w; };
    function open(last) {
      const parts = [el("h2", null, L("🏕️ 호숫가 캠핑", "🏕️ Lakeside camping"))];
      if (last) { parts.push(last); return frame(parts); }
      if (S.n) parts.push(el("p", "sub", L(`지금까지 캠핑 ${S.n}번`, `Camping trips so far: ${S.n}`)));
      if (usedWeek()) { parts.push(el("p", null, L("이번 주 캠핑은 다녀왔어요. 텐트는 다음 주에 다시 펴요.", "You've camped this week. The tent goes up again next week."))); return frame(parts); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`봄(4~6월)과 가을(9~10월) 토요일 14~22시, ${pname()} 물가 캠핑장에서 열어요.`, `Open this at the waterside campground in ${pname()}, Saturdays 14:00-22:00 in spring (Apr-Jun) and fall (Sep-Oct).`))); return frame(parts); }
      if (!friends().length) { parts.push(el("p", null, L("같이 갈 친구가 아직 없어요. 먼저 친해져 봐요.", "No one to go with yet. Make some friends first."))); return frame(parts); }
      parts.push(el("p", null, L(`자리값 ${FEE.toLocaleString()}원. 같이 갈 친구를 셋까지 고르고, 짐을 넷 챙겨요.`, `Site fee ${FEE.toLocaleString()} won. Pick up to three friends and pack four things.`)));
      const fb = wrap();
      for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
      parts.push(fb, el("p", "sub", L(`짐 ${packSel.length}/4`, `Packed ${packSel.length}/4`)));
      const gb = wrap();
      for (const g of GEAR) { const on = packSel.includes(g[0]); const b = btn(`${on ? "✅ " : ""}${g[1]} ${P(g[2])}`, () => { packSel = on ? packSel.filter(x => x !== g[0]) : packSel.length < 4 ? [...packSel, g[0]] : packSel; open(); }); b.dataset.gear = g[0]; gb.append(b); }
      parts.push(gb);
      if (!sel.length || packSel.length !== 4) { parts.push(el("p", "sub", L("친구 한 명 이상, 짐 넷을 고르면 출발해요.", "Pick at least one friend and four items to set out."))); return frame(parts); }
      parts.push(el("p", "sub", L("텐트를 치고 불을 피웠다. 모닥불 앞에서 무슨 이야기를 할까요?", "Tent up, fire lit. What do you talk about by the fire?")));
      const tb = wrap();
      for (const k of Object.keys(TOPICS)) { const b = btn(`${topicSel === k ? "✅ " : ""}${P(TOPICS[k][0])}`, () => { topicSel = k; open(); }); b.dataset.topic = k; tb.append(b); }
      parts.push(tb);
      if (!topicSel) return frame(parts);
      parts.push(el("p", "sub", L("밤이 깊었다.", "The night deepens.")));
      for (const k of Object.keys(NIGHT)) {
        const b = btn(P(NIGHT[k][0]), () => {
          const r = go(sel, packSel, topicSel, k); if (!r) return;
          if (!r.ok) return open(say(L("자리값이 모자라요. 돈을 모아 와요.", "Not enough for the site fee. Come back with more.")));
          const p = el("div"); p.id = "camping-done";
          for (const t of r.notes) p.append(el("p", "sub", t));
          if (r.hits === 4) p.append(el("p", "sub", L("짐을 빠짐없이 챙겼다. 다들 네 가방을 믿게 됐다.", "Nothing missing. Everyone trusts your packing now.")));
          p.append(say(P(TOPICS[topicSel][1])));
          for (const id of r.likes) p.append(el("p", "sub", L(`${nm(id)}: "사실 이 얘기 꼭 하고 싶었어."`, `${nm(id)}: "Honestly, I really wanted to talk about this."`)));
          p.append(say(P(NIGHT[k][1])));
          for (const id of r.ids) p.append(el("p", "sub", L(`${nm(id)}: "다음엔 내가 장작 살게."`, `${nm(id)}: "Next time the firewood's on me."`)));
          if (r.mug) p.append(el("p", "sub", L("☕ 캠핑 머그를 받았다.", "☕ Got a camping mug.")));
          sel = []; packSel = []; topicSel = null; open(p);
        });
        b.dataset.night = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.camping = { open, go, season, favTopic, TOPICS, get state() { return S; } };
  });
})();
