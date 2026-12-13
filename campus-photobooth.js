/* campus-photobooth.js: 📷 둔산 네 컷 사진관. 둔산 동네(dunsan-tanbang, 260m)에서 10~23시, 친구 1~3명과 4천 원에 네 컷. 하루 한 번.
   - 컷마다 포즈 넷 중 하나(브이, 하트, 웃긴 얼굴, 점프). 친구마다 좋아하는 포즈가 있어(이름으로 정해짐) 그 컷에서 맞으면 우정 +1, 표정이 산다.
   - 네 컷이 끝나면 사진 띠(이모지)와 가방에 네 컷 사진 한 장. 넷 다 누군가 신났으면 '인생 사진'.
   이벤트 photoBooth {ids, hits, best}
   API: KRPG.photoBooth = {open(), start(ids), shot(pose), faveOf(id), state, cur}  저장 "kaist.photobooth.v1"  끄기 ?photobooth=0, 시험 ?boothany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]photobooth=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.photobooth.v1", ANY = /[?&]boothany=1\b/.test(location.search), PLACE = "dunsan-tanbang", FEE = 4000;
  let S = { day: -1, n: 0, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const POSES = { v: ["✌️", ["브이", "Peace sign"]], heart: ["🫶", ["하트", "Heart hands"]], silly: ["🤪", ["웃긴 얼굴", "Silly face"]], jump: ["🤸", ["점프", "Jump"]] };
  const PK = Object.keys(POSES);
  const hash = s => { let h = 3; for (const ch of String(s)) h = (h * 37 + ch.charCodeAt(0)) >>> 0; return h; };
  const faveOf = id => PK[hash("pose" + id) % PK.length];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 15;
    const openNow = () => ANY || (h() >= 10 && h() < 23);
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.fourcut) K.bag.ITEMS.fourcut = { ic: "🎞️", n: ["네 컷 사진", "Four-cut photo strip"], price: 0, buff: 10, d: ["친구들과 찍은 네 컷. 보면 10분 동안 XP +10%", "A photo strip with friends. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    let R = null, dialog = null;
    function start(ids) {
      if (R || S.day === d() || !near() || !openNow()) return null;
      ids = [...new Set(ids || [])].filter(id => friends().includes(id)).slice(0, 3); if (!ids.length) return null;
      if (!ANY && K.wallet && !K.wallet.spend?.(FEE, L("네 컷 사진", "Photo booth"))) return null;
      R = { ids, shots: [], hits: 0 }; S.day = d(); save(); return R;
    }
    function shot(pose) {
      if (!R || !POSES[pose] || R.shots.length >= 4) return null;
      const happy = R.ids.filter(id => faveOf(id) === pose);
      for (const id of happy) K.bonds?.add?.(id, 1, "photoBooth");
      R.shots.push({ pose, happy }); if (happy.length) R.hits++;
      if (R.shots.length < 4) return { happy };
      const r = R; R = null; S.n++; if (r.hits > S.best) S.best = r.hits; save(); reg();
      K.bag?.add?.("fourcut", 1); K.rpg?.addXP?.(15 + r.hits * 5, L("네 컷 사진", "Photo booth")); K.life?.add?.("fun", 12); K.life?.add?.("social", 15);
      K.emit("photoBooth", { ids: r.ids, hits: r.hits, best: r.hits >= 4 });
      return { happy, end: r };
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "photobooth"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("📷 둔산 네 컷 사진관", "📷 Dunsan Photo Booth"));
    function strip(shots, ids) {
      const box = el("div"); box.style.cssText = "display:grid;grid-template-columns:repeat(2,1fr);gap:6px;max-width:260px;margin:8px auto;padding:8px;background:#f4efe6;border-radius:8px";
      shots.forEach(s => { const c = el("div", null, `${POSES[s.pose][0]} ${ids.map(id => s.happy.includes(id) ? "😆" : emo(id)).join("")} 🙋`); c.style.cssText = "background:#fff;color:#222;border-radius:4px;padding:14px 4px;text-align:center;font-size:18px"; box.append(c); });
      return box;
    }
    function shotView(last) {
      const parts = [title(), el("p", "sub", L(`${R.shots.length + 1}/4번째 컷. 3, 2, 1...`, `Shot ${R.shots.length + 1}/4. 3, 2, 1...`))];
      if (last) parts.push(el("p", "say", last));
      if (R.shots.length) parts.push(strip(R.shots, R.ids));
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const k of PK) { const b = btn(`${POSES[k][0]} ${P(POSES[k][1])}`, () => { const r = shot(k); if (!r) return; if (r.end) return endView(r.end); const line = r.happy.length ? L(`${r.happy.map(nm).join(", ")}: "이거지!" 표정이 확 산다.`, `${r.happy.map(nm).join(", ")}: "That's the one!" Their face lights up.`) : L("다들 어색하게 따라 한다.", "Everyone copies you a bit awkwardly."); shotView(line); }); b.dataset.pose = k; box.append(b); }
      parts.push(box); frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, r.hits >= 4 ? L("🌟 인생 사진이 나왔다!", "🌟 Photo of the year!") : L("🎞️ 사진이 나왔다", "🎞️ Your strip is ready")); h3.id = "booth-done";
      const parts = [title(), h3, strip(r.shots, r.ids), el("p", "sub", L(`신난 컷 ${r.hits}/4. 가방에 네 컷 사진, 친구들 휴대폰 배경이 바뀌었다.`, `${r.hits}/4 shots with a happy friend. Photo strip in your bag, and new phone wallpapers all round.`))];
      frame(parts);
    }
    function open() {
      if (R) return shotView();
      const parts = [title()];
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 이미 찍었어요. 사진은 가방에 있어요.", "Already took one today. It's in your bag."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네에 있어요. 버스나 도시철도로 가요.`, `It's in ${pname()}. Take a bus or the metro.`))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("아침 10시부터 밤 11시까지 해요.", "Open 10 a.m. to 11 p.m."))); return frame(parts); }
      const fs = friends(); if (!fs.length) { parts.push(el("p", null, L("혼자 찍기는 좀... 친구를 데려와요.", "Not solo... bring a friend."))); return frame(parts); }
      parts.push(el("p", null, L(`네 컷 ${FEE.toLocaleString()}원. 친구는 셋까지. 친구마다 좋아하는 포즈가 있어요.`, `₩${FEE.toLocaleString()} for four shots. Up to three friends. Everyone has a favorite pose.`)));
      const pick = new Set(), box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const id of fs.slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (pick.has(id)) pick.delete(id); else if (pick.size < 3) pick.add(id); b.style.outline = pick.has(id) ? "2px solid #f2cc8f" : ""; }); b.dataset.mate = id; box.append(b); }
      const go = btn(L("📷 부스 들어가기", "📷 Step into the booth"), () => { if (start([...pick])) shotView(); else K.toast?.(L("친구를 고르거나 돈을 확인해요.", "Pick a friend, or check your wallet.")); }); go.id = "booth-go"; go.style.marginTop = "8px";
      parts.push(box, go); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => R ? { ic: "📷", color: "#d88ab8", t: L("네 컷 찍는 중", "In the photo booth"), m: `${R.shots.length}/4`, go: () => open() } : null);
    K.photoBooth = { open, start, shot, faveOf, get state() { return S; }, get cur() { return R; } };
  });
})();
