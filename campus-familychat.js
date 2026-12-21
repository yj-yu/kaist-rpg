/* campus-familychat.js: 👪 가족 단톡방(휴대폰 앱). 엄마, 아빠, 동생 지우와 나.
   - 위에는 집안 소식 한눈에: 엄마 전화 몇 번, 지우가 다녀간 횟수와 최근 모의고사 등급, 엄마 생일.
   - 가족 일(엄마 전화, 동생 방문, 모의고사, 엄마 생일)이 생기면 단톡방에 한 줄씩 쌓인다(최근 스무 줄).
   - 한 주에 한 번 창밖 사진첩(busPhoto) 사진 한 장을 올리면 엄마, 아빠, 지우가 답한다. 지우가 좋아할 동네면 "다음에 여기 가자"고 해서 동생 방문 때 힌트가 된다.
   이벤트 familyChat {key, sib}
   API: KRPG.familyChat = {open(), post(key), log(), state}  저장 "kaist.familychat.v1"  끄기 ?familychat=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]familychat=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.familychat.v1";
  // 지우가 좋아하는 것마다 반기는 동네
  const LIKES = { science: ["doryong-sinseong", "gwanpyeong-jeonmin"], food: ["daeheung-eunhaeng-seonhwa", "station-market"], comics: ["yuseong-center", "daeheung-eunhaeng-seonhwa"], nature: ["wolpyeong-galma", "doan-gwanjeo", "daedeok-songchon"] };
  let S = { log: [], wk: -1, posts: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, log: o.log || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const WHO = { mom: ["엄마", "Mom"], dad: ["아빠", "Dad"], sib: ["지우", "Jiwoo"], me: ["나", "Me"] };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, week = () => Math.floor(d() / 7);
    const say = (who, t) => { S.log.push([d(), who, t]); if (S.log.length > 20) S.log.splice(0, S.log.length - 20); save(); if (dialog?.open) open(); };
    K.on("homeCall", e => say("mom", e?.ramen ? ["반찬 보냈다. 냉장고 꼭 넣어.", "Sent side dishes. Fridge, right away."] : e?.askBack ? ["오늘 통화 좋았다 😊", "Loved our call today 😊"] : ["다음 주에도 전화할게.", "I'll call next week too."]));
    K.on("siblingVisit", e => { if (e?.missed) say("sib", ["대전역 혼자 구경 잘함 😑", "Had a great solo tour of the station 😑"]); else { say("sib", ["대전 다녀옴. 사진 백 장 찍음", "Back from Daejeon. Took a hundred photos"]); say("dad", ["👍", "👍"]); } });
    K.on("siblingMock", e => say("sib", [`모의고사 수학 ${e?.grade}등급`, `Mock exam math: grade ${e?.grade}`]));
    K.on("momGift", () => say("sib", ["엄마 선물 부쳤다. 엄마한테 말하지 마", "Mom's gift is in the mail. Don't tell Mom"]));
    K.on("momBirthday", e => { say("mom", e?.score >= 3 ? ["선물 고마워 우리 애들 ❤️", "Thank you for the gift, my kids ❤️"] : ["선물 잘 받았어. 고마워.", "Got the gift. Thank you."]); say("dad", ["👍", "👍"]); });

    const shots = () => Object.keys(K.busPhoto?.state?.got || {});
    function post(key) {
      const B = K.busPhoto; if (!B || S.wk === week() || !shots().includes(key)) return null;
      const [hood, band] = key.split(":"), shot = B.SHOTS?.[hood]?.[+band]; if (!shot) return null;
      S.wk = week(); S.posts++; save();
      say("me", [`📷 ${K.transit?.nameOf?.(hood) || hood}: ${shot[0]}`, `📷 ${K.transit?.nameOf?.(hood) || hood}: ${shot[1]}`]);
      say("mom", +band ? ["밤에 너무 돌아다니지 마. 그래도 예쁘네.", "Don't wander too late. It is pretty though."] : ["날씨 좋네. 밥은 먹고 다니지?", "Nice weather. You're eating, right?"]);
      say("dad", ["👍", "👍"]);
      const it = K.siblingVisit?.state?.interest, sib = !!(it && (LIKES[it] || []).includes(hood));
      say("sib", sib ? ["오 여기 나 다음에 가 볼래!!", "Ooh I want to go here next time!!"] : ["ㅇㅇ", "k"]);
      K.life?.add?.("fun", 6); K.life?.add?.("social", 4);
      K.rpg?.addXP?.(10, L("가족 단톡", "Family chat"));
      K.emit("familyChat", { key, sib });
      return { sib };
    }

    let dialog = null;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "familychat"; document.body.append(dialog); }
      const parts = [el("h2", null, L("👪 가족 단톡방", "👪 Family chat"))];
      const hc = K.homeCall?.state, sv = K.siblingVisit?.state, st = K.siblingTutor?.state;
      const facts = [];
      if (hc) facts.push(L(`📞 엄마 전화 ${hc.n || 0}번`, `📞 Calls with Mom: ${hc.n || 0}`));
      if (sv) facts.push(sv.stage === "told" ? L("🧳 지우가 토요일에 와요", "🧳 Jiwoo visits Saturday") : L(`🧳 지우 다녀감 ${sv.n || 0}번`, `🧳 Jiwoo visits: ${sv.n || 0}`));
      if (st?.mocks) facts.push(L(`✏️ 지우 수학 ${Math.max(1, 5 - Math.floor(st.skill / 3))}등급`, `✏️ Jiwoo math: grade ${Math.max(1, 5 - Math.floor(st.skill / 3))}`));
      if (K.momGift) facts.push(L("🎂 엄마 생일 4월 17일", "🎂 Mom's birthday: April 17"));
      if (facts.length) { const fp = el("p", "sub", facts.join("\n")); fp.style.whiteSpace = "pre-line"; parts.push(fp); }
      const box = el("div"); box.id = "familychat-log"; box.style.cssText = "max-height:46vh;overflow:auto";
      if (!S.log.length) box.append(el("p", null, L("아직 조용해요. 엄마는 보통 일요일 저녁에 연락해요.", "Quiet so far. Mom usually reaches out Sunday evenings.")));
      for (const [, who, t] of S.log) { const p = el("p", who === "me" ? "say" : null, `${P(WHO[who])}: ${P(t)}`); if (who === "me") p.style.textAlign = "right"; box.append(p); }
      parts.push(box);
      if (S.wk !== week()) {
        const ks = shots();
        if (ks.length) {
          parts.push(el("p", null, L("이번 주 사진 한 장 올리기:", "Share one photo this week:")));
          const row = el("div"); row.id = "familychat-photos";
          for (const k of ks.slice(-6)) { const [hood, band] = k.split(":"); const b = btn(`${+band ? "🌙" : "☀️"} ${K.transit?.nameOf?.(hood) || hood}`, () => { post(k); open(); }); b.dataset.key = k; b.style.cssText += ";margin:3px"; row.append(b); }
          parts.push(row);
        } else parts.push(el("p", "sub", L("버스나 지하철로 동네에 내리면 창밖 사진이 생겨요. 여기 올릴 수 있어요.", "Ride a bus or subway into a neighborhood to get window photos you can share here.")));
      } else parts.push(el("p", "sub", L("이번 주 사진은 올렸어요.", "You've shared this week's photo.")));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
      const lg = dialog.querySelector("#familychat-log"); if (lg) lg.scrollTop = lg.scrollHeight;
    }
    K.familyChat = { open, post, log: () => S.log.slice(), get state() { return S; } };
  });
})();
