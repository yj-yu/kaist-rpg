/* campus-happenings.js: ⚡ 캠퍼스 돌발 상황. 캠퍼스를 걷다 보면 가끔 작은 일이 생긴다(소나기, 거위 떼, 주운 학생증, 빠진 자전거 체인 등).
   - 실제 시간으로 첫 12분 뒤부터, 그 뒤 8~15분마다 한 번(캠퍼스 안, 차나 버스를 타지 않을 때, 열린 창이 없을 때). 알림과 목표판 줄로만 알린다.
   - 목표판 줄을 누르면 고르기 둘~셋. 결과는 XP, 능력치 경험, 생활(욕구) 변화, 가끔 지갑이나 가방. 게임 시각 2시간이 지나면 사라진다.
   이벤트 happening {id, i}
   API: KRPG.happenings = {fire(id), choose(i), cur(), LIST, state}  저장 "kaist.happenings.v1" {seen:{id:n}, n}  끄기 ?happen=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]happen=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.happenings.v1";
  let S = { seen: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // id: [아이콘, 제목, 상황, 고르기[글, 능력치, XP, 결과, fx]]  fx: {wallet:-n, item:"id", life:{need:n}}
  const LIST = {
    rain: ["🌧️", ["갑자기 소나기", "Sudden shower"], ["맑던 하늘에서 굵은 빗방울이 떨어진다.", "Fat raindrops fall from a clear sky."],
      [[["편의점에서 우산을 산다 (3,000원)", "Buy an umbrella (₩3,000)"], "int", 15, ["보송하게 다음 건물까지 갔다.", "You reach the next building dry."], { wallet: 3000 }],
       [["가까운 건물까지 전력 질주", "Sprint to the nearest building"], "str", 25, ["간발의 차로 처마 밑에 닿았다. 숨이 차다.", "You make it under the eaves, panting."], { life: { energy: -10 } }],
       [["그냥 비를 맞으며 걷는다", "Just walk in the rain"], "art", 20, ["옷은 젖었지만 이상하게 기분이 좋다.", "Soaked, but strangely happy."], { life: { fun: 15, clean: -25 } }]]],
    geese: ["🪿", ["거위 떼가 길을 막았다", "Geese block the path"], ["거위 다섯 마리가 길 한가운데서 회의 중이다.", "Five geese are holding a meeting mid-path."],
      [[["조용히 회의가 끝나길 기다린다", "Wait quietly for the meeting to end"], "cha", 25, ["대장 거위가 고개를 끄덕이고 길을 비켜 줬다.", "The lead goose nods and makes way."], {}],
       [["빙 돌아서 간다", "Take the long way around"], "str", 15, ["300m를 더 걸었다. 다리는 튼튼해졌다.", "300 extra meters. Stronger legs."], { life: { energy: -5 } }],
       [["거위 사진을 찍는다", "Photograph the geese"], "art", 20, ["사진은 잘 나왔다. 한 마리가 쫓아와서 뛰었다.", "Great shot. One chased you, so you ran."], { life: { fun: 10 } }]]],
    idcard: ["🪪", ["떨어진 학생증", "A dropped student ID"], ["벤치 아래에 학생증이 떨어져 있다.", "A student ID lies under a bench."],
      [[["학생회관 분실물 센터에 맡긴다", "Turn it in at the lost and found"], "cha", 25, ["분실물 센터 직원이 '요즘 보기 드문 학생'이라며 사탕을 줬다.", "The clerk calls you a rare gem and hands you candy."], {}],
       [["학생증 뒤 학과 사무실에 연락한다", "Call the department office on the back"], "int", 25, ["주인이 10분 만에 뛰어와 고맙다고 몇 번이나 말했다.", "The owner runs over in ten minutes, thanking you again and again."], { life: { social: 10 } }]]],
    chain: ["🚲", ["자전거 체인이 빠졌다", "A slipped bike chain"], ["옆에서 한 학생이 빠진 자전거 체인을 붙잡고 울상이다.", "A student next to you stares glumly at a slipped bike chain."],
      [[["손에 기름 묻혀 가며 끼워 준다", "Get greasy and fix it"], "str", 25, ["철컥. 체인이 돌아갔다. 손은 까매졌다.", "Clunk. The chain catches. Your hands are black."], { life: { clean: -15 } }],
       [["체인 거는 법을 영상으로 같이 찾는다", "Look up a how-to video together"], "int", 20, ["둘이 머리를 맞대고 3분 만에 해냈다.", "Heads together, you manage it in three minutes."], { life: { social: 8 } }]]],
    tourist: ["📸", ["사진 부탁", "A photo request"], ["견학 온 가족이 본관 앞에서 사진을 부탁한다.", "A visiting family asks you to take their photo."],
      [[["구도를 잡아 세 장 찍어 준다", "Frame it and take three shots"], "art", 25, ["'와, 사진 작가세요?' 소리를 들었다.", "'Wow, are you a photographer?'"], {}],
       [["캠퍼스 명소도 몇 곳 알려 준다", "Also recommend a few campus spots"], "cha", 25, ["가족이 오리연못 쪽으로 신나게 걸어갔다.", "The family heads happily toward the duck pond."], { life: { social: 8 } }]]],
    parcel: ["📦", ["길 잃은 택배 기사님", "A lost delivery driver"], ["택배 기사님이 'W 몇 동이 어디예요?' 하고 묻는다.", "A delivery driver asks where some W building is."],
      [[["지도를 펴서 가장 빠른 길을 알려 드린다", "Pull up the map and give the fastest route"], "int", 25, ["기사님이 엄지를 치켜들고 떠났다.", "The driver gives a thumbs-up and drives off."], {}],
       [["짐 하나를 들고 같이 걸어간다", "Carry a box and walk them there"], "str", 25, ["기사님이 음료수를 하나 건넸다.", "The driver hands you a drink."], { item: "milk" }]]],
    sample: ["☕", ["무료 커피 시음", "Free coffee tasting"], ["새로 연 카페가 시음 커피를 나눠 준다.", "A new cafe is handing out sample coffee."],
      [[["한 잔 받고 맛 평가를 남긴다", "Take a cup and leave a review"], "art", 15, ["'산미가 있네요'라고 적었다. 사실 잘 모른다.", "You wrote 'nice acidity'. You have no idea."], { item: "coffee" }],
       [["친구 몫까지 받아 간다", "Grab one for a friend too"], "cha", 15, ["친구에게 커피를 건네니 하루가 밝아졌다.", "Handing a friend coffee brightened both your days."], { life: { social: 10 } }]]],
    outage: ["🔦", ["정전된 복도", "A blacked-out hallway"], ["강의동 복도 불이 나갔다. 학생들이 휴대폰 불빛에 의지하고 있다.", "The lecture hall corridor lost power. Students are using phone lights."],
      [[["앞장서서 비상구 쪽으로 안내한다", "Lead everyone to the exit"], "cha", 25, ["나와 보니 다들 박수를 쳤다. 조금 쑥스럽다.", "Outside, everyone claps. A bit embarrassing."], {}],
       [["시설팀 번호를 찾아 신고한다", "Find the facilities number and report it"], "int", 25, ["5분 뒤 불이 들어왔다.", "Lights back in five minutes."], {}]]]
  };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
  const now = () => (K.clock?.day ?? 0) * 1440 + Math.round((K.clock?.hour ?? 12) * 60);

  K.onBuilt(() => {
    let cur = null, next = Date.now() + 12 * 60e3;
    function fire(id) {
      const ids = Object.keys(LIST);
      if (!id) { const fresh = ids.filter(k => !S.seen[k]); const pool = fresh.length ? fresh : ids; id = pool[Math.floor(Math.random() * pool.length)]; }
      if (!LIST[id]) return false;
      cur = { id, until: now() + 120 };
      const h = LIST[id];
      K.toast?.(`${h[0]} ` + L(`돌발 상황: ${h[1][0]}! 목표판에서 어떻게 할지 골라요.`, `Something's up: ${h[1][1]}! Choose what to do from the goals panel.`), true);
      K.refreshGoals?.(); return true;
    }
    function choose(i) {
      if (!cur) return null; const h = LIST[cur.id], o = h[3][i]; if (!o) return null;
      const fx = o[4] || {};
      if (fx.wallet && !K.wallet?.spend?.(fx.wallet, P(o[0]))) return { poor: true };
      const id = cur.id; cur = null; S.seen[id] = (S.seen[id] || 0) + 1; S.n++; save();
      K.rpg?.addXP?.(o[2], P(h[1])); K.skills?.gain?.(o[1], 3);
      if (fx.item) K.bag?.add?.(fx.item, 1);
      if (fx.life && K.life?.add) for (const [k, v] of Object.entries(fx.life)) K.life.add(k, v);
      K.emit("happening", { id, i });
      K.refreshGoals?.();
      return { o, h };
    }
    let dialog = null;
    function open() {
      if (!cur) return; const h = LIST[cur.id];
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "happening"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const parts = [el("h2", null, `${h[0]} ${P(h[1])}`), el("p", null, P(h[2]))], box = el("div", "opts");
      box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      h[3].forEach((o, i) => { const b = btn(P(o[0]), () => { const r = choose(i); if (!r) return; if (r.poor) { K.toast?.(L("돈이 모자라요.", "Not enough money.")); return; } const c = btn(L("닫기", "Close"), () => dialog.close()); c.style.color = "#eef2ff"; dialog.replaceChildren(el("h2", null, `${h[0]} ${P(h[1])}`), el("p", null, P(r.o[3])), el("p", null, L(`XP +${r.o[2]}`, `+${r.o[2]} XP`)), c); }); b.dataset.opt = i; b.style.cssText = "text-align:left;color:#eef2ff"; box.append(b); });
      const c = btn(L("나중에", "Later"), () => dialog.close()); c.style.cssText = "color:#eef2ff;margin-top:10px";
      dialog.replaceChildren(...parts, box, c); if (!dialog.open) dialog.showModal();
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt || 0.016; if (tick < 3) return; tick = 0;
      if (cur && now() > cur.until) { cur = null; K.refreshGoals?.(); }
      if (cur || Date.now() < next) return;
      if (K.vehicles?.active || K.transit?.riding || K.daejeon?.active?.size || document.querySelector("dialog[open]")) return;
      next = Date.now() + (8 + Math.random() * 7) * 60e3;
      fire();
    });
    (K.goalHooks = K.goalHooks || []).push(() => cur ? { ic: LIST[cur.id][0], color: "#e0a030", t: L("돌발 상황", "Something's up"), m: P(LIST[cur.id][1]), go: () => open() } : null);
    K.happenings = { fire, choose, open, cur: () => cur, LIST, get state() { return S; } };
  });
})();
