/* campus-friendpet.js: 🐈 친구의 고양이 입양. 단짝(우정 2단계) 이상 친구 하나가 고양이를 입양하고 싶다며 같이 가 달라고 한다(한 번뿐).
   - 연락이 오면 주말(토, 일) 10~17시에 관평 동네(260m) 고양이 쉼터(지어낸 곳)에서 연다. 일주일 안.
   - 고양이 셋(조용한 아이, 장난꾸러기, 겁 많은 아이). 친구 성격(id로 정함, 집순이, 활동파, 걱정 많은 편)에 맞는 고양이가 있다. 친구가 성격을 한마디로 내비친다.
     맞으면 친구 +7, 아니면 +5(그래도 정든다). 이름은 셋 가운데 고른다.
   - 입양 뒤엔 그 친구가 이레쯤마다 친구 스토리에 고양이 소식을 올린다(여덟 가지 돌아가며). 가방에 고양이 사진.
   - 입양 뒤 이레에 한 번, 친구 집 동네(K.homeDinner.home) 17~21시에 고양이를 보러 간다. 고양이 성격에 맞는 놀이(빗질, 낚싯대, 상자)면 +3, 아니면 +1. 세 번 맞히면 무릎에서 잠든다.
   이벤트 petAsk {id}, petAdopt {id, cat, name, match}, petVisit {id, toy, liked, warm}
   API: KRPG.friendPet = {open(), ask(id), adopt(cat, name), cur, state}  저장 "kaist.friendpet.v1"  끄기 ?friendpet=0, 시험 ?petany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]friendpet=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.friendpet.v1", ANY = /[?&]petany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const TYPES = { home: [["\"나 주말엔 거의 집에만 있잖아. 같이 뒹굴 애면 좋겠어.\"", "\"I'm basically home all weekend. I want one who'll lounge with me.\""], "calm"], active: [["\"집에 오면 반겨 주는 애였으면. 나 에너지 남아돌아.\"", "\"I want one who greets me at the door. I've got energy to spare.\""], "play"], worry: [["\"나도 낯 많이 가리거든. 서로 천천히 친해지면 좋겠다.\"", "\"I'm shy too. It'd be nice to get close slowly.\""], "shy"] };
  const CATS = {
    calm: ["😺", ["창가에서 꼼짝 않는 노랑이", "The orange one that never leaves the window"], ["눈을 반쯤 감고 꼬리만 살랑댄다.", "Eyes half shut, only the tail swishes."]],
    play: ["😼", ["끈만 보면 날아오는 고등어", "The tabby that flies at any string"], ["끈을 흔들자마자 공중제비를 돈다.", "Wiggle a string and it does a somersault."]],
    shy: ["🙀", ["상자 속 삼색이", "The calico hiding in a box"], ["상자 틈으로 눈만 빼꼼 내민다.", "Only its eyes peek out of the box."]]
  };
  const NAMES = [["보리", "Bori"], ["호떡", "Hotteok"], ["두부", "Dubu"], ["망고", "Mango"], ["콩떡", "Kongtteok"], ["카이", "Kai"]];
  const NEWS = [
    ["오늘 {n}, 처음으로 내 무릎에 올라옴. 숨도 못 쉬는 중", "{n} climbed onto my lap for the first time. Afraid to breathe"],
    ["{n}, 새벽 4시에 우다다 함. 나 출근 아니고 수업인데", "{n} did 4 a.m. zoomies. I have class, not work, but still"],
    ["{n}, 장난감보다 택배 상자를 더 좋아함. 장난감 산 내가 바보", "{n} likes the box more than the toy. My mistake"],
    ["{n}, 첫 병원 다녀옴. 나보다 의젓함", "{n}'s first vet visit. Braver than me"],
    ["{n}, 내 노트북 위에서 잠. 과제는 내일의 나에게", "{n} fell asleep on my laptop. Homework is tomorrow-me's problem"],
    ["{n} 사진 백 장 찍었는데 다 흔들림", "Took a hundred photos of {n}. All blurry"],
    ["{n}, 창밖 새 보면서 이상한 소리 냄. 채터링이래", "{n} makes weird sounds at birds outside. It's called chattering"],
    ["{n} 데려온 지 벌써 두 달. 그날 같이 가 준 친구한테 아직도 고마움", "Met {n} thanks to the friend who came with me to adopt. Thank you"]
  ];
  const TOYS = { brush: ["🪮", ["빗질해 주기", "Brush it"], "calm"], string: ["🧶", ["낚싯대 장난감 흔들기", "Wave the wand toy"], "play"], box: ["📦", ["빈 상자 놓아 주기", "Set out an empty box"], "shy"] };
  let S = { cur: null, id: null, cat: null, name: null, day: -1, news: 0, lastNews: -99, visit: -99, warm: 0, visits: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const typeOf = id => Object.keys(TYPES)[mix("pettype:" + id) % 3];
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || ((wd() === 0 || wd() === 6) && h() >= 10 && h() < 17);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const names = () => { const s = mix("petnames:" + (S.cur?.id || "")) % NAMES.length; return [0, 2, 4].map(k => (s + k) % NAMES.length); };
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.pet_photo) K.bag.ITEMS.pet_photo = { ic: "🐈", n: ["친구 고양이 사진", "Photo of a friend's cat"], price: 0, buff: 10, d: ["입양 날 찍은 사진. 보면 10분 동안 XP +10%.", "Taken on adoption day. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);

    function ask(id) {
      if (S.id || S.cur || !id) return null;
      S.cur = { id, day: d(), until: d() + 7 }; save();
      K.toast?.(`🐈 ${emo(id)} ${nm(id)}: ` + L("\"나 고양이 입양하려고! 주말에 관평 쉼터 같이 가 줄래?\"", "\"I'm adopting a cat! Will you come with me to the Gwanpyeong shelter this weekend?\""), true);
      K.emit("petAsk", { id });
      return S.cur;
    }
    function adopt(cat, ni) {
      const c = S.cur; if (!c || !CATS[cat] || !names().includes(ni) || !openNow() || !near()) return null;
      const match = TYPES[typeOf(c.id)][1] === cat, name = NAMES[ni];
      S.id = c.id; S.cat = cat; S.name = ni; S.day = d(); S.cur = null; S.lastNews = d(); save();
      K.bonds?.add?.(c.id, match ? 7 : 5, "friendpet");
      reg(); K.bag?.add?.("pet_photo", 1);
      K.life?.add?.("fun", 15); K.life?.add?.("social", 15); K.clock?.advance?.(120);
      K.rpg?.addXP?.(50, L("친구 고양이 입양", "Friend's cat adoption"));
      K.emit("petAdopt", { id: c.id, cat, name: ni, match });
      return { match, name };
    }
    const homeOf = () => K.friendHome?.(S.id) || K.homeDinner?.home?.(S.id) || PLACE;
    const nearHome = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === homeOf()), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const visitOpen = () => !!S.id && d() - S.visit >= 7 && (ANY || (h() >= 17 && h() < 21));
    function visit(toy) {
      if (!visitOpen() || !nearHome() || !TOYS[toy]) return null;
      const liked = TOYS[toy][2] === S.cat;
      S.visit = d(); S.visits++; if (liked) S.warm++; save();
      K.bonds?.add?.(S.id, liked ? 3 : 1, "friendpet");
      K.life?.add?.("fun", 12); K.clock?.advance?.(60);
      K.rpg?.addXP?.(15, L("친구 고양이 보러 가기", "Visiting a friend's cat"));
      K.emit("petVisit", { id: S.id, toy, liked, warm: S.warm });
      return { liked, warm: S.warm };
    }
    let lastT = -1;
    K.onFrame?.(() => {
      const t = d(); if (t === lastT) return; lastT = t;
      if (S.cur && d() > S.cur.until) { const id = S.cur.id; S.cur = null; save(); K.toast?.(`🐈 ${nm(id)}: ` + L("\"혼자 다녀왔어. 다음에 보러 와!\"", "\"Went by myself. Come meet the cat sometime!\""), true); return; }
      if (S.id && d() - S.lastNews >= 7 && K.friendFeed?.post) {
        const i = S.news % NEWS.length;
        S.news++; S.lastNews = d(); save();
        K.friendFeed.post(S.id, NEWS[i][0].replace("{n}", NAMES[S.name][0]), NEWS[i][1].replace("{n}", NAMES[S.name][1]), CATS[S.cat]?.[0] || "🐈");
        return;
      }
      if (!S.id && !S.cur && (ANY || d() >= 20)) {
        const fs = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
        if (fs.length && (ANY || mix(d() + ":petask") % 6 === 0)) ask(fs[mix(d() + ":petwho") % fs.length]);
      }
    });

    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!S.id || d() - S.visit < 7) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === homeOf()), pn = K.transit?.nameOf?.(homeOf()) || homeOf();
      return { ic: "🧶", color: "#f4acb7", t: L(`${P(NAMES[S.name])} 보러 가기`, `Visit ${P(NAMES[S.name])}`), m: L(`${nm(S.id)}의 집, ${pn} 17~21시`, `${nm(S.id)}'s place, ${pn} 17:00-21:00`), x: q?.x, z: q?.z, place: pn, later: true };
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🐈", color: "#f4acb7", t: L(`${nm(c.id)}, 고양이 입양 같이 가기`, `Adopt a cat with ${nm(c.id)}`), m: L(`${pname()} 고양이 쉼터, 주말 10~17시`, `Cat shelter in ${pname()}, weekends 10:00-17:00`), x: q?.x, z: q?.z, place: pname(), later: !openNow() };
    });

    let dialog = null, catSel = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "friendpet"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🐈 고양이 쉼터", "🐈 Cat shelter"))], c = S.cur;
      if (last) parts.push(last);
      else if (S.id) {
        parts.push(el("p", null, L(`${nm(S.id)}의 고양이 ${P(NAMES[S.name])}, 잘 지내요. 소식은 친구 스토리에 올라와요. 친해진 정도 ${"🐾".repeat(S.warm) || "-"}`, `${P(NAMES[S.name])} at ${nm(S.id)}'s place is doing well. Updates show up in Stories. Bond ${"🐾".repeat(S.warm) || "-"}`)));
        if (visitOpen() && nearHome()) {
          parts.push(el("p", "say", `${CATS[S.cat][0]} ${P(CATS[S.cat][2])}`), el("p", "sub", L("뭘 해 줄까?", "What will you do?")));
          for (const k of Object.keys(TOYS)) { const t = TOYS[k]; const b = btn(`${t[0]} ${P(t[1])}`, () => { const r = visit(k); if (!r) return; const p = el("div"); p.id = "friendpet-visit"; p.append(el("p", "say", r.liked ? L(`${P(NAMES[S.name])}, 신나서 골골송을 부른다.`, `${P(NAMES[S.name])} purrs happily.`) : L(`${P(NAMES[S.name])}, 시큰둥하게 하품만 한다.`, `${P(NAMES[S.name])} just yawns, unimpressed.`))); if (r.liked && r.warm === 3) p.append(el("p", "sub", L("🐾 처음으로 내 무릎에 올라와 잠들었다.", "🐾 It climbed onto my lap and fell asleep for the first time."))); open(p); }); b.dataset.toy = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        } else if (d() - S.visit >= 7) parts.push(el("p", "sub", L(`보러 가려면 ${nm(S.id)}의 집 동네에서 17~21시에 열어요.`, `To visit, open this near ${nm(S.id)}'s place, 17:00-21:00.`)));
      }
      else if (!c) parts.push(el("p", null, L("친한 친구가 고양이를 입양하고 싶어 하면 여기서 같이 골라요.", "When a close friend wants to adopt a cat, help them choose here.")));
      else if (!openNow() || !near()) parts.push(el("p", null, L(`${pname()} 고양이 쉼터, 토, 일요일 10~17시에 열어요.`, `Open this at the cat shelter in ${pname()}, Saturdays and Sundays 10:00-17:00.`)));
      else {
        parts.push(el("p", "say", `${emo(c.id)} ${nm(c.id)}: ${P(TYPES[typeOf(c.id)][0])}`));
        const keys = Object.keys(CATS), sh = mix(c.id + ":catord") % 3;
        for (let j = 0; j < 3; j++) { const k = keys[(j + sh) % 3], o = CATS[k]; const b = btn(`${catSel === k ? "✅ " : ""}${o[0]} ${P(o[1])}`, () => { catSel = k; open(); }); b.dataset.cat = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); if (catSel === k) parts.push(el("p", "sub", P(o[2]))); }
        if (catSel) {
          parts.push(el("p", "sub", L("이름은 뭐로 할까?", "What should we name it?")));
          const w = el("div"); w.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const ni of names()) { const b = btn(P(NAMES[ni]), () => { const r = adopt(catSel, ni); if (!r) return; catSel = null; const p = el("div"); p.id = "friendpet-done"; p.append(el("p", "say", r.match ? L(`${nm(S.id)}: "딱 내 고양이야. 첫눈에 알았어." ${P(r.name)}, 친구 품에서 골골댄다.`, `${nm(S.id)}: "This is my cat. I knew at first sight." ${P(r.name)} purrs in their arms.`) : L(`${nm(S.id)}: "생각했던 애랑은 다른데... 이상하게 정이 가." ${P(r.name)}, 친구 손가락을 살짝 깨문다.`, `${nm(S.id)}: "Not what I pictured... but I'm already attached." ${P(r.name)} nibbles their finger.`)), el("p", "sub", L("🐈 고양이 사진을 받았다.", "🐈 Got a photo of the cat."))); open(p); }); b.dataset.name = ni; w.append(b); }
          parts.push(w);
        }
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.friendPet = { open, ask, adopt, visit, TOYS, typeOf, CATS, NAMES, get cur() { return S.cur; }, get state() { return S; } };
  });
})();
