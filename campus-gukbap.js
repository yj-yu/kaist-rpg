/* campus-gukbap.js: 🍲 역전 국밥집 살리기. 레벨 3부터, 대전역 동네(station-market, 260m)에 처음 가면 손님이 줄어 시름에 잠긴 국밥집 사장님을 만난다.
   이어지는 이야기 다섯 걸음:
   1) 캠퍼스에서 지나가는 학생 다섯에게 말 걸어 국밥 설문(pedTalk 이벤트)  2) 산업디자인학과동(N25) 카드에서 메뉴판 다시 만들기(장면)
   3) 은행동, 대흥 동네(260m)에서 전단 돌리기(장면)  4) 토요일이나 일요일 11~20시 대전역 동네에서 친구 둘(우정 1+)과 학생 할인 행사(장면)
   장면마다 능력치 길 셋(성공 50% + 단계 x 12%), 성공 수로 끝이 달라진다(3 이상 줄 서는 가게). 끝나면 XP 150, 칭호, 그 뒤로 대전역 동네에 가면 하루 한 번 국밥 한 그릇(배부름 +70).
   이벤트 gukbapStep {step, ok}, gukbapDone {score, mates}, gukbapMeal
   API: KRPG.gukbap = {open(), state, scene(i)}  저장 "kaist.gukbap.v1"  끄기 ?gukbap=0, 시험 ?gukbapluck=1 ?gukbapany=1(주말 아니어도 행사) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]gukbap=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.gukbap.v1", LUCK = /[?&]gukbapluck=1\b/.test(location.search), ANY = /[?&]gukbapany=1\b/.test(location.search);
  const HOME = "station-market", FLYER = "daeheung-eunhaeng-seonhwa";
  // step: 0 아직, 1 설문, 2 메뉴판, 3 전단, 4 행사, 5 끝
  let S = { step: 0, polls: 0, score: 0, meal: -1, mates: null, done: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const SCENES = {
    2: { t: ["디자인과 작업실 한쪽을 빌렸다. 손 글씨 메뉴판은 국물 자국이 묻어 글자가 반쯤 지워졌다.", "You borrow a corner of the design studio. The handwritten menu is half-erased by soup stains."],
      ch: [["art", ["따뜻한 손그림 메뉴판", "A warm hand-drawn menu"], ["뚝배기에서 김이 오르는 그림을 넣었다. 보기만 해도 배고프다.", "You draw steam rising from the bowl. Hungry just looking at it."], ["그림이 너무 많아 가격이 안 보인다.", "So many drawings you can't find the prices."]],
           ["int", ["사진과 가격이 한눈에 보이는 표", "A clean table with photos and prices"], ["처음 온 사람도 십 초 만에 고를 수 있다.", "A first-timer can order in ten seconds."], ["표가 너무 반듯해서 관공서 안내문 같다.", "So tidy it looks like a government notice."]],
           ["cha", ["사장님 이야기를 한 줄 넣기", "Add a line of the owner's story"], ["'서른 해 같은 솥' 한 줄에 사장님이 눈시울을 붉혔다.", "'Thirty years, same pot.' The owner's eyes well up."], ["사장님이 부끄럽다며 그 줄을 지워 달라고 했다.", "The owner, embarrassed, asks you to remove the line."]]] },
    3: { t: ["은행동 골목. 주말 오후라 사람이 많다. 전단 백 장이 손에 있다.", "An Eunhaeng-dong alley on a weekend afternoon. A hundred flyers in hand."],
      ch: [["cha", ["눈 맞추고 한마디씩 건네기", "Eye contact and a quick word each"], ["\"학생 할인이요? 진짜 가 볼게요!\" 대답이 꽤 돌아온다.", "\"Student discount? I'll go!\" Plenty of replies."], ["다들 이어폰을 끼고 있다. 전단이 그대로다.", "Everyone's wearing earbuds. The stack barely shrinks."]],
           ["str", ["골목 끝까지 뛰어다니며 돌리기", "Run the whole alley handing them out"], ["한 시간 만에 백 장이 동났다. 다리가 후들거린다.", "All hundred gone in an hour. Your legs are jelly."], ["오십 장쯤에서 숨이 차서 벤치에 앉았다.", "Around fifty you sit on a bench, out of breath."]],
           ["art", ["전단을 접어 종이 국밥 그릇 만들기", "Fold flyers into little paper bowls"], ["아이들이 줄을 섰다. 부모님들이 전단을 읽는다.", "Kids line up for them. Their parents read the flyer."], ["접는 데만 한 시간이 걸렸다.", "Folding alone takes an hour."]]] },
    4: { t: ["행사 날. 가게 앞에 '학생 할인' 현수막이 걸렸다. 사장님이 앞치마를 두 번 고쳐 맸다.", "Event day. A 'student discount' banner hangs out front. The owner reties their apron twice."],
      ch: [["cha", ["가게 앞에서 손님 맞이하기", "Greet customers at the door"], ["\"어서 오세요!\" 목이 쉴 때쯤 자리가 다 찼다.", "\"Welcome!\" By the time your voice gives out, every seat is full."], ["인사는 우렁찼는데 오는 사람이 드문드문하다.", "Loud greetings, but customers trickle in."]],
           ["str", ["주방에서 뚝배기 나르기", "Carry bowls from the kitchen"], ["한 번도 안 쏟고 쉰 그릇을 날랐다. 사장님이 엄지를 들었다.", "Fifty bowls, not a drop spilled. The owner gives a thumbs-up."], ["세 번째 그릇에서 국물이 손등에 튀었다. 앗 뜨거.", "Third bowl, soup splashes your hand. Ouch."]],
           ["int", ["주문 받고 줄 정리하기", "Take orders and manage the line"], ["번호표를 만들었더니 줄이 질서 있게 줄었다.", "You improvise number tickets. The line moves like clockwork."], ["주문 두 개가 바뀌어 순대가 한 접시 남았다.", "Two orders get swapped. One plate of sundae left over."]]] }
  };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const lv = () => K.rpg?.level?.() ?? 1;
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const near = (id, r = 260) => { const q = place(id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < r); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const eventDay = () => ANY || ((wd() === 0 || wd() === 6) && h() >= 11 && h() < 20);
    const chance = k => LUCK ? 1 : Math.min(0.92, 0.5 + (K.skills?.statLv?.(k) || 0) * 0.12);
    const n25 = () => { const B = (K.buildings || []).find(b => b?.b?.d === "N25"); return B?.c ? { x: B.c[0], z: B.c[1] } : null; };
    const nearN25 = () => { const q = n25(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 70); };
    function adv(step, ok) { S.step = step + 1; if (ok) S.score++; save(); K.emit("gukbapStep", { step, ok }); }
    K.on("pedTalk", () => { if (S.step !== 1) return; S.polls++; save(); if (S.polls >= 5) { adv(1, true); K.toast?.(L("🍲 설문 다섯 명 끝! \"뜨끈한 거 좋아하죠, 근데 어딘지 몰라요.\" 다음은 메뉴판이에요(N25).", "🍲 Five surveys done! \"Love hot soup, just don't know where.\" Next: the menu (N25)."), true); } else K.toast?.(L(`🍲 국밥 설문 ${S.polls}/5`, `🍲 Soup survey ${S.polls}/5`)); });
    function scene(i, mates) {
      const st = S.step, sc = SCENES[st], o = sc?.ch[i]; if (!o) return null;
      if (st === 2 && !nearN25()) return null;
      if (st === 3 && !near(FLYER)) return null;
      if (st === 4) { if (!eventDay() || !near(HOME)) return null; mates = (mates || []).filter(id => friends().includes(id)).slice(0, 2); if (mates.length < 2) return null; }
      const ok = Math.random() < chance(o[0]);
      K.skills?.gain?.(o[0], ok ? 3 : 1);
      K.clock?.advance?.(st === 4 ? 240 : 90);
      if (st < 4) { adv(st, ok); K.rpg?.addXP?.(25, L("국밥집 살리기", "Saving the soup shop")); return { ok, text: ok ? o[2] : o[3] }; }
      // 마지막 행사
      if (ok) S.score++;
      S.step = 5; S.mates = mates; S.done = d(); save();
      for (const id of mates) K.bonds?.add?.(id, 4, "gukbap");
      K.life?.add?.("hunger", 70); K.life?.add?.("social", 30); K.life?.add?.("energy", -20);
      K.rpg?.addXP?.(150, L("역전 국밥집 살리기", "Saved the station soup shop"));
      K.emit("gukbapStep", { step: 4, ok }); K.emit("gukbapDone", { score: S.score, mates });
      return { ok, text: ok ? o[2] : o[3], end: true };
    }
    // 끝난 뒤 하루 한 번 국밥
    let acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 3000) return; acc = now;
      if (S.step === 0 && lv() >= 3 && near(HOME)) { S.step = -1; save(); K.toast?.(L("🍲 역 앞 국밥집 사장님이 텅 빈 가게 앞에 앉아 있다. 목표판에서 말 걸어 봐요.", "🍲 The station soup shop owner sits outside an empty shop. Check your goals panel."), true); }
      if (S.step === 5 && S.meal !== d() && near(HOME) && h() >= 8 && h() < 22) { S.meal = d(); save(); K.life?.add?.("hunger", 70); K.toast?.(L("🍲 사장님: \"왔어? 앉아, 국밥 한 그릇 줄게. 돈은 무슨!\"", "🍲 Owner: \"You're here? Sit, have a bowl. Money? Don't be silly!\""), true); K.emit("gukbapMeal", {}); }
    });
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "gukbap"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🍲 역전 국밥집 살리기", "🍲 Save the Station Soup Shop"));
    function choices(st, fn) {
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      SCENES[st].ch.forEach((o, i) => { const s2 = K.skills?.STATS?.[o[0]]; const b = btn(`${s2 ? s2[0] + " " : ""}${P(o[1])}  (${Math.round(chance(o[0]) * 100)}%)`, () => fn(i)); b.dataset.gb = i; b.style.textAlign = "left"; box.append(b); });
      return box;
    }
    const after = r => el("p", null, (r.ok ? "✅ " : "💦 ") + P(r.text));
    function open() {
      const parts = [title()];
      if (S.step === -1) {
        parts.push(el("p", null, L("\"학교 앞에 큰 프랜차이즈가 생기고는 학생들이 통 안 와. 서른 해 끓인 국물인데...\" 사장님이 빈 테이블을 닦는다.", "\"Since the big chain opened by the school, students stopped coming. Thirty years of this broth...\" The owner wipes an empty table.")));
        const b = btn(L("🙋 제가 도와 드릴게요!", "🙋 Let me help!"), () => { S.step = 1; save(); open(); }); b.id = "gb-accept"; parts.push(b); return frame(parts);
      }
      if (S.step === 1) { parts.push(el("p", null, L(`1/4 캠퍼스에서 지나가는 학생 다섯에게 말 걸어 국밥 설문하기 (${S.polls}/5)`, `1/4 Survey five students walking around campus (${S.polls}/5)`))); return frame(parts); }
      if (S.step === 2) {
        parts.push(el("p", null, L("2/4 산업디자인학과동(N25)에서 메뉴판 다시 만들기", "2/4 Redo the menu at the Industrial Design building (N25)")));
        if (!nearN25()) { const g = btn(L("🧭 길 안내", "🧭 Guide me"), () => { dialog.close(); const q = n25(); if (q) K.gwanakUI?.guideToStop?.({ x: q.x, z: q.z, name: "산업디자인학과동 (N25)", en: "Industrial Design (N25)" }); }); parts.push(g); return frame(parts); }
        parts.push(el("p", null, P(SCENES[2].t)), choices(2, i => { const r = scene(i); if (r) frame([title(), after(r), el("p", "sub", L(`다음: ${pname(FLYER)}에서 전단 돌리기`, `Next: hand out flyers in ${pname(FLYER)}`))]); }));
        return frame(parts);
      }
      if (S.step === 3) {
        parts.push(el("p", null, L(`3/4 ${pname(FLYER)}에서 전단 돌리기`, `3/4 Hand out flyers in ${pname(FLYER)}`)));
        if (!near(FLYER)) { const t = btn(L("🚌 버스 노선 보기", "🚌 Bus routes"), () => { dialog.close(); K.transit?.open?.(); }); parts.push(t); return frame(parts); }
        parts.push(el("p", null, P(SCENES[3].t)), choices(3, i => { const r = scene(i); if (r) frame([title(), after(r), el("p", "sub", L("다음: 주말 11~20시 대전역 앞 학생 할인 행사(친구 둘과)", "Next: weekend student-discount event at the station, 11:00-20:00, with two friends"))]); }));
        return frame(parts);
      }
      if (S.step === 4) {
        parts.push(el("p", null, L(`4/4 토요일이나 일요일 11~20시, ${pname(HOME)}에서 친구 둘과 학생 할인 행사`, `4/4 Sat or Sun 11:00-20:00 in ${pname(HOME)}: student-discount event with two friends`)));
        if (!eventDay()) return frame(parts);
        if (!near(HOME)) { const t = btn(L("🚌 버스 노선 보기", "🚌 Bus routes"), () => { dialog.close(); K.transit?.open?.(); }); parts.push(t); return frame(parts); }
        const fs = friends(); if (fs.length < 2) { parts.push(el("p", null, L("우정 1단계 이상 친구가 둘은 있어야 해요.", "You need two friends at friendship level 1+."))); return frame(parts); }
        const ids = [], box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of fs.slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { const k = ids.indexOf(id); if (k >= 0) ids.splice(k, 1); else if (ids.length < 2) ids.push(id); box.querySelectorAll("button").forEach(x => x.style.outline = ids.includes(x.dataset.mate) ? "2px solid #f2cc8f" : ""); }); b.dataset.mate = id; box.append(b); }
        parts.push(el("p", "sub", L("같이 일할 친구 둘", "Two friends to help")), box, el("p", null, P(SCENES[4].t)), choices(4, i => {
          const r = scene(i, ids); if (!r) return K.toast?.(L("친구 둘을 골라요.", "Pick two friends."));
          const big = S.score >= 3;
          frame([title(), after(r), el("h3", null, big ? L("🎉 줄 서는 국밥집이 됐다!", "🎉 Now there's a line out the door!") : L("🍲 단골이 하나둘 생겼다", "🍲 A few regulars are coming back")), el("p", null, big ? L("저녁 일곱 시, 가게 앞에 줄이 섰다. 사장님이 앞치마로 눈가를 훔쳤다. \"앞으로 너는 평생 공짜야.\"", "7 p.m., a line forms outside. The owner dabs their eyes with the apron. \"You eat free here for life.\"") : L("자리가 다 차진 않았지만, 계산대에서 \"또 올게요\"가 세 번 들렸다. 사장님이 웃는다. \"너는 언제든 공짜야.\"", "Not every seat filled, but you hear \"we'll be back\" three times at the register. The owner smiles. \"You always eat free.\"")), el("p", "sub", L(`잘 해낸 장면 ${S.score}/4, XP +150, 함께한 친구 우정 +4. 이제 ${pname(HOME)}에 가면 하루 한 번 국밥 한 그릇.`, `Great scenes ${S.score}/4, +150 XP, +4 friendship each. Now a free bowl once a day in ${pname(HOME)}.`))]);
          dialog.querySelector("h3").id = "gb-done";
        }));
        return frame(parts);
      }
      if (S.step === 5) { parts.push(el("p", null, L(`국밥집은 요즘 학생들로 북적여요. ${pname(HOME)}에 가면 하루 한 번 공짜 국밥.`, `The shop is busy with students now. A free bowl once a day in ${pname(HOME)}.`))); return frame(parts); }
      parts.push(el("p", null, L("레벨 3이 되면 대전역 동네에 가 봐요. 도움이 필요한 사람이 있어요.", "At level 3, visit the Daejeon Station area. Someone needs help."))); return frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const st = S.step; if (st === 0 || st === 5) return null;
      const g = { ic: "🍲", color: "#c0603a", t: L("역전 국밥집 살리기", "Save the station soup shop") };
      if (st === -1) return { ...g, m: L("사장님께 말 걸기", "Talk to the owner"), go: () => open() };
      if (st === 1) return { ...g, m: L(`학생 설문 ${S.polls}/5 (지나가는 사람에게 E)`, `Student survey ${S.polls}/5 (E on passers-by)`), go: () => open() };
      if (st === 2) { const q = n25(); return { ...g, m: L("N25에서 메뉴판 만들기", "Make the menu at N25"), ...(q && !nearN25() ? { x: q.x, z: q.z, place: "N25" } : { go: () => open() }) }; }
      const id = st === 3 ? FLYER : HOME, q = place(id);
      if (st === 4 && !eventDay()) return { ...g, m: L("주말 11~20시 행사", "Weekend event, 11:00-20:00"), go: () => open() };
      return { ...g, m: st === 3 ? L(`${pname(id)}에서 전단 돌리기`, `Flyers in ${pname(id)}`) : L(`${pname(id)}에서 학생 할인 행사`, `Discount event in ${pname(id)}`), ...(q && !near(id) ? { x: q.x, z: q.z, place: pname(id) } : { go: () => open() }) };
    });
    K.gukbap = { open, scene, get state() { return S; } };
  });
})();
