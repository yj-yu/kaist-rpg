/* campus-breadfest.js: 🥐 대전 빵축제. 10월 셋째 주말(토, 일) 10~20시, 도룡(엑스포 쪽, doryong-sinseong) 400m 안.
   - 실제 축제는 지역 빵집 100곳 넘게 모이는 가을 행사(2026년은 10월 17~18일 엑스포과학공원, 공개 보도). 여기 부스와 빵은 모두 지어낸 것, 실제 가게 이름은 쓰지 않는다.
   - 하루 한 번, 두 시간(120분) 안에 다섯 부스 중 줄을 골라 선다. 줄 길이는 부스와 시각마다 다르고(12~15시가 제일 김), 부스 사이 걷기 10분. 돈은 지갑에서.
   - 산 빵은 가방에(먹거나 친구에게 선물). 다섯 부스를 다 사 보면 칭호. 토요일 18~19시엔 개막 롤케이크 자르기를 보고 한 조각 받는다.
   이벤트 breadFest {step: buy|done|roll, id, n}  why 없음
   API: KRPG.breadFest = {STALLS, open(), queue(i), buy(i), finish(), roll(), isDay(cal), state}  저장 "kaist.breadfest.v1"  끄기 ?breadfest=0, 시험 ?breadfestany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]breadfest=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.breadfest.v1", ANY = /[?&]breadfestany=1\b/.test(location.search), PLACE = "doryong-sinseong", BUDGET = 120, WALK = 10;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 아이콘, 이름, 값, 기본 줄(분), 설명
  const STALLS = [
    ["🥖", ["효모 실험 바게트", "Yeast-lab baguette"], 5000, 45, ["반죽 부푸는 걸 현미경으로 보여 주는 부스", "A booth that shows rising dough under a microscope"]],
    ["🍰", ["생과일 케이크 조각", "Fresh fruit cake slice"], 6500, 35, ["딸기 대신 가을 무화과", "Autumn figs instead of strawberries"]],
    ["🍠", ["고구마 소보로", "Sweet potato streusel bun"], 3500, 25, ["겉은 바삭, 속은 군고구마", "Crunchy top, roasted sweet potato inside"]],
    ["🌽", ["옥수수 식빵", "Corn milk bread"], 4500, 15, ["옥수수 알이 박힌 큰 식빵", "A big loaf studded with corn kernels"]],
    ["🥨", ["꿀 꽈배기", "Honey twist"], 2500, 8, ["줄이 금방 줄어드는 시장표 꽈배기", "A market-style twist with a fast-moving line"]]
  ];
  let S = { day: -1, used: 0, got: {}, all: {}, roll: -1, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
  const isDay = c => !!c && c.month === 10 && ((c.weekday === 6 && c.date >= 15 && c.date <= 21) || (c.weekday === 0 && c.date >= 16 && c.date <= 22));

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const cal = () => K.clock?.calendar;
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => { const q = place(); return q ? L(q.label || q.n || "도룡", q.en || "Doryong") : L("도룡", "Doryong"); };
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 400); };
    const today = () => ANY || isDay(cal());
    const can = () => today() && near() && (ANY || (h() >= 10 && h() < 20));
    const fresh = () => { if (S.day !== d()) { S.day = d(); S.used = 0; S.got = {}; save(); } };
    const queue = i => { const hh = Math.floor(h()), peak = hh >= 12 && hh < 15 ? 1.5 : hh < 11 || hh >= 18 ? .7 : 1; return Math.max(3, Math.round(STALLS[i][3] * peak * (.8 + (mix(d() + ":" + i + ":" + hh) % 40) / 100))); };
    const reg = () => { const I = K.bag?.ITEMS; if (!I) return; STALLS.forEach((s, i) => { const k = "fbread_" + i; if (!I[k]) I[k] = { ic: s[0], n: s[1], price: 0, hp: 15, d: [`빵축제에서 줄 서서 산 ${s[1][0]}. ${s[4][0]}.`, `${s[1][1]}, bought after waiting in line at the bread festival. ${s[4][1]}.`] }; }); if (!I.fbread_roll) I.fbread_roll = { ic: "🍥", n: ["개막 롤케이크 한 조각", "A slice of the opening roll cake"], price: 0, hp: 20, d: ["15m 롤케이크를 다 같이 자르고 받은 한 조각.", "A slice from the 15-meter roll cake everyone cut together."] }; };
    setTimeout(reg, 0);
    function buy(i) {
      fresh();
      if (!can() || !STALLS[i] || S.got[i]) return null;
      const cost = queue(i) + (Object.keys(S.got).length ? WALK : 0);
      if (S.used + cost > BUDGET) return { late: true, cost };
      if (!ANY && K.wallet?.spend && K.wallet.spend(STALLS[i][2], L("빵축제", "Bread festival")) === false) return { broke: true };
      S.used += cost; S.got[i] = 1; S.all[i] = 1; S.n++; save();
      reg(); K.bag?.add?.("fbread_" + i, 1);
      K.rpg?.addXP?.(12, L("빵축제 줄서기", "Bread festival line"));
      K.emit("breadFest", { step: "buy", id: i, n: Object.keys(S.all).length });
      return { cost, left: BUDGET - S.used };
    }
    function roll() {
      const c = cal();
      if (S.roll === d() || !near() || !(ANY || (c?.weekday === 6 && isDay(c) && h() >= 18 && h() < 19))) return false;
      S.roll = d(); save(); reg(); K.bag?.add?.("fbread_roll", 1);
      K.emit("breadFest", { step: "roll" });
      return true;
    }
    function finish() { fresh(); const n = Object.keys(S.got).length; if (!n) return null; S.used = BUDGET; save(); K.emit("breadFest", { step: "done", n, all: Object.keys(S.all).length }); return n; }
    let tick = 0, told = -1;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (!today() || told === d() || document.querySelector("dialog[open]")) return;
      const c = cal(); if (!ANY && !(c?.weekday === 6 && h() >= 8)) return;
      told = d(); K.toast?.("🥐 " + L(`이번 주말 ${pname()}에서 대전 빵축제! 빵집 부스 백여 곳, 줄 서기 각오하세요.`, `Daejeon bread festival this weekend in ${pname()}! Over a hundred bakery booths. Be ready to queue.`));
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!today()) return null; fresh();
      if (S.used >= BUDGET) return null;
      const q = place();
      return { ic: "🥐", color: "#ffb74d", t: L("대전 빵축제 줄서기", "Queue at the Daejeon bread festival"), m: L(`${pname()} 10~20시, 남은 시간 ${BUDGET - S.used}분`, `${pname()} 10:00-20:00, ${BUDGET - S.used} min left`), x: q?.x, z: q?.z, place: pname(), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null;
    function open(msg) {
      fresh();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "breadfest"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🥐 대전 빵축제", "🥐 Daejeon bread festival"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (msg) parts.push(el("p", "say", msg));
      if (!today()) { parts.push(el("p", null, L("빵축제는 10월 셋째 주말에 열려요.", "The bread festival is held on the third weekend of October."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L(`${pname()}에서 10~20시에 열려요.`, `Open in ${pname()}, 10:00-20:00.`))); return fin(); }
      const left = BUDGET - S.used;
      parts.push(el("p", "sub", L(`남은 시간 ${left}분, 부스 사이 걷기 ${WALK}분. 산 빵 ${Object.keys(S.got).length}개.`, `${left} min left, ${WALK} min walk between booths. Bought ${Object.keys(S.got).length}.`)));
      const c = cal();
      if (S.roll !== d() && (ANY || (c?.weekday === 6 && h() >= 18 && h() < 19))) { const b = btn(L("🍥 개막 롤케이크 자르기 보러 가기", "🍥 Watch the opening roll cake cutting"), () => open(roll() ? L("15m 롤케이크를 다 같이 잘랐다. 한 조각 받았어요.", "Everyone cut the 15-meter roll cake together. You got a slice.") : null)); b.id = "breadfest-roll"; parts.push(b); }
      if (left <= 0) { parts.push(el("p", null, L("오늘 줄서기는 여기까지. 내일 또 와도 돼요.", "That's it for today's lines. Come back tomorrow."))); return fin(); }
      STALLS.forEach((s, i) => {
        if (S.got[i]) { parts.push(el("p", "sub", `✅ ${s[0]} ${P(s[1])}`)); return; }
        const w = queue(i) + (Object.keys(S.got).length ? WALK : 0);
        const b = btn(`${s[0]} ${P(s[1])}, ${s[2].toLocaleString()}${L("원", " won")}, ${L(`줄 ${w}분`, `${w} min wait`)}${w > left ? L(" (시간 모자람)", " (not enough time)") : ""}`, () => { const r = buy(i); open(!r ? null : r.late ? L("그 줄은 너무 길어요. 다른 부스를 보세요.", "That line is too long. Try another booth.") : r.broke ? L("지갑이 비었어요.", "Your wallet is empty.") : L(`${s[0]} ${P(s[1])} 샀다! ${P(s[4])}.`, `Got the ${P(s[1]).toLowerCase()}! ${P(s[4])}.`)); });
        b.dataset.stall = i; parts.push(b);
      });
      const e = btn(L("🚶 오늘은 그만 돌기", "🚶 Done for today"), () => { const n = finish(); open(n ? L(`오늘 빵 ${n}개. 봉투가 묵직하다.`, `${n} breads today. The bag feels heavy.`) : null); }); e.id = "breadfest-end"; parts.push(e);
      return fin();
    }
    K.breadFest = { STALLS, open, queue, buy, finish, roll, isDay, get state() { return S; } };
  });
})();
