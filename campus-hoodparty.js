/* campus-hoodparty.js: 🏮 동네 잔치. 시내 동네가 "우리 동네"(campus-hoods.js 3단계)가 되면 그 동네 이웃이 다음 주말 잔치에 부른다.
   - 잔치는 다음 토요일(이미 토요일이면 그다음) 16~20시, 그 동네(260m). 동네마다 한 번.
   - 친구를 셋까지 데려간다(+3). 가방에서 직접 만든 것(요리, 텃밭 채소, 도자기, 사진, 김치 등) 하나를 들고 가면 이웃 마음 +1, XP +30.
   - 잔치에서 할 일 하나: 윷놀이, 노래자랑, 평상 수다. 친구가 좋아하는 것이면 그 친구 +1 더.
   이벤트 hoodParty {hood, ids, dish, fun}
   API: KRPG.hoodParty = {open(), join(ids, dish, fun), FUN, state}  저장 "kaist.hoodparty.v1"  끄기 ?hoodparty=0, 시험 ?partyany=1(날짜, 시각, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hoodparty=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hoodparty.v1", ANY = /[?&]partyany=1\b/.test(location.search);
  const FUN = { yut: ["🎲", ["윷놀이", "Yut nori"], ["멍석 위로 윷이 날았다. 모가 나오자 골목이 들썩였다.", "The sticks fly across the mat. A perfect throw and the whole alley roars."]], song: ["🎤", ["노래자랑", "Singing contest"], ["마이크를 잡자 할머니들이 박자를 맞춰 손뼉을 쳤다.", "You grab the mic and the grandmas clap along to the beat."]], talk: ["🪑", ["평상 수다", "Chatting on the bench"], ["평상에 둘러앉아 동네 옛날이야기를 들었다. 해가 지는 줄도 몰랐다.", "Gathered on the wooden bench, you hear old stories about the neighborhood until the sun is long gone."]] };
  const MADE = /^(dish_|veg_|pottery_|walkphoto_|kimchi_jar|stonebox)/;
  let S = { due: {}, done: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 17, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const host = id => { const f = (K.townfolk?.list?.() || []).find(x => x.id === id); return f ? `${f.emoji || "🙂"} ${L(f.name, f.en || f.name)}` : L("🙂 동네 이웃", "🙂 A neighbor"); };
    const near = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nextSat = () => { const w = wd(); let k = (6 - w + 7) % 7; if (k === 0) k = 7; return d() + k; };
    const favFun = id => Object.keys(FUN)[mix("fun:" + id) % 3];
    // 지금 열 수 있는 잔치(동네 id) 하나
    const now = () => Object.keys(S.due).find(id => !S.done[id] && near(id) && (ANY || (d() === S.due[id] && h() >= 16 && h() < 20))) || null;
    const made = () => Object.keys(K.bag?.state?.inv || {}).filter(k => MADE.test(k) && K.bag.state.inv[k] > 0);
    K.on("hoodLevel", e => {
      if (e?.lv !== 3 || S.due[e.id] || S.done[e.id]) return;
      S.due[e.id] = ANY ? d() : nextSat(); save();
      K.toast?.(`🏮 ${host(e.id)}: ` + L(`"이제 우리 동네 사람이네! 토요일 16시에 잔치 하니까 친구들 데리고 와."`, `"You're one of us now! Block party Saturday at 4. Bring your friends."`), true);
    });
    function join(ids, dish, fun) {
      const id = now(); if (!id || !FUN[fun]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(x => fs.includes(x)).slice(0, 3);
      const inv = K.bag?.state?.inv || {};
      if (dish && !(MADE.test(dish) && inv[dish] > 0)) dish = null;
      if (dish) { inv[dish]--; if (!inv[dish]) delete inv[dish]; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {} const T = K.townfolk?.state; if (T) { T.heart[id] = Math.min(5, (T.heart[id] || 0) + 1); try { localStorage.setItem("kaist.townfolk.v1", JSON.stringify(T)); } catch (e) {} } }
      const hits = [];
      for (const f of ids) { const hit = favFun(f) === fun; if (hit) hits.push(f); K.bonds?.add?.(f, 3 + (hit ? 1 : 0), "hoodParty"); }
      S.done[id] = 1; delete S.due[id]; S.n++; save();
      K.clock?.advance?.(150);
      K.life?.add?.("fun", 30); K.life?.add?.("hunger", 40); if (ids.length) K.life?.add?.("social", 25);
      K.rpg?.addXP?.(60 + (dish ? 30 : 0), L("동네 잔치", "Block party"));
      K.emit("hoodParty", { hood: id, ids, dish, fun });
      return { hood: id, ids, dish, hits };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const id = Object.keys(S.due).find(x => !S.done[x]); if (!id) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === id), left = S.due[id] - d();
      if (left < 0) return null;
      return { ic: "🏮", color: "#e76f51", t: L(`${pname(id)} 동네 잔치`, `${pname(id)} block party`), m: L(`${left ? `${left}일 뒤` : "오늘"} 16~20시`, `${left ? `In ${left} day(s)` : "Today"}, 16:00-20:00`), x: q?.x, z: q?.z, place: pname(id), go: now() ? () => open() : undefined };
    });
    // 날짜가 지나면 다음 토요일로 미룬다(이웃은 기다려 준다)
    let acc = 0;
    K.onFrame?.(() => { const t = performance.now(); if (t - acc < 5000) return; acc = t; for (const [id, day] of Object.entries(S.due)) if (!S.done[id] && (d() > day || (d() === day && h() >= 20))) { S.due[id] = nextSat(); save(); } });
    // 화면
    let dialog = null, sel = [], dish = null, fun = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hoodparty"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🏮 동네 잔치", "🏮 Block party"))];
      if (last) { parts.push(last); return frame(parts); }
      const id = now();
      if (!id) { const w = Object.keys(S.due).filter(x => !S.done[x]); parts.push(el("p", null, w.length ? L(`${w.map(pname).join(", ")} 잔치: 토요일 16~20시에 그 동네로 가요.`, `${w.map(pname).join(", ")} party: go there Saturday 16:00-20:00.`) : L(`시내 동네가 우리 동네가 되면 이웃이 잔치에 불러요. 지금까지 ${S.n}번 갔어요.`, `When a district becomes your neighborhood, the neighbors throw you a party. You've been to ${S.n}.`))); return frame(parts); }
      parts.push(el("p", null, L(`${pname(id)} 골목에 천막이 섰다. 저쪽에서 ${host(id)}의 목소리가 들린다. "왔어? 앉아, 앉아!"`, `A tent is up in a ${pname(id)} alley. ${host(id)} waves. "You made it! Sit, sit!"`)));
      const fs = friends();
      if (fs.length) {
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const f of fs.slice(0, 8)) { const on = sel.includes(f); const b = btn(`${on ? "✅ " : ""}${emo(f)} ${nm(f)}`, () => { sel = on ? sel.filter(x => x !== f) : sel.length < 3 ? [...sel, f] : sel; open(); }); b.dataset.mate = f; fb.append(b); }
        parts.push(el("p", "sub", L("데려온 친구(셋까지)", "Friends with you (up to three)")), fb);
      }
      const ms = made();
      if (ms.length) {
        const db = el("div"); db.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const k of ms.slice(0, 8)) { const it = K.bag.ITEMS?.[k]; const b = btn(`${dish === k ? "✅ " : ""}${it?.ic || "🎁"} ${it ? P(it.n) : k}`, () => { dish = dish === k ? null : k; open(); }); b.dataset.dish = k; db.append(b); }
        parts.push(el("p", "sub", L("들고 갈 것(직접 만든 것)", "Bring something you made")), db);
      }
      parts.push(el("p", "sub", L("잔치에서 뭐 할까?", "What will you do at the party?")));
      const fr = el("div"); fr.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      const likes = k => sel.filter(f => K.friendNote?.known?.(f)?.fun === k).map(nm);
      for (const [k, f] of Object.entries(FUN)) { const lk = likes(k); const b = btn(`${fun === k ? "✅ " : ""}${f[0]} ${P(f[1])}${lk.length ? ` 💡 ${lk.join(", ")}` : ""}`, () => { fun = k; open(); }); b.dataset.fun = k; fr.append(b); }
      parts.push(fr);
      const go = btn(L("🏮 잔치 즐기기", "🏮 Join the party"), () => {
        if (!fun) return K.toast?.(L("할 일을 하나 골라요.", "Pick something to do."));
        const r = join(sel, dish, fun); if (!r) return;
        const p = el("div"); p.append(el("p", "say", P(FUN[fun][2])));
        if (r.dish) p.append(el("p", "sub", L(`${host(r.hood)}: "이걸 직접 만들었어? 동네 사람들 다 나눠 먹자!"`, `${host(r.hood)}: "You made this? Let's share it with everyone!"`)));
        for (const f of r.hits) p.append(el("p", "sub", L(`${nm(f)}: "이거 내가 제일 좋아하는 거야!"`, `${nm(f)}: "This is my favorite!"`)));
        p.id = "party-done"; sel = []; dish = null; fun = null; open(p);
      });
      go.id = "party-go"; go.style.marginTop = "8px"; parts.push(go);
      frame(parts);
    }
    K.hoodParty = { open, join, favFun, FUN, get state() { return S; } };
  });
})();
