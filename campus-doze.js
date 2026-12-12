/* campus-doze.js: 😴 졸다가 종점. 기운이 바닥(25 아래)일 때 시내버스를 타면 세 번에 한 번(하루 한 번) 깜빡 졸아 내릴 곳을 지나친다.
   - K.transit.ride를 감싼다. 목적지 대신 출발지에서 가장 먼 동네(종점)에서 내린다. 가는 시간은 종점까지, 요금은 원래 목적지 기준 그대로.
   - 내리면 창: 종점에서 할 일 하나. ① 기사님 쉼터에서 커피 한 잔 얻어 마시기 ② 종점 동네 한 바퀴(그 동네 맛 도장 귀띔) ③ 바로 반대편 버스 타기.
   - 졸았으니 기운 +15. 종점 다섯 곳을 모으면 칭호.
   이벤트 doze {from, want, to, pick, n}
   API: KRPG.doze = {open(), pick(i), state}  저장 "kaist.doze.v1"  끄기 ?doze=0, 시험 ?dozeany=1(기운, 확률, 하루 제한 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]doze=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.doze.v1", ANY = /[?&]dozeany=1\b/.test(location.search);
  let S = { day: -1, n: 0, ends: {}, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, cur: null }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const PICKS = [
    ["☕", ["기사님 쉼터에서 커피 한 잔", "A coffee at the drivers' rest stop"], ["\"또 졸았어? 종점까지 오는 학생 꽤 많아.\" 기사님이 자판기 커피를 뽑아 준다.", "\"Dozed off again? Lots of students end up here.\" The driver buys you a vending-machine coffee."]],
    ["🚶", ["종점 동네 한 바퀴", "A lap around the end-of-line district"], ["처음 보는 골목. 문 앞에 줄 선 가게가 하나 보인다. 다음엔 일부러 와 봐야겠다.", "Streets you've never seen. One shop has a line out the door. You'll have to come back on purpose."]],
    ["🔁", ["바로 반대편 버스 타기", "Hop on the bus going back"], ["길 건너 정류장에 반대 방향 버스가 막 들어온다. 이번엔 안 졸 거다.", "A bus going the other way pulls into the stop across the street. This time you'll stay awake."]]
  ];

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const energy = () => K.life?.need?.("energy") ?? 100;
    const name = id => K.transit?.nameOf?.(id) || id;
    function wrap() {
      const T = K.transit; if (!T || T._dozeWrapped || !T.ride) return !!T?._dozeWrapped;
      const orig = T.ride.bind(T);
      T.ride = async (id, opt = {}) => {
        const mode = opt.mode === "subway" || opt.mode === "bike" ? opt.mode : "bus";
        const places = T.places?.() || [];
        const sleepy = ANY || (energy() < 25 && S.day !== d() && mix("doze:" + d()) % 3 === 0);
        if (mode !== "bus" || id === "kaist" || !sleepy || places.length < 3 || S.cur) return orig(id, opt);
        const p = K.player?.pos || { x: 0, z: 0 }, want = places.find(q => q.id === id);
        if (!want) return orig(id, opt);
        const far = places.filter(q => q.id !== id).map(q => ({ q, d: Math.hypot(q.x - p.x, q.z - p.z) })).sort((a, b) => b.d - a.d)[0]?.q;
        if (!far) return orig(id, opt);
        // 요금은 원래 목적지까지 낼 값(campus-transit.js fare와 같은 셈)
        const dw = Math.hypot(want.x - p.x, want.z - p.z), fare = opt.fare ?? Math.round((dw < 4000 ? 1500 : 2000) * (1 - (K.bag?.bonus?.("fare") || 0)) / 100) * 100;
        const r = await orig(far.id, { ...opt, fare });
        if (!r || r.ok === false) return r;
        K.clock?.advance?.(10);
        K.life?.add?.("energy", 15);
        S.day = d(); S.cur = { want: id, to: far.id }; save();
        setTimeout(() => open(), 400);
        return r;
      };
      T._dozeWrapped = true; return true;
    }
    if (!wrap()) { const iv = setInterval(() => { if (wrap()) clearInterval(iv); }, 1000); }
    function pick(i) {
      if (!S.cur || !PICKS[i]) return null;
      const { want, to } = S.cur;
      S.cur = null; S.n++; S.ends[to] = 1; save();
      K.rpg?.addXP?.(20, L("졸다가 종점", "Dozed to the end of the line"));
      if (i === 0) K.life?.add?.("energy", 10);
      if (i === 1) K.life?.add?.("fun", 10);
      K.emit("doze", { want, to, pick: i, n: S.n, ends: Object.keys(S.ends).length });
      if (i === 2) setTimeout(() => K.transit?.open?.(), 300);
      return { ok: true };
    }
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "doze"; document.body.append(dialog); }
      const parts = [el("h2", null, L("😴 졸다가 종점", "😴 Dozed to the end of the line"))];
      if (last) parts.push(last);
      else if (S.cur) {
        parts.push(el("p", null, L(`눈을 떠 보니 버스 안이 텅 비었다. "종점입니다." 여긴 ${name(S.cur.to)}. 내리려던 곳(${name(S.cur.want)})은 한참 전에 지났다.`, `You wake to an empty bus. "Last stop." This is ${name(S.cur.to)}. Your stop (${name(S.cur.want)}) was ages ago.`)));
        PICKS.forEach((k, i) => { const b = btn(`${k[0]} ${P(k[1])}`, () => { const r = pick(i); if (!r) return; const p = el("p", "say", P(k[2])); p.id = "doze-done"; open(p); }); b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
      } else parts.push(el("p", null, L(`지금까지 졸다가 간 종점 ${Object.keys(S.ends).length}곳.`, `End-of-line stops you've dozed to: ${Object.keys(S.ends).length}.`)));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.doze = { open, pick, get state() { return S; } };
  });
})();
