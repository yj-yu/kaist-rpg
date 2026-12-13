/* campus-babyak.js: 🍚 밥약. 새내기 후배 다섯이 "선배님 밥 사 주세요" 문자를 보낸다(나흘마다 한 명, 휴대폰 친구 탭 앱).
   - 문자에 좋아하는 맛과 요즘 빠진 것이 숨어 있다. 점심(11~14시)이나 저녁(17~20시)에 식당 여섯 가운데 하나를 골라 사 준다.
   - 맛이 맞으면 +2, 학식은 싸지만 0, 안 맞으면 -1. 밥 먹으며 꺼낼 이야기 셋 가운데 후배가 빠진 것이면 +1.
   - 2점 넘으면 후배와 사이 한 칸(셋까지). 사흘 뒤 후배가 커피약으로 아메리카노를 사 준다(가방 coffee).
   - 셋 다 친해진 후배는 다른 새내기를 소개해 밥약이 더 자주 온다(사흘마다).
   이벤트 babyak {id, place, score, topic, lv}, babyakCoffee {id}
   API: KRPG.babyak = {open(), request(id), treat(place), talk(k), JUNIORS, PLACES, state}  저장 "kaist.babyak.v1"  끄기 ?babyak=0, 시험 ?babyakany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]babyak=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.babyak.v1", ANY = /[?&]babyakany=1\b/.test(location.search);
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  // id, 이름, 맛, 빠진 것, 문자
  const JUNIORS = [
    ["doyun", ["도윤", "Doyun"], "spicy", "game", ["선배님! 밥약 해 주세요 🙏 저 매운 거면 다 좋아요. 요즘 학과 게임 대회 준비하느라 잠을 못 자요.", "Sunbae! Treat me to a meal? 🙏 Anything spicy works. I'm barely sleeping, prepping for the department game tournament."]],
    ["seoa", ["서아", "Seoa"], "veg", "club", ["선배님 안녕하세요! 밥약 가능할까요? 고기는 잘 안 먹어요. 이번에 연극 동아리 들어갔어요!", "Hi sunbae! Up for a meal sometime? I don't really eat meat. Just joined the theater club!"]],
    ["minjae", ["민재", "Minjae"], "big", "sport", ["선배 밥 사 주세요!! 양 많은 데로요. 축구하고 오면 배가 너무 고파요.", "Sunbae, feed me!! Somewhere with big portions. I'm starving after soccer."]],
    ["harin", ["하린", "Harin"], "sweet", "career", ["선배님, 혹시 밥약 되시나요? 밥 먹고 단 거 먹는 게 낙이에요. 전공을 뭘로 정할지 고민이 많아요.", "Sunbae, free for a meal? Dessert after food is my joy. I keep going back and forth on what to major in."]],
    ["eunho", ["은호", "Eunho"], "soup", "home", ["선배님 밥약 신청합니다. 따뜻한 국물이 그리워요. 집 떠나 온 게 처음이라 좀 허전해요.", "Requesting a sunbae meal. I miss warm broth. First time living away from home and it feels empty."]]
  ];
  // id, 아이콘, 이름, 값, 맛
  const PLACES = [
    ["cafeteria", "🍱", ["학식", "Cafeteria"], 3500, null],
    ["jjamppong", "🌶️", ["궁동 매운 짬뽕집", "Gung-dong spicy noodle shop"], 9000, "spicy"],
    ["bibim", "🥗", ["궁동 채소 비빔밥집", "Gung-dong veggie bibimbap"], 8000, "veg"],
    ["meat", "🥩", ["어은동 무한 리필 고깃집", "Eoeun-dong all-you-can-eat BBQ"], 15000, "big"],
    ["dessert", "🧇", ["봉명동 와플 카페 브런치", "Bongmyeong-dong waffle brunch cafe"], 9500, "sweet"],
    ["gukbap", "🍲", ["유성 순댓국집", "Yuseong sundae-guk restaurant"], 8500, "soup"]
  ];
  const TOPICS = { game: ["요즘 하는 게임", "Games lately"], club: ["동아리 생활", "Club life"], sport: ["운동 이야기", "Sports"], career: ["전공 고민", "Choosing a major"], home: ["고향 이야기", "Hometown"] };
  const NAME = id => P(JUNIORS.find(j => j[0] === id)[1]);
  let S = { lv: {}, req: null, next: 0, cur: null, coffee: [], n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, lv: o.lv || {}, coffee: o.coffee || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const won = n => n.toLocaleString() + L("원", " won");

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const mealtime = () => ANY || (h() >= 11 && h() < 14) || (h() >= 17 && h() < 20);
    const gap = () => JUNIORS.some(j => (S.lv[j[0]] || 0) >= 3) ? 3 : 4;
    function request(id) {
      if (S.req) return null;
      const pool = JUNIORS.filter(j => (S.lv[j[0]] || 0) < 3);
      const j = id ? JUNIORS.find(x => x[0] === id) : (pool.length ? pool : JUNIORS)[mix(d() + ":by") % (pool.length || JUNIORS.length)];
      if (!j) return null;
      S.req = { id: j[0], day: d() }; S.next = d() + gap(); save();
      K.toast?.(L(`🍚 ${NAME(j[0])}: "${P(j[4]).slice(0, 26)}…"`, `🍚 ${NAME(j[0])}: "${P(j[4]).slice(0, 40)}…"`), true);
      K.refreshGoals?.(); return S.req;
    }
    function treat(place) {
      const p = PLACES.find(x => x[0] === place); if (!S.req || S.cur || !p || !mealtime()) return null;
      if (K.wallet && !K.wallet.spend(p[3], L("밥약", "Treating a junior"))) return { broke: true };
      const j = JUNIORS.find(x => x[0] === S.req.id);
      const taste = p[4] === j[2] ? 2 : p[4] ? -1 : 0;
      S.cur = { id: j[0], place, taste, topics: [j[3], ...Object.keys(TOPICS).filter(k => k !== j[3]).sort((a, b) => mix(d() + a) - mix(d() + b)).slice(0, 2)].sort((a, b) => mix(d() + ":" + a) - mix(d() + ":" + b)) }; save();
      return { taste };
    }
    function talk(k) {
      const c = S.cur; if (!c || !c.topics.includes(k)) return null;
      const j = JUNIORS.find(x => x[0] === c.id), score = c.taste + (k === j[3] ? 1 : 0);
      if (score >= 2) S.lv[c.id] = Math.min(3, (S.lv[c.id] || 0) + 1);
      S.coffee.push({ id: c.id, day: d() + 3 });
      S.req = null; S.cur = null; S.n++; save();
      K.life?.add?.("social", 10); K.life?.add?.("hunger", 60);
      K.rpg?.addXP?.(15 + Math.max(0, score) * 5, L("밥약", "Sunbae meal"));
      K.emit("babyak", { id: c.id, place: c.place, score, topic: k, lv: S.lv[c.id] || 0 });
      K.refreshGoals?.();
      return { score, lv: S.lv[c.id] || 0 };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      const due = S.coffee.filter(x => d() >= x.day);
      if (due.length) {
        S.coffee = S.coffee.filter(x => d() < x.day); save();
        for (const x of due) {
          K.bag?.add?.("coffee", 1);
          K.toast?.(L(`☕ ${NAME(x.id)}: "선배님, 커피약이에요! 지난번 잘 먹었습니다." 가방에 아메리카노.`, `☕ ${NAME(x.id)}: "Coffee's on me this time, sunbae! Thanks for the meal." An Americano in your bag.`), true);
          K.emit("babyakCoffee", { id: x.id });
        }
      }
      if (!ANY && !S.req && d() >= S.next && h() >= 9 && h() < 21 && d() > 1) request();
    });
    (K.goalHooks = K.goalHooks || []).push(() => S.req ? { ic: "🍚", color: "#e4b363", t: L("밥약", "Sunbae meal"), m: L(`${jo(NAME(S.req.id), "이", "")}가 밥 사 달래요 (점심, 저녁 때)`, `${NAME(S.req.id)} wants a meal (lunch or dinner time)`), go: () => open(), later: !mealtime() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "babyak"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🍚 밥약", "🍚 Sunbae meals")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "babyak-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      const c = S.cur;
      if (c) {
        const j = JUNIORS.find(x => x[0] === c.id);
        parts.push(el("p", null, L(`${jo(NAME(c.id), "이", "")}가 수저를 놓으며 눈치를 본다. 무슨 이야기를 꺼낼까?`, `${NAME(c.id)} sets out the spoons and waits. What should you bring up?`)));
        for (const k of c.topics) opt(parts, P(TOPICS[k]), "k", k, () => {
          const r = talk(k); const hit = k === j[3];
          open([hit ? L(`${jo(NAME(c.id), "이", "")}가 눈을 반짝이며 한참 이야기한다.`, `${NAME(c.id)}'s eyes light up and the stories keep coming.`) : L("\"아, 네…\" 대답은 하는데 대화가 자꾸 끊긴다.", "\"Ah, yes…\" Polite answers, but the talk keeps stalling."),
            r.score >= 2 ? L(`헤어질 때 "선배님 또 봬요!" 한다. ${NAME(c.id)}와 한 칸 가까워졌다.`, `"See you again, sunbae!" You and ${NAME(c.id)} got a step closer.`) : L("\"잘 먹었습니다!\" 꾸벅 인사하고 간다.", "\"Thanks for the meal!\" A quick bow and off they go.")]);
        });
        return frame(parts);
      }
      if (S.req) {
        const j = JUNIORS.find(x => x[0] === S.req.id);
        parts.push(el("p", "say", `${NAME(j[0])}: "${P(j[4])}"`));
        if (!mealtime()) parts.push(el("p", null, L("점심(11~14시)이나 저녁(17~20시)에 만나요.", "Meet at lunch (11:00-14:00) or dinner (17:00-20:00).")));
        else {
          parts.push(el("p", null, L(`어디서 사 줄까? 지갑 ${won(K.wallet?.balance?.() ?? 0)}`, `Where to? Wallet: ${won(K.wallet?.balance?.() ?? 0)}`)));
          for (const p of PLACES) opt(parts, `${p[1]} ${P(p[2])} (${won(p[3])})`, "place", p[0], () => {
            const r = treat(p[0]); if (!r) return open();
            open(r.broke ? L("지갑이 모자란다. 학식이라도…", "Not enough money. Maybe the cafeteria…") : r.taste === 2 ? L("메뉴판을 보자마자 후배 얼굴이 환해진다.", "Their face lights up at the menu.") : r.taste < 0 ? L("후배가 메뉴판을 오래 들여다본다. 고를 게 별로 없나 보다.", "They stare at the menu a long time. Not much they want.") : L("학식 줄에 같이 선다. \"학식도 좋아요!\"", "You line up at the cafeteria together. \"Cafeteria's fine!\""));
          });
        }
        return frame(parts);
      }
      if (!msg) parts.push(el("p", null, L("새내기 후배들이 가끔 밥 사 달라고 문자해요.", "Freshmen text you now and then asking for a meal.")));
      for (const j of JUNIORS) { const lv = S.lv[j[0]] || 0; parts.push(el("p", null, `${NAME(j[0])} ${"🍚".repeat(lv)}${lv ? "" : L(" 아직 어색함", " still awkward")}`)); }
      frame(parts);
    }
    K.babyak = { open, request, treat, talk, JUNIORS, PLACES, get state() { return S; } };
  });
})();
