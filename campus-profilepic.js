/* campus-profilepic.js: 📸 프로필 사진 찍어 주기. 열이틀쯤마다 친구(우정 1단계)가 "프로필 사진 새로 찍고 싶은데 찍어 줄래?" 하고 부탁한다.
   - 친구가 원하는 분위기마다 자리와 시각이 있다: 오리연못 노을(16~19시), 한밭수목원 초록(둔산, 10~16시), 엑스포 다리 야경(도룡, 20~23시). 이틀 안.
   - 그 자리에 가면 사진 창. 친구가 좌우로 천천히 움직이고 가끔 눈을 깜박인다. 화면 삼등분 선 가까이에 있고 눈을 뜬 순간 셔터를 누른다(세 장).
   - 가장 잘 나온 장이 점수: 딱 맞으면 인생 사진(우정 +5), 괜찮으면 +3, 아니면 +1. 다음 날 친구 소식에 새 프로필 사진.
   이벤트 profilePic {id, vibe, grade: 2|1|0}  bonds why "profilepic"
   API: KRPG.profilePic = {ask(id?, vibe?), here(), shoot(t), finish(), pose(t), cur(), VIBES, state}  저장 "kaist.profilepic.v1"  끄기 ?profilepic=0, 시험 ?picany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]profilepic=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.profilepic.v1", ANY = /[?&]picany=1\b/.test(location.search), GAP = 12, W = 300, H = 200;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  // 분위기: 이름, 자리(캠퍼스 좌표 또는 동네 id), 시각, 하늘 색 둘
  const VIBES = {
    pond: [["오리연못 노을", "Duck Pond sunset"], { x: 140, z: 218 }, [16, 19], ["#f6a96b", "#6b4c7a"], ["\"연못에 노을 비칠 때 찍어 줘.\"", "\"Shoot it when the sunset hits the pond.\""]],
    green: [["한밭수목원 초록", "Hanbat Arboretum greens"], "dunsan-tanbang", [10, 16], ["#bfe3a5", "#4f8a55"], ["\"수목원 초록색 배경으로, 자연스럽게.\"", "\"Arboretum greens behind me, natural look.\""]],
    night: [["엑스포 다리 야경", "Expo Bridge night view"], "doryong-sinseong", [20, 23], ["#26305e", "#0d1022"], ["\"엑스포 다리 불 켜졌을 때 야경으로!\"", "\"Night shot with the Expo Bridge lit up!\""]]
  };
  const VK = Object.keys(VIBES);
  let S = { cur: null, next: 4, n: 0, best: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // t초에 친구 자리(0~1)와 눈 뜸. 1.6초마다 0.25초 깜박임, 좌우 7초 주기
  const pose = (t, seed = 0) => ({ x: 0.5 + 0.38 * Math.sin((t + seed) * 2 * Math.PI / 7), blink: ((t + seed) % 1.6) < 0.25 });
  // 삼등분 선(1/3, 2/3)까지 거리 픽셀
  const off = x => Math.min(Math.abs(x - 1 / 3), Math.abs(x - 2 / 3)) * W;
  const grade = p => p.blink ? 0 : off(p.x) < 10 ? 2 : off(p.x) < 28 ? 1 : 0;

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = id => K.transit?.nameOf?.(id) || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const where = v => typeof VIBES[v][1] === "string" ? pname(VIBES[v][1]) : L("오리연못", "the Duck Pond");
    const hourOk = v => ANY || (h() >= VIBES[v][2][0] && h() < VIBES[v][2][1]);
    function ask(id, vibe) {
      if (S.cur) return null;
      const fs = friends(); id = id || fs[mix(d() + ":pic") % (fs.length || 1)]; if (!id || !fs.includes(id)) return null;
      vibe = VIBES[vibe] ? vibe : VK[mix("vibe:" + id + d()) % VK.length];
      S.cur = { id, vibe, day: d(), shots: [], seed: (mix(id) % 70) / 10 }; S.next = d() + GAP; save();
      const ask4 = P(VIBES[vibe][4]).replace(/^"|"$/g, "");
      K.toast?.(L(`📸 ${nm(id)}: "프로필 사진 새로 찍고 싶은데 찍어 줄래? ${ask4}"`, `📸 ${nm(id)}: "Want to take my new profile pic? ${ask4}"`), true);
      K.refreshGoals?.(); return S.cur;
    }
    function here() {
      const c = S.cur; if (!c) return false; if (ANY) return true;
      const spot = VIBES[c.vibe][1], p = K.player?.pos; if (!p) return false;
      const q = typeof spot === "string" ? (K.transit?.places?.() || []).find(x => x.id === spot) : spot;
      return !!q && Math.hypot(q.x - p.x, q.z - p.z) < (typeof spot === "string" ? 260 : 45);
    }
    function shoot(t) {
      const c = S.cur; if (!c || c.shots.length >= 3 || !here() || !hourOk(c.vibe)) return null;
      const p = pose(t, c.seed), g = grade(p); c.shots.push(g); save(); const final = c.shots.length >= 3 ? finish() : null; return { g, x: p.x, blink: p.blink, final };
    }
    function finish() {
      const c = S.cur; if (!c || !c.shots.length) return null;
      const g = Math.max(...c.shots); S.cur = null; S.n++; if (g === 2) S.best++; S.last = { id: c.id, vibe: c.vibe, g, day: d() }; save();
      K.bonds?.add?.(c.id, [1, 3, 5][g], "profilepic");
      K.emit("profilePic", { id: c.id, vibe: c.vibe, grade: g });
      K.refreshGoals?.(); return { grade: g };
    }
    let dialog = null, raf = 0, t0 = 0;
    function draw(cv, c) {
      const x = cv.getContext("2d"), t = (performance.now() - t0) / 1000, p = pose(t, c.seed), V = VIBES[c.vibe];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, V[3][0]); g.addColorStop(1, V[3][1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (c.vibe === "night") { x.fillStyle = "#ffd76a"; for (let i = 0; i < 12; i++) x.fillRect(10 + i * 25, 150 + (i % 3) * 4, 3, 3); }
      x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 1; for (const k of [1, 2]) { x.beginPath(); x.moveTo(W * k / 3, 0); x.lineTo(W * k / 3, H); x.stroke(); x.beginPath(); x.moveTo(0, H * k / 3); x.lineTo(W, H * k / 3); x.stroke(); }
      const px = p.x * W; x.fillStyle = "#2b2b38"; x.beginPath(); x.arc(px, 92, 20, 0, Math.PI * 2); x.fill(); x.fillRect(px - 24, 112, 48, 70);
      x.fillStyle = "#fff"; if (p.blink) { x.fillRect(px - 10, 90, 7, 2); x.fillRect(px + 3, 90, 7, 2); } else { x.beginPath(); x.arc(px - 7, 90, 3, 0, 7); x.arc(px + 7, 90, 3, 0, 7); x.fill(); }
      raf = requestAnimationFrame(() => dialog?.open ? draw(cv, c) : 0);
    }
    function show(msg) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "profilepic"; document.body.append(dialog); }
      cancelAnimationFrame(raf);
      const c = S.cur, parts = [el("h2", null, L("📸 프로필 사진", "📸 Profile pic"))];
      if (msg) for (const m of [].concat(msg)) parts.push(el("p", "say", m));
      if (c) {
        const V = VIBES[c.vibe];
        parts.push(el("p", null, L(`${nm(c.id)}: ${P(V[4])} (${P(V[0])}, ${V[2][0]}~${V[2][1]}시)`, `${nm(c.id)}: ${P(V[4])} (${P(V[0])}, ${V[2][0]}:00-${V[2][1]}:00)`)));
        if (!here() || !hourOk(c.vibe)) parts.push(el("p", null, L(`${where(c.vibe)}에서 ${V[2][0]}~${V[2][1]}시에 찍어요.`, `Shoot at ${where(c.vibe)}, ${V[2][0]}:00-${V[2][1]}:00.`)));
        else {
          parts.push(el("p", null, L(`삼등분 선 가까이, 눈 뜬 순간에 📸. 남은 장: ${3 - c.shots.length}`, `Hit 📸 near a third line with eyes open. Shots left: ${3 - c.shots.length}`)));
          const cv = el("canvas"); cv.width = W; cv.height = H; cv.style.cssText = "display:block;margin:6px auto;border-radius:8px;max-width:100%"; parts.push(cv);
          const r = el("div", "row");
          const s = btn("📸", () => { const res = shoot((performance.now() - t0) / 1000); if (!res) return; const txt = res.blink ? L("앗, 눈 감았다.", "Oops, eyes closed.") : res.g === 2 ? L("이건 인생 사진이다!", "That's the one!") : res.g === 1 ? L("나쁘지 않다.", "Not bad.") : L("구도가 조금 아쉽다.", "The framing's a bit off."); if (res.final) { const f = res.final; show([txt, f.grade === 2 ? L(`${nm(c.id)}: "와, 이거 바로 프로필로 한다!"`, `${nm(c.id)}: "Wow, this is going straight to my profile!"`) : f.grade === 1 ? L(`${nm(c.id)}: "고마워, 괜찮게 나왔네."`, `${nm(c.id)}: "Thanks, it turned out fine."`) : L(`${nm(c.id)}: "음… 다음에 또 부탁할게."`, `${nm(c.id)}: "Hmm… I'll ask again sometime."`)]); } else show(txt); });
          s.dataset.shoot = "1"; s.style.fontSize = "20px"; r.append(s); parts.push(r);
          t0 = t0 || performance.now(); requestAnimationFrame(() => draw(cv, c));
        }
      } else if (!msg) parts.push(el("p", null, L("친구가 사진을 부탁하면 여기서 찍어요.", "When a friend asks for a photo, take it here.")));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    let tick = 0, told = null;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      const c = S.cur;
      if (c && !ANY && d() > c.day + 2) { if (c.shots.length) finish(); else { S.cur = null; save(); K.refreshGoals?.(); } return; }
      if (c && here() && hourOk(c.vibe) && told !== c.day + c.vibe) { told = c.day + c.vibe; K.toast?.(L(`📸 ${nm(c.id)}: "여기야! 빛 좋다."`, `📸 ${nm(c.id)}: "This is the spot! Great light."`)); K.refreshGoals?.(); }
      if (!c && !ANY && d() >= S.next && h() >= 9 && h() < 18) ask();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null; const V = VIBES[c.vibe], on = here() && hourOk(c.vibe);
      const spot = V[1], q = typeof spot === "string" ? null : spot;
      return { urgent: on, later: !hourOk(c.vibe), ic: "📸", color: "#e48aa0", t: L(`${nm(c.id)} 프로필 사진`, `${nm(c.id)}'s profile pic`), m: L(`${P(V[0])}, ${V[2][0]}~${V[2][1]}시`, `${P(V[0])}, ${V[2][0]}:00-${V[2][1]}:00`), ...(q && !on ? { x: q.x, z: q.z, place: P(V[0]) } : { go: () => show() }) };
    });
    K.profilePic = { ask, here, shoot, finish, pose, grade, open: () => show(), cur: () => S.cur, VIBES, get state() { return S; } };
  });
})();
