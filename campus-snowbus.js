/* campus-snowbus.js: ❄️ 눈 오는 날 버스. 눈이 오거나 쌓인 날(K.weather kind snow 또는 snow 0.4 이상) 시내버스를 타면 눈길 장면 하나(하루 한 번).
   - 장면 넷(지어낸 사람들): 언덕에서 헛바퀴 도는 버스, 정류장에서 미끄러진 어르신, 눈 속 아이 장갑, 제설차 기다리며 나눠 먹는 간식.
   - 고를 것 둘. 기운, 재미, 사람 욕구가 조금씩 바뀐다. 안 본 장면이 먼저. 넷 다 보면 칭호.
   - 다른 창이 열려 있으면 닫힐 때까지 기다린다(1.5초씩 여덟 번).
   이벤트 snowBus {i, pick, n, first}
   API: KRPG.snowBus = {open(i), pick(j), snowy(), seen(), SCENES, state}  저장 "kaist.snowbus.v1"  끄기 ?snowbus=0, 시험 ?snowbusany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]snowbus=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.snowbus.v1", ANY = /[?&]snowbusany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SCENES = [
    ["🚌", ["언덕길에서 버스 바퀴가 헛돈다. 기사님이 \"죄송합니다, 잠깐만요\" 하신다. 뒷자리 승객들이 일어선다.", "The bus wheels spin on an uphill. The driver says, \"Sorry, just a moment.\" The passengers in the back stand up."],
      [[["같이 내려서 밀기", "Get off and help push"], ["\"하나, 둘, 셋!\" 버스가 움찔 움직이자 다 같이 환호했다. 손은 꽁꽁 얼었다.", "\"One, two, three!\" The bus lurches forward and everyone cheers. Your hands are frozen."], { energy: -10, social: 12, fun: 6 }],
       [["내려서 지하철역까지 걷기", "Get off and walk to the subway"], ["뽀드득 뽀드득. 지하철역까지 눈길 산책이 됐다.", "Crunch, crunch. The walk to the station turns into a snowy stroll."], { energy: -5, fun: 6 }]]],
    ["🧓", ["정류장에서 버스에 오르던 어르신이 얼어붙은 계단에서 휘청한다.", "An elder boarding at the stop wobbles on the icy step."],
      [[["팔을 잡아 부축하기", "Take their arm and help them up"], ["\"고마워, 학생. 오늘 같은 날은 무릎이 말을 안 들어.\"", "\"Thank you, student. My knees don't listen on days like this.\""], { social: 10 }],
       [["기사님께 차를 낮춰 달라고 하기", "Ask the driver to lower the bus"], ["치익, 버스가 몸을 낮췄다. 어르신이 천천히 올라 자리에 앉았다.", "Hiss. The bus kneels down. The elder climbs in slowly and sits."], { social: 6, fun: 2 }]]],
    ["🧤", ["정류장 눈 더미 위에 작은 털장갑 한 짝이 떨어져 있다. 막 떠난 버스 창에 아이가 손을 흔든다.", "A small knit mitten lies on a snowbank at the stop. A kid waves from the window of the bus that just left."],
      [[["주워서 기사님께 맡기기", "Pick it up and leave it with the driver"], ["\"종점에서 전해 줄게요.\" 기사님이 계기판 위에 올려 두었다.", "\"I'll pass it along at the terminus.\" The driver sets it on the dashboard."], { social: 8 }],
       [["정류장 표지판에 걸어 두기", "Hang it on the stop sign"], ["눈사람 모자처럼 걸어 두었다. 돌아오는 길에 찾겠지.", "You hang it like a snowman's hat. They'll find it on the way back."], { fun: 6 }]]],
    ["🍠", ["제설차가 지나갈 때까지 버스가 멈췄다. 앞자리 승객이 봉지에서 군고구마를 꺼낸다.", "The bus waits for a snowplow to pass. The passenger in front pulls roasted sweet potatoes from a bag."],
      [[["\"저도 귤 있어요\" 나눠 먹기", "\"I've got tangerines\" and share"], ["버스 안이 작은 간식 시장이 됐다. 기사님도 귤 하나를 받았다.", "The bus becomes a little snack market. Even the driver gets a tangerine."], { social: 10, energy: 6 }],
       [["창밖 눈 구경하며 기다리기", "Watch the snow and wait"], ["노란 제설차 불빛이 눈발 사이로 천천히 지나간다.", "The snowplow's yellow lights crawl past through the flurries."], { fun: 8 }]]]
  ];
  let S = { day: -1, seen: {}, n: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const seen = () => Object.keys(S.seen).length;
    const snowy = () => ANY || K.weather?.kind === "snow" || (K.weather?.snow || 0) >= 0.4;
    const showLater = (i, tries = 0) => { if (document.querySelector("dialog[open]") && tries < 8) return setTimeout(() => showLater(i, tries + 1), 1500); if (S.cur === i) open(i); };
    K.on("busRide", e => {
      if (!e || e.mode !== "bus" || S.day === d() || !snowy()) return;
      const fresh = SCENES.map((_, i) => i).filter(i => !S.seen[i]), pool = fresh.length ? fresh : SCENES.map((_, i) => i);
      const i = pool[mix(d() + ":snowbus") % pool.length];
      S.day = d(); S.cur = i; save();
      setTimeout(() => showLater(i), 600);
    });
    function pick(j) {
      const i = S.cur; if (i == null || !SCENES[i] || !SCENES[i][2][j]) return null;
      const fx = SCENES[i][2][j][2];
      for (const k of ["energy", "fun", "social"]) if (fx[k]) K.life?.add?.(k, fx[k]);
      const first = !S.seen[i]; S.seen[i] = 1; S.cur = null; S.n++; save();
      K.rpg?.addXP?.(first ? 20 : 8, L("눈 오는 날 버스", "Snow-day bus"));
      K.emit("snowBus", { i, pick: j, n: seen(), first });
      return { i, j, first, n: seen() };
    }
    let dialog = null;
    function open(i, last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "snowbus"; document.body.append(dialog); }
      const parts = [el("h2", null, L("❄️ 눈 오는 날 버스", "❄️ Snow-day bus"))];
      if (last) parts.push(last);
      else if (i == null || i !== S.cur) parts.push(el("p", null, L(`눈 오는 날 시내버스에서만 보이는 장면. 본 장면 ${seen()}/${SCENES.length}`, `Scenes you only see on the city bus on snowy days. Seen ${seen()}/${SCENES.length}`)));
      else {
        const sc = SCENES[i];
        parts.push(el("p", "say", `${sc[0]} ${P(sc[1])}`));
        sc[2].forEach((c, j) => { const b = btn(P(c[0]), () => { const r = pick(j); if (!r) return; const p = el("div"); p.id = "snowbus-done"; p.append(el("p", "say", P(c[1]))); if (r.first) p.append(el("p", "sub", L(`눈길 장면 ${r.n}/${SCENES.length}`, `Snow scenes ${r.n}/${SCENES.length}`))); open(null, p); }); b.dataset.pick = j; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => { dialog.close(); if (S.cur != null) { S.cur = null; save(); } })); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.snowBus = { open: i => open(i ?? S.cur), pick, snowy, seen, SCENES, get state() { return S; } };
  });
})();
