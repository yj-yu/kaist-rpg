/* campus-taxi.js: 🚕 택시 (koreaworld-rpg 택시와 택시 직업 퀘스트를 KRPG로 다시 씀)
   1) 타기: 📱 택시 앱이나 캠퍼스 택시 승강장(OSM amenity=taxi) 앞 E로 부른다. 캠퍼스 건물이나 대전 동네 12곳 어디로든 간다.
      요금(예시값): 기본 4,300원(1.6km까지), 그 뒤 132m마다 100원. 1분에 500m를 달린 셈으로 게임 시각이 흐른다.
   2) 기사 알바: 차를 운전하는 중(K.vehicles.active)에 앱에서 콜을 받으면 캠퍼스 건물 앞에서 손님을 태워 다른 건물에 내려 준다.
      건물 15m 안에서 거의 멈추면 타고 내린다. 수입은 2,000원 + 300m마다 1,000원(K.wallet.earn).
   이벤트 taxiRide {to, fare, m}, taxiJob {m, pay}
   API KRPG.taxi = {open(), fare(m), ride(dest), call(), job(), state}  끄기 ?taxi=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]taxi=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.taxi.v1";
  let S = { rides: 0, jobs: 0, earned: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const fare = m => 4300 + Math.max(0, Math.ceil((m - 1600) / 132)) * 100;

  K.onBuilt(() => {
    const won = n => K.wallet?.won?.(n) || n + "";
    const bname = B => (B.b.d ? B.b.d + " " : "") + L(B.b.n || "", B.b.en || B.b.n || "");
    const named = () => (K.buildings || []).filter(B => B.b?.n && B.b?.d);
    const ro = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 && c % 28 !== 8 ? "으로" : "로"); };
    const ranks = (K.D?.poi || []).filter(p => p.t === "taxi" && p.c).map(p => ({ x: p.c[0], z: p.c[1], n: p.n }));
    // 건물 앞 내릴 자리: 가운데에서 첫 꼭짓점 쪽 벽 밖 2.5m
    function curb(B) {
      const p = B.p?.[0] || B.c, dx = p[0] - B.c[0], dz = p[1] - B.c[1], l = Math.hypot(dx, dz) || 1;
      return [p[0] + dx / l * 2.5, p[1] + dz / l * 2.5];
    }
    // 시험에서는 window.__taxiTestDrive = true로 운전 중인 것처럼 친다
    const driving = () => !!K.vehicles?.active || window.__taxiTestDrive === true;
    let busy = false;
    async function ride(dest) {
      if (busy || !dest) return { ok: false, why: "busy" };
      if (K.vehicles?.active) return { ok: false, why: "driving" };
      const p = K.player.pos, m = Math.hypot(dest.x - p.x, dest.z - p.z), f = fare(m);
      if (K.wallet && !K.wallet.spend(f, L(`택시: ${dest.name}`, `Taxi: ${dest.en || dest.name}`))) { K.toast?.("🚕 " + L(`요금 ${won(f)}이 모자라요.`, `Not enough for the ${won(f)} fare.`), true); return { ok: false, why: "money" }; }
      busy = true; dialog?.close();
      const ov = document.createElement("div"); ov.id = "taxi-ride"; ov.style.cssText = "position:fixed;inset:0;display:grid;place-items:center;background:#0b1220d9;color:#fff;z-index:60;font-size:18px;text-align:center";
      ov.textContent = "🚕 " + L(`${ro(dest.name)} 가는 중... 미터기 ${won(f)}`, `Heading to ${dest.en || dest.name}... meter ${won(f)}`); document.body.append(ov);
      let ok = true;
      try {
        if (dest.city && K.daejeon?.prepare) ok = await Promise.race([K.daejeon.prepare(dest.x, dest.z), new Promise(r => setTimeout(() => r(false), 25000))]);
        await new Promise(r => setTimeout(r, /[?&]busfast\b/.test(location.search) ? 100 : 1600));
        if (ok) {
          K.player.clearInput?.();
          K.player.pos.set(dest.x, (K.walkHeightAt ? K.walkHeightAt(dest.x, dest.z) : K.hAt(dest.x, dest.z)) || 0, dest.z);
          K.player.speed = 0; K.clock?.advance?.(Math.max(3, Math.round(m / 500)));
        }
      } catch (e) { ok = false; }
      ov.remove(); busy = false;
      if (!ok) { K.wallet?.earn?.(f, L("택시 요금 환불", "Taxi refund")); K.toast?.("🚕 " + L("길이 막혀 못 갔어요. 요금은 돌려받았어요.", "Couldn't get through. Fare refunded."), true); return { ok: false, why: "load" }; }
      S.rides++; save();
      K.emit("taxiRide", { to: dest.id, fare: f, m: Math.round(m) });
      if (dest.city) K.emit("busRide", { from: "taxi", to: dest.id, mode: "taxi", first: false });
      K.toast?.("🚕 " + L(`${dest.name}에 내렸어요. 요금 ${won(f)}`, `Arrived at ${dest.en || dest.name}. Fare ${won(f)}`), true);
      return { ok: true, fare: f };
    }
    // 기사 알바
    let job = null;
    function call() {
      if (!driving() || job) return null;
      const p = K.player.pos, list = named().map(B => ({ B, d: Math.hypot(B.c[0] - p.x, B.c[1] - p.z) }));
      const near = list.filter(o => o.d > 120 && o.d < 450); if (!near.length) return null;
      const a = near[Math.floor(Math.random() * near.length)].B;
      const far = list.map(o => ({ B: o.B, d: Math.hypot(o.B.c[0] - a.c[0], o.B.c[1] - a.c[1]) })).filter(o => o.d > 300 && o.d < 800);
      if (!far.length) return null;
      const b = far[Math.floor(Math.random() * far.length)].B;
      job = { a, b, stage: 0, m: Math.hypot(b.c[0] - a.c[0], b.c[1] - a.c[1]) };
      K.gwanakUI?.guideToStop?.({ x: a.c[0], z: a.c[1], name: bname(a), en: bname(a) });
      K.toast?.("🚕 " + L(`콜! ${bname(a)} 앞 손님`, `Call! Passenger at ${bname(a)}`), true); K.refreshGoals?.();
      return job;
    }
    let acc = 0, still = 0;
    K.onFrame(dt => {
      if (!job || (acc += dt) < .3) return; acc = 0;
      if (!driving()) { job = null; K.toast?.("🚕 " + L("차에서 내려 콜이 취소됐어요.", "You left the car. Call canceled.")); K.refreshGoals?.(); return; }
      const p = K.player.pos, B = job.stage ? job.b : job.a, slow = Math.abs(K.player.speed || 0) < 2;
      if (K.distToBuilding(B, p.x, p.z) < 15 && slow) still += .3; else still = 0;
      if (still < 1.2) return; still = 0;
      if (!job.stage) { job.stage = 1; K.gwanakUI?.guideToStop?.({ x: job.b.c[0], z: job.b.c[1], name: bname(job.b), en: bname(job.b) }); K.toast?.("🚕 " + L(`손님이 탔어요. ${bname(job.b)}까지`, `Passenger aboard. To ${bname(job.b)}`), true); K.refreshGoals?.(); return; }
      finish();
    });
    function finish() {
      if (!job) return null;
      const pay = 2000 + Math.floor(job.m / 300) * 1000, m = Math.round(job.m);
      job = null; S.jobs++; S.earned += pay; save();
      K.wallet?.earn?.(pay, L("택시 운행", "Taxi fare earned")); K.rpg?.addXP?.(25, L("택시 알바", "Taxi job"));
      K.emit("taxiJob", { m, pay });
      K.toast?.("🚕 " + L(`손님이 내렸어요. "감사합니다, 기사님!" 수입 ${won(pay)}, +25 XP`, `Passenger dropped off. "Thanks, driver!" Earned ${won(pay)}, +25 XP`), true);
      K.refreshGoals?.(); return pay;
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!job) return null; const B = job.stage ? job.b : job.a;
      return { ic: "🚕", color: "#e0b020", t: job.stage ? L(`손님 내려 주기: ${bname(B)}`, `Drop off at ${bname(B)}`) : L(`손님 태우기: ${bname(B)}`, `Pick up at ${bname(B)}`), m: L("건물 15m 안에서 멈춰요", "Stop within 15 m of the building"), x: B.c[0], z: B.c[1], place: bname(B) };
    });
    // 승강장 E
    const nearRank = () => { const p = K.player?.pos; return p && ranks.find(r => Math.hypot(r.x - p.x, r.z - p.z) < 10); };
    (K.interactors = K.interactors || []).push({
      priority: 0.25,
      prompt: () => (nearRank() && !document.querySelector("dialog[open]") && !K.vehicles?.active ? "🚕 " + L("택시 부르기", "Call a taxi") : null),
      interact: () => { if (!nearRank()) return false; open(); return true; }
    });
    // 창
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const css = document.createElement("style");
    css.textContent = "#taxi .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#taxi input{width:100%;padding:7px 9px;border-radius:8px;border:1px solid #556;margin:4px 0}#taxi ul{list-style:none;padding:0;margin:6px 0;max-height:300px;overflow:auto}#taxi li button{width:100%;text-align:left;margin:2px 0;padding:7px 10px}";
    document.head.append(css);
    async function open() {
      await K.transit?.load?.().catch(() => null);
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "taxi"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const parts = [el("h2", null, "🚕 " + L("택시", "Taxi"))];
      if (driving()) {
        parts.push(el("p", "sub", L(`운전 중이에요. 콜을 받으면 손님을 태워 돈을 벌어요. 지금까지 ${S.jobs}번, ${won(S.earned)}.`, `You're driving. Take calls to earn money. ${S.jobs} jobs so far, ${won(S.earned)}.`)));
        const b = el("button", null, job ? L("콜 진행 중", "Call in progress") : L("📞 콜 받기", "📞 Take a call")); b.type = "button"; b.dataset.call = "1"; b.disabled = !!job;
        b.onclick = () => { dialog.close(); if (!call()) K.toast?.("🚕 " + L("근처에 콜이 없어요. 조금 움직여 봐요.", "No calls nearby. Drive around a bit.")); };
        parts.push(b);
      } else {
        parts.push(el("p", "sub", L(`어디로 갈까요? 기본 ${won(4300)}, 1.6km 뒤 132m마다 100원 (예시 요금). 잔액 ${won(K.wallet?.balance?.() ?? 0)}`, `Where to? Base ${won(4300)}, then 100 per 132 m after 1.6 km (example fare). Balance ${won(K.wallet?.balance?.() ?? 0)}`)));
        const q = el("input"); q.type = "search"; q.placeholder = L("건물이나 동네 이름", "Building or neighborhood"); parts.push(q);
        const ul = el("ul"); parts.push(ul);
        const p = K.player.pos;
        const dests = [
          ...(K.transit?.places?.() || []).map(x => ({ id: x.id, name: x.label, en: x.en, x: x.x, z: x.z, city: true })),
          ...(K.views?.list?.() || []).filter(v => v.id !== "campustop").map(v => { const l = Math.hypot(v.x, v.z) || 1, k = v.kind === "peak" ? Math.min(300, l) / l : 0; return { id: "view-" + v.id, name: v.n, en: v.en, x: Math.round(v.x - v.x * k), z: Math.round(v.z - v.z * k), city: true, view: true }; }),
          ...named().map(B => { const c = curb(B); return { id: B.b.d, name: bname(B), en: bname(B), x: c[0], z: c[1] }; })
        ];
        const draw = () => {
          const t = q.value.trim().toLowerCase();
          const list = dests.filter(d => !t || (d.name + " " + (d.en || "")).toLowerCase().includes(t)).map(d => ({ d, m: Math.hypot(d.x - p.x, d.z - p.z) })).filter(o => o.m > 150).sort((a, b) => (b.d.city ? 1 : 0) - (a.d.city ? 1 : 0) || a.m - b.m).slice(0, 30);
          ul.replaceChildren(...list.map(({ d, m }) => { const li = el("li"), b = el("button", null, `${d.view ? "🏔️" : d.city ? "🏙️" : "🏫"} ${L(d.name, d.en || d.name)}  ${(m / 1000).toFixed(1)}km, ${won(fare(m))}`); b.type = "button"; b.dataset.to = d.id; b.onclick = () => ride(d); li.append(b); return li; }));
        };
        q.oninput = draw; draw();
      }
      const r = el("div", "row"), c = el("button", null, L("닫기", "Close")); c.type = "button"; c.onclick = () => dialog.close(); r.append(c); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); K.player?.clearInput?.();
    }
    K.taxi = { open, fare, ride, call, finish, job: () => job, get state() { return S; } };
  });
})();
