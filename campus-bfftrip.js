/* campus-bfftrip.js: 💛 절친 기념 여행. 우정이 절친(인맥 4단계, bondLevel lv 3)이 되면 그 친구가 "우리 하루 놀러 가자"고 한다. 친구마다 한 번.
   - 가는 곳은 그 친구가 좋아하는 선물 종류로 정해진다(커피 유성, 간식 대전역, 밥 대흥, 책 둔산, 꽃 도안, 전자기기 도룡).
   - 그 동네(260m)에 9~21시에 가면 장면 셋: 도착, 처음 만난 날 이야기(대답 셋, 고민 상담에서 그 친구가 바라는 말투면 더 깊은 대답), 사진 한 장.
   - 끝나면 XP 100, 우정 +10, 가방에 그 친구와의 사진, 앨범. 바라는 말투를 맞히면 친구가 속마음 한 줄을 더 들려준다.
   이벤트 bffTrip {id, place, deep}
   API: KRPG.bffTrip = {offer(id), go(), talk(style), cur, state, spot(id)}  저장 "kaist.bfftrip.v1"  끄기 ?bfftrip=0, 시험 ?bffany=1(자리, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bfftrip=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.bfftrip.v1", ANY = /[?&]bffany=1\b/.test(location.search);
  let S = { cur: null, done: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 좋아하는 선물 → [동네, 도착 장면]
  const SPOTS = {
    coffee: ["yuseong-center", ["온천 거리 골목 카페. 창가 자리에 앉자마자 둘 다 같은 메뉴를 시켰다.", "A cafe off the hot spring street. You both order the same drink the moment you sit down."]],
    snack: ["station-market", ["중앙시장 먹자골목. 한 봉지씩 사서 나눠 먹다 보니 손이 열 개라도 모자라다.", "The Central Market food alley. Sharing bag after bag, you could use ten more hands."]],
    meal: ["daeheung-eunhaeng-seonhwa", ["은행동 오래된 칼국숫집. 친구가 '여기는 꼭 너랑 오고 싶었어' 한다.", "An old noodle shop in Eunhaeng-dong. \"I always wanted to bring you here,\" your friend says."]],
    book: ["dunsan-tanbang", ["둔산 큰 서점. 서로에게 책 한 권씩 골라 주기로 했다. 고르는 데 한 시간이 걸렸다.", "A big bookstore in Dunsan. You agree to pick a book for each other. It takes an hour."]],
    flower: ["doan-gwanjeo", ["도안 호수공원. 꽃길을 따라 걷다가 벤치에 나란히 앉았다.", "Doan Lake Park. You walk the flower path and sit side by side on a bench."]],
    gadget: ["doryong-sinseong", ["도룡동 과학관 앞. 둘이 체험관 버튼을 다 눌러 보느라 직원이 웃는다.", "Outside the science museum in Doryong. You press every button in the hands-on hall and the staff laugh."]]
  };
  const TALK = {
    ear: [["가만히 그 얘기를 끝까지 듣기", "Quietly listen to the whole story"], ["\"그때 사실 되게 힘들었거든. 네가 들어 줘서 버텼어.\"", "\"I was having a hard time back then. You listening is what got me through.\""]],
    fix: [["\"다음엔 이런 거 같이 해 보자\" 계획 세우기", "\"Let's do this next\" and start planning"], ["\"너랑 있으면 뭐든 될 것 같아. 그게 좋아.\"", "\"With you, things feel doable. I like that.\""]],
    joke: [["처음 만난 날 실수를 흉내 내며 웃기기", "Act out the day you met and make them laugh"], ["\"너 진짜... 그날 그렇게 웃긴 애인 줄 몰랐어.\" 한참 웃다 눈가를 훔친다.", "\"You're ridiculous. I didn't know you were that funny back then.\" They laugh until their eyes water."]]
  };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const spot = id => { const likes = K.bonds?.likes?.(id) || []; const k = likes.find(x => SPOTS[x]) || "meal"; return { kind: k, place: SPOTS[k][0], text: SPOTS[k][1] }; };
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const near = id => { if (ANY) return true; const q = place(id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const reg = id => { const k = "bffphoto_" + id; if (K.bag?.ITEMS && !K.bag.ITEMS[k]) K.bag.ITEMS[k] = { ic: "📸", n: [`절친 사진: ${nm(id)}`, `Photo with ${nm(id)}`], price: 0, buff: 30, d: ["절친 기념 여행 사진. 보면 30분 동안 XP +10%", "Best-friend trip photo. +10% XP for 30 min"] }; };
    setTimeout(() => { for (const id of Object.keys(S.done)) reg(id); }, 0);
    function offer(id) {
      if (S.cur || S.done[id] != null || !id) return null;
      const s = spot(id); S.cur = { id, place: s.place, phase: "go", day: d() }; save();
      K.toast?.(`💛 ${emo(id)} ${nm(id)}: ` + L(`"우리 이제 절친이잖아. 하루 날 잡아서 ${pname(s.place)}에 놀러 가자!"`, `"We're best friends now. Let's take a day trip to ${pname(s.place)}!"`), true);
      return S.cur;
    }
    function go() {
      const c = S.cur; if (!c || c.phase !== "go" || !near(c.place) || (!ANY && (h() < 9 || h() >= 21))) return null;
      c.phase = "talk"; save(); return c;
    }
    function talk(style) {
      const c = S.cur; if (!c || c.phase !== "talk" || !TALK[style]) return null;
      const deep = K.advice?.prefers ? K.advice.prefers(c.id) === style : style === "ear";
      S.cur = null; S.done[c.id] = d(); S.n++; save(); reg(c.id);
      K.rpg?.addXP?.(100, L("절친 기념 여행", "Best-friend trip"));
      K.bonds?.add?.(c.id, 10, "bffTrip"); K.bag?.add?.("bffphoto_" + c.id, 1);
      K.life?.add?.("fun", 25); K.life?.add?.("social", 30);
      K.clock?.advance?.(180);
      K.emit("bffTrip", { id: c.id, place: c.place, deep });
      return { id: c.id, style, deep };
    }
    K.on("bondLevel", e => { if (e?.lv === 3) setTimeout(() => offer(e.id), 1500); });
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bfftrip"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = id => el("h2", null, L(`💛 절친 여행: ${nm(id)}`, `💛 A Day with ${nm(id)}`));
    function open() {
      const c = S.cur; if (!c) return;
      if (c.phase === "go" && !go()) { const parts = [title(c.id), el("p", null, L(`${pname(c.place)}에서 만나기로 했다. 아침 9시부터 밤 9시 사이에 가요.`, `You agreed to meet in ${pname(c.place)}. Go between 9 a.m. and 9 p.m.`))]; return frame(parts); }
      const s = spot(c.id), parts = [title(c.id), el("p", null, P(s.text)), el("p", null, L(`해가 기울 무렵 불쑥 묻는다. ${nm(c.id)}: "우리 처음 만난 날 기억나?"`, `As the sun dips, ${nm(c.id)} asks out of nowhere, "Remember the day we met?"`))];
      for (const k of Object.keys(TALK)) { const b = btn(P(TALK[k][0]), () => { const r = talk(k); if (!r) return; endView(r); }); b.dataset.talk = k; b.style.cssText += ";display:block;width:100%;text-align:left;margin:4px 0"; parts.push(b); }
      frame(parts);
    }
    function endView(r) {
      const parts = [title(r.id)];
      if (r.deep) parts.push(el("p", null, `${emo(r.id)} ${P(TALK[r.style][1])}`));
      else parts.push(el("p", null, L(`${nm(r.id)}, 웃으며 고개를 끄덕인다. "그래, 그날 그랬지."`, `${nm(r.id)} smiles and nods. "Yeah, that's how it was."`)));
      const h3 = el("h3", null, L("📸 둘이 찍은 사진 한 장", "📸 One photo of the two of you")); h3.id = "bff-done"; parts.push(h3);
      parts.push(el("p", "sub", L(`XP +100, 우정 +10, 가방에 사진` + (r.deep ? ". 속마음을 들었다." : ""), `+100 XP, +10 friendship, a photo in your bag` + (r.deep ? ". You heard what they really felt." : ""))));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      const q = place(c.place), here = near(c.place);
      return { ic: "💛", color: "#e0b84d", t: L(`절친 여행: ${nm(c.id)}`, `Day trip with ${nm(c.id)}`), m: here ? L("도착! 누르면 시작", "You're here! Tap to start") : L(`${pname(c.place)}, 9~21시`, `${pname(c.place)}, 9:00-21:00`), ...(here || !q ? { go: () => open() } : { x: q.x, z: q.z, place: pname(c.place) }) };
    });
    K.bffTrip = { offer, go, talk, open, spot, get cur() { return S.cur; }, get state() { return S; } };
  });
})();
