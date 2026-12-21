/* 시내 배달 알바: 우체국(캠퍼스 우편취급국 등 post_office 가게)에서 소포를 받아 대전 동네로 버스, 지하철, 택시를 타고 배달한다.
   우체국 창에 "📦 시내 배달" 줄. 하나씩, 하루 세 건까지. 게임 시간 150분 안에 그 동네 하차 지점 90m 안에 가면 전해진다.
   삯은 5,000원 + 거리 1km마다 700원(늦으면 절반), XP 40. 받는 사람 한마디.
   이벤트 courierDone {to, pay, late}
   API: KRPG.courier = {take(to?), cur(), state}  저장 localStorage "kaist.courier.v1" {cur:{to,until,pay,who}, day, n, total, won} */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]courier=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.courier.v1", PER_DAY = 3;
  let S = { cur: null, day: -1, n: 0, total: 0, won: 0 };
  try { S = { ...S, ...(JSON.parse(localStorage.getItem(KEY) || "null") || {}) }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const mins = () => day() * 1440 + (K.clock?.hour ?? 12) * 60;
  // [보내는 쪽 설명, 받는 사람 한마디]
  const PKG = [
    [["연구실 시약 견본", "Lab reagent samples"], ["\"조심히 오셨죠? 깨질까 봐 조마조마했어요.\"", "\"You came carefully, right? I was so nervous it'd break.\""]],
    [["동아리 공연 포스터 묶음", "A bundle of club show posters"], ["\"이거 붙이면 우리 동네도 공연 보러 가겠네요.\"", "\"Once these go up, the neighborhood will come to the show.\""]],
    [["손자에게 보내는 과학 키트", "A science kit for a grandkid"], ["\"손주가 카이스트 간다고 노래를 불러요. 고마워요.\"", "\"My grandkid won't stop saying they're going to KAIST. Thank you.\""]],
    [["반납 기한 넘긴 도서관 책", "An overdue library book"], ["\"아이고, 이게 거기 있었구나. 연체료는 비밀로 해 줘요.\"", "\"Oh, so that's where it went. Keep the late fee a secret.\""]],
    [["새로 찍은 학과 기념품", "Fresh department souvenirs"], ["\"졸업생 모임에 딱이네. 다들 좋아하겠어.\"", "\"Perfect for the alumni meetup. Everyone will love these.\""]],
    [["수리한 노트북", "A repaired laptop"], ["\"살아 돌아왔구나! 논문 파일이 이 안에 있어요.\"", "\"It lives! My thesis is on this thing.\""]],
    [["학생이 쓴 감사 편지", "A thank-you letter from a student"], ["\"편지라니, 요즘 보기 드문데. 답장 꼭 할게요.\"", "\"A real letter? That's rare these days. I'll write back.\""]],
    [["축제 경품 상자", "A box of festival prizes"], ["\"우리 시장 행사 경품이에요. 딱 맞춰 왔네.\"", "\"Prizes for our market event. Right on time.\""]]
  ];
  K.onBuilt(() => {
    const places = () => K.transit?.places?.() || [];
    const place = id => places().find(p => p.id === id);
    const pname = p => p ? L(p.label, p.en || p.label) : "";
    const won = n => K.wallet?.won?.(n) || `${n.toLocaleString()}원`;
    const bc = w => { const c = (w || "").charCodeAt((w || "").length - 1) - 0xAC00; return c >= 0 && c < 11172 ? c % 28 : 0; };
    const reul = w => w + (bc(w) ? "을" : "를"), ro = w => w + (bc(w) && bc(w) !== 8 ? "으로" : "로");
    const home = () => K.transit?.HOME || { x: 168.7, z: 540.8 };
    async function take(to) {
      if (S.cur) return false;
      if (S.day !== day()) { S.day = day(); S.n = 0; }
      if (S.n >= PER_DAY) return false;
      await K.transit?.load?.();
      const ps = places(); if (!ps.length) return false;
      const p = (to && place(to)) || ps[Math.floor(Math.random() * ps.length)], h = home();
      const km = Math.hypot(p.x - h.x, p.z - h.z) / 1000, pay = Math.round((5000 + km * 700) / 100) * 100;
      S.cur = { to: p.id, until: mins() + 150, pay, who: Math.floor(Math.random() * PKG.length) }; S.n++; save();
      K.toast?.("📦 " + L(`${reul(PKG[S.cur.who][0][0])} ${ro(pname(p))}. 게임 150분 안에, 삯 ${won(pay)}.`, `${PKG[S.cur.who][0][1]} to ${pname(p)}. Within 150 game min, pays ${won(pay)}.`), true);
      K.refreshGoals?.(); return true;
    }
    function deliver() {
      const c = S.cur; if (!c) return false;
      const late = mins() > c.until, pay = late ? Math.round(c.pay / 2 / 100) * 100 : c.pay;
      S.cur = null; S.total++; S.won += pay; save();
      K.wallet?.earn?.(pay, L("시내 배달 알바", "City courier job")); K.rpg?.addXP?.(40, L("시내 배달", "City delivery"));
      const w = PKG[c.who][1];
      K.toast?.("📦 " + L(w[0], w[1]) + " " + (late ? L(`늦어서 절반만, ${won(pay)}`, `Late, half pay: ${won(pay)}`) : L(`삯 ${won(pay)}, +40 XP`, `Paid ${won(pay)}, +40 XP`)), true);
      K.emit("courierDone", { to: c.to, pay, late }); K.refreshGoals?.(); return true;
    }
    let acc = 0;
    K.onFrame(dt => {
      if (!S.cur || (acc += dt) < 1.2) return; acc = 0;
      const p = place(S.cur.to), q = K.player?.pos;
      if (p && q && !K.vehicles?.active && Math.hypot(p.x - q.x, p.z - q.z) < 90) deliver();
    });
    // 우체국 창에 배달 줄
    K.on("shopVisit", e => { if (e?.kind === "post_office") setTimeout(() => row(6), 40); });
    function row(tries = 0) {
      const dl = document.getElementById("shop"); if (!dl?.open) { if (tries > 0) setTimeout(() => row(tries - 1), 150); return; }
      dl.querySelector("#courier-row")?.remove();
      const box = document.createElement("div"); box.id = "courier-row"; box.className = "fact";
      const t = document.createElement("div"); box.append(t);
      if (S.day !== day()) { S.day = day(); S.n = 0; save(); }
      if (S.cur) { const p = place(S.cur.to); t.textContent = "📦 " + L(`배달 중: ${pname(p)} (목표판을 봐요)`, `Delivering to ${pname(p)} (see the goal board)`); }
      else if (S.n >= PER_DAY) t.textContent = "📦 " + L("오늘 배달은 끝났어요. 내일 또 와요.", "No more deliveries today. Come back tomorrow.");
      else {
        t.textContent = "📦 " + L(`시내 배달 알바 (오늘 ${S.n}/${PER_DAY}). 버스나 택시로 대전 동네에 소포를 전해요.`, `City courier job (today ${S.n}/${PER_DAY}). Take parcels to Daejeon neighborhoods by bus or taxi.`);
        const b = document.createElement("button"); b.type = "button"; b.dataset.courier = "1"; b.style.cssText = "margin:6px 0 0"; b.textContent = L("소포 받기", "Take a parcel");
        b.onclick = async () => { b.disabled = true; if (await take()) dl.close(); else row(); };
        box.append(b);
      }
      const r = dl.querySelector(".row"); if (r) r.before(box); else dl.append(box);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null; const p = place(c.to), left = Math.ceil(c.until - mins());
      return { ic: "📦", color: "#c58b4a", t: L(`시내 배달: ${pname(p)}`, `Courier: ${pname(p)}`), m: left > 0 ? L(`게임 ${left}분 안에, 삯 ${won(c.pay)}`, `Within ${left} game min, pays ${won(c.pay)}`) : L("늦었지만 가면 절반은 받아요", "Late, but you'll still get half"), ...(p ? { x: p.x, z: p.z, place: pname(p) } : {}) };
    });
    K.courier = { take, cur: () => S.cur, deliver, get state() { return S; } };
  });
})();
