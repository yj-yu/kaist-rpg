/* campus-bucket.js: 🎓 칠 년 차 선배의 졸업 버킷리스트. '졸업 예정 7년차'(grad7)와 친한 사이(우정 2단계)가 되고 서른 날이 지나면, 선배가 드디어 학위 심사를 통과했다며 연락한다. 한 번만.
   - 대전에 칠 년을 살면서 못 해 본 네 가지를 같이 한다(순서 자유): 역전시장 칼국수(11~14시), 도시철도 타 보기(어디든 지하철로 내리기),
     엑스포 다리 야경(도룡 19~23시), 보문산 아침 산책(중구 남쪽 6~10시). 하나마다 선배 우정 +2, XP 25.
   - 넷을 다 하면 캠퍼스에서 학위복 사진(10~17시): 우정 +6, XP 80, 가방에 졸업 사진. why "bucket".
   이벤트 bucketStep {k, n, done}
   API: KRPG.bucket = {open(), offer(), check(k), photo(), ITEMS, state}  저장 "kaist.bucket.v1"  끄기 ?bucket=0, 시험 ?bucketany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bucket=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.bucket.v1", ANY = /[?&]bucketany=1\b/.test(location.search), WHO = "grad7";
  // k: [아이콘, 이름, 동네(null이면 지하철), 시간, 장면]
  const ITEMS = {
    noodle: ["🍜", ["역전시장 칼국수", "Station market kalguksu"], "station-market", [11, 14], ["\"칠 년 동안 대전역은 KTX 타러만 왔어. 이 국물을 이제야 알다니.\" 선배가 그릇째 들고 마신다.", "\"Seven years and I only came to the station for the KTX. Only now I find this broth.\" Your senior drinks straight from the bowl."]],
    subway: ["🚇", ["도시철도 타 보기", "Ride the metro"], null, null, ["\"학교랑 연구실만 오가서 지하철을 처음 타 봐. 생각보다 조용하고 빠르네.\" 선배가 노선도를 사진으로 찍는다.", "\"Lab and campus only, so this is my first metro ride. Quieter and faster than I thought.\" Your senior photographs the line map."]],
    bridge: ["🌉", ["엑스포 다리 야경", "Expo bridge at night"], "doryong-sinseong", [19, 23], ["\"맨날 실험 돌려 놓고 창밖으로만 봤던 불빛이 이거였구나.\" 둘이 한참 말없이 본다.", "\"So these are the lights I only ever saw from the lab window while experiments ran.\" You both watch in silence for a long time."]],
    bomun: ["🌄", ["보문산 아침 산책", "Morning walk on Bomunsan"], "junggu-south", [6, 10], ["\"새벽엔 늘 자거나 실험 중이었어. 아침 공기가 이런 맛이구나.\" 선배가 기지개를 크게 켠다.", "\"Dawn was always sleep or experiments. So this is what morning air tastes like.\" Your senior stretches wide."]]
  };
  let S = { started: -1, got: {}, done: false, photo: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("칠 년 차 선배", "the seventh-year senior"), emo = () => K.specials?.info?.(WHO)?.emoji || "🧪";
    const pname = id => K.transit?.nameOf?.(id) || id;
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const near = (id, r) => { if (ANY) return true; const q = place(id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < r); };
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = place("kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const inH = w => ANY || (h() >= w[0] && h() < w[1]);
    const n = () => Object.keys(S.got).length;
    const ready = () => { const s = K.specials?.state; return !!(s?.met?.[WHO]) && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO); };
    const active = () => S.started >= 0 && !S.done;
    function offer() {
      if (S.started >= 0 || !ready()) return false;
      S.started = d(); save();
      K.emit("bucketStep", { k: "start", n: 0, done: false });
      return true;
    }
    function check(k) {
      const it = ITEMS[k]; if (!active() || !it || S.got[k] != null) return null;
      if (it[2] && (!inH(it[3]) || !near(it[2], 260))) return null;
      S.got[k] = d(); save();
      K.bonds?.add?.(WHO, 2, "bucket");
      K.rpg?.addXP?.(25, L("졸업 버킷리스트", "Graduation bucket list"));
      K.emit("bucketStep", { k, n: n(), done: false });
      return { k, n: n() };
    }
    function photo() {
      if (!active() || n() < 4 || !inH([10, 17]) || !onCampus()) return null;
      S.done = true; S.photo = true; save();
      K.bonds?.add?.(WHO, 6, "bucket");
      K.rpg?.addXP?.(80, L("학위복 사진", "Graduation gown photo"));
      reg(); K.bag?.add?.("grad7_photo", 1);
      K.emit("bucketStep", { k: "photo", n: 4, done: true });
      return true;
    }
    const reg = () => { const I = K.bag?.ITEMS; if (I && !I.grad7_photo) I.grad7_photo = { ic: "🎓", n: ["칠 년 차 선배 졸업 사진", "Seventh-year senior's graduation photo"], price: 0, buff: 10, d: ["학위복 입은 선배 옆에서 찍은 사진. 보면 10분 동안 XP +10%.", "You beside your senior in a graduation gown. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    K.on("busRide", e => { if (active() && e?.mode === "subway" && S.got.subway == null) { const r = check("subway"); if (r) K.toast?.(`🚇 ${emo()} ${P(ITEMS.subway[4])}`); } });
    // 서른 날 넘게 친하면 먼저 연락
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.started >= 0 || !ready()) return;
      if (!ANY && (d() < 30 || h() < 9 || h() >= 21)) return;
      if (document.querySelector("dialog[open]")) return;
      if (offer()) open();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      if (n() >= 4) return { ic: "🎓", color: "#b5838d", t: L("선배 학위복 사진", "Senior's graduation photo"), m: L("캠퍼스, 10~17시", "On campus, 10:00-17:00"), go: onCampus() ? () => open() : undefined };
      const here = Object.keys(ITEMS).find(k => S.got[k] == null && ITEMS[k][2] && inH(ITEMS[k][3]) && near(ITEMS[k][2], 260));
      if (here) return { ic: ITEMS[here][0], color: "#b5838d", t: L(`버킷리스트: ${P(ITEMS[here][1])}`, `Bucket list: ${P(ITEMS[here][1])}`), m: L(`${emo()} 선배와 지금 여기서`, `Right here with ${emo()} your senior`), go: () => open() };
      return { ic: "🎓", color: "#b5838d", t: L(`선배 졸업 버킷리스트 ${n()}/4`, `Senior's bucket list ${n()}/4`), m: Object.keys(ITEMS).filter(k => S.got[k] == null).map(k => ITEMS[k][0]).join(" "), go: () => open(), later: true };
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bucket"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎓 칠 년 차 선배의 버킷리스트", "🎓 The seventh-year senior's bucket list"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.started < 0) { parts.push(el("p", null, L("선배와 더 친해지면 무슨 소식이 올지도 몰라요.", "Get closer to your senior and some news might come."))); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`${emo()} ${nm()}: "졸업하면 제일 먼저 말한다고 했지? 약속 지켰다."`, `${emo()} ${nm()}: "I said you'd be the first to know when I graduated. Promise kept."`))); return fin(); }
      if (n() === 0 && d() === S.started) parts.push(el("p", "say", L(`${emo()} ${nm()}: "나 심사 통과했어! 칠 년 만에! 그런데 대전에 칠 년 살면서 못 해 본 게 너무 많더라. 졸업 전에 같이 해 줄래?"`, `${emo()} ${nm()}: "I passed my defense! After seven years! But I've lived in Daejeon seven years and never did so much. Will you do these with me before I graduate?"`)));
      for (const k of Object.keys(ITEMS)) {
        const it = ITEMS[k], got = S.got[k] != null;
        const where = it[2] ? L(`${pname(it[2])}, ${it[3][0]}~${it[3][1]}시`, `${pname(it[2])}, ${it[3][0]}:00-${it[3][1]}:00`) : L("아무 지하철역에나 내리기", "Get off the metro anywhere");
        const line = el("p", got ? "sub" : null, `${got ? "✔" : "⬜"} ${it[0]} ${P(it[1])} (${where})`);
        parts.push(line);
        if (!got && it[2] && inH(it[3]) && near(it[2], 260)) { const b = btn(L(`${it[0]} 지금 같이 하기`, `${it[0]} Do it together now`), () => { const r = check(k); if (!r) return open(); open(el("p", "say", P(it[4]))); }); b.dataset.do = k; parts.push(b); }
      }
      if (n() >= 4) {
        if (inH([10, 17]) && onCampus()) { const b = btn(L("📸 학위복 입은 선배와 사진 찍기", "📸 Take a photo with your senior in a gown"), () => { if (!photo()) return open(); const p = el("div"); p.id = "bucket-done"; p.append(el("p", "say", L(`${emo()} ${nm()}: "칠 년 걸렸는데, 마지막 몇 주가 제일 재밌었다. 고마워."`, `${emo()} ${nm()}: "It took seven years, but these last weeks were the best part. Thank you."`)), el("p", "sub", L("가방에 졸업 사진이 들어갔어요.", "The graduation photo is in your bag."))); open(p); }); b.id = "bucket-photo"; parts.push(b); }
        else parts.push(el("p", "sub", L("넷 다 했어요! 캠퍼스에서 10~17시에 학위복 사진을 찍어요.", "All four done! Take the gown photo on campus, 10:00-17:00.")));
      }
      fin();
    }
    K.bucket = { open, offer, check, photo, ITEMS, get state() { return S; } };
  });
})();
