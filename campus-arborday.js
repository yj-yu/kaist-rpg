/* campus-arborday.js: 🌱 식목일 나무 심기와 내 나무. 게임 달력이 4월 5일이면 노천극장 카드(9~17시)에 단추가 생긴다.
   - 묘목 셋 가운데 하나(벚나무, 이팝나무, 소나무)를 친구 셋까지와 함께 심는다(+3). 이름표에 같이 심은 사람 이름이 들어간다.
   - 심은 뒤로는 노천극장 카드에서 열흘에 한 번 물을 줄 수 있다. 네 번 주면 나무가 자리를 잡고(묘목, 새잎, 가지, 자리 잡음) 이벤트가 난다.
     벚나무와 이팝나무는 자리 잡은 뒤 처음 맞는 4~5월에 꽃이 핀다는 소식이 온다.
   이벤트 arborPlant {kind, ids}, arborWater {n, grown}, arborBloom {kind}
   API: KRPG.arborDay = {open(), plant(kind, ids), water(), KINDS, state}  저장 "kaist.arborday.v1"  끄기 ?arborday=0, 시험 ?arborany=1(날짜, 시각, 물 주기 간격 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]arborday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.arborday.v1", ANY = /[?&]arborany=1\b/.test(location.search), SPOT = "노천극장", GAP = 10, NEED = 4;
  const KINDS = { cherry: ["🌸", ["벚나무", "Cherry tree"], true], ipap: ["🤍", ["이팝나무", "Fringe tree"], true], pine: ["🌲", ["소나무", "Pine"], false] };
  const STAGE = [["묘목", "Sapling"], ["새잎", "New leaves"], ["가지", "Branching out"], ["자리 잡음", "Rooted"]];
  let S = { kind: null, ids: [], at: -1, n: 0, last: -99, grown: 0, bloomed: 0, year: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 10;
    const cal = () => K.clock?.calendar || { year: 2027, month: 4, date: 5 };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const plantDay = () => ANY || (cal().month === 4 && cal().date === 5 && h() >= 9 && h() < 17);
    const canPlant = () => plantDay() && !S.kind;
    const canWater = () => !!S.kind && !S.grown && (ANY || d() - S.last >= GAP);
    const stage = () => Math.min(NEED, S.n);
    function plant(kind, ids) {
      if (!canPlant() || !KINDS[kind]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      for (const id of ids) K.bonds?.add?.(id, 3, "arborDay");
      S.kind = kind; S.ids = ids; S.at = d(); S.last = d(); S.year = cal().year; save();
      K.life?.add?.("fun", 15); if (ids.length) K.life?.add?.("social", 15);
      K.rpg?.addXP?.(40 + ids.length * 5, L("식목일 나무 심기", "Arbor Day planting"));
      K.emit("arborPlant", { kind, ids });
      return { kind, ids };
    }
    function water() {
      if (!canWater()) return null;
      S.n++; S.last = d();
      const grown = S.n >= NEED; if (grown) S.grown = 1;
      save();
      K.rpg?.addXP?.(grown ? 60 : 10, L("내 나무 물 주기", "Watering my tree"));
      K.emit("arborWater", { n: S.n, grown });
      return { n: S.n, grown };
    }
    // 자리 잡은 꽃나무는 그 뒤 처음 맞는 4~5월에 꽃 소식
    let acc = 0;
    K.onFrame?.(() => { const t = performance.now(); if (t - acc < 6000) return; acc = t; if (!S.grown || S.bloomed || !KINDS[S.kind]?.[2]) return; const m = cal().month; if ((m === 4 || m === 5) && (ANY || cal().year > S.year)) { S.bloomed = 1; save(); K.toast?.(L(`${KINDS[S.kind][0]} 노천극장 옆 내 ${KINDS[S.kind][1][0]}에 첫 꽃이 피었다!`, `${KINDS[S.kind][0]} Your ${KINDS[S.kind][1][1].toLowerCase()} by the amphitheater has its first blossoms!`), true); K.rpg?.addXP?.(50, L("첫 꽃", "First blossoms")); K.emit("arborBloom", { kind: S.kind }); } });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (canPlant()) return { ic: "🌱", color: "#6a994e", t: L("식목일 나무 심기", "Arbor Day planting"), m: L(`${SPOT}, 9~17시`, "Amphitheater, 9:00-17:00"), go: () => open() };
      if (S.kind && !S.grown && canWater()) return { ic: KINDS[S.kind][0], color: "#6a994e", t: L("내 나무에 물 주기", "Water my tree"), m: L(`${SPOT} 옆, ${S.n}/${NEED}`, `By the amphitheater, ${S.n}/${NEED}`), go: () => open() };
      return null;
    });
    // 화면
    let dialog = null, sel = [], kind = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "arborday"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌱 식목일과 내 나무", "🌱 Arbor Day and my tree"))];
      if (last) parts.push(last);
      if (S.kind) {
        const k = KINDS[S.kind];
        parts.push(el("p", null, L(`${k[0]} 내 ${k[1][0]}: ${STAGE[Math.max(0, stage() - 1)][0]} (${S.n}/${NEED})`, `${k[0]} My ${k[1][1].toLowerCase()}: ${STAGE[Math.max(0, stage() - 1)][1]} (${S.n}/${NEED})`)));
        parts.push(el("p", "sub", L(`이름표: 내 이름${S.ids.length ? ", " + S.ids.map(nm).join(", ") : ""}`, `Name tag: me${S.ids.length ? ", " + S.ids.map(nm).join(", ") : ""}`)));
        if (S.grown) parts.push(el("p", null, S.bloomed ? L("해마다 봄이면 꽃이 핀다. 지나가던 사람들이 사진을 찍는다.", "It blossoms every spring. Passersby stop for photos.") : L("뿌리를 단단히 내렸다. 이제 혼자서도 잘 큰다.", "Its roots are firm now. It will grow on its own.")));
        else if (canWater()) { const b = btn(L("💧 물 주기", "💧 Water it"), () => { const r = water(); if (r) open(el("p", "say", r.grown ? L("잎이 반짝인다. 나무가 자리를 잡았다!", "The leaves shine. Your tree has taken root!") : L("흙이 촉촉해졌다. 새잎이 조금 더 자란 것 같다.", "The soil is damp. The new leaves look a little bigger."))); }); b.id = "arbor-water"; parts.push(b); }
        else parts.push(el("p", "sub", L(`다음 물 주기는 ${Math.max(0, GAP - (d() - S.last))}일 뒤.`, `Next watering in ${Math.max(0, GAP - (d() - S.last))} day(s).`)));
        return frame(parts);
      }
      if (!plantDay()) { parts.push(el("p", null, L(`4월 5일 식목일, ${SPOT} 옆에서 9~17시에 묘목을 나눠 줘요.`, "On April 5, Arbor Day, saplings are handed out by the amphitheater, 9:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("노천극장 옆 비탈에 삽과 묘목이 줄지어 있다. 학생회에서 '내 나무 한 그루' 행사를 한다.", "Shovels and saplings line the slope beside the amphitheater. The student council is running a 'Plant your own tree' event.")));
      const kr = el("div"); kr.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const [k, v] of Object.entries(KINDS)) { const b = btn(`${kind === k ? "✅ " : ""}${v[0]} ${P(v[1])}`, () => { kind = k; open(); }); b.dataset.kind = k; kr.append(b); }
      parts.push(kr);
      const fs = friends();
      if (fs.length) {
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of fs.slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(el("p", "sub", L("같이 심을 친구(셋까지)", "Plant with friends (up to three)")), fb);
      }
      const go = btn(L("🌱 심기", "🌱 Plant it"), () => { if (!kind) return K.toast?.(L("묘목을 골라요.", "Pick a sapling.")); const r = plant(kind, sel); if (!r) return; sel = []; kind = null; const p = el("p", "say", L("흙을 꾹꾹 눌러 덮고 이름표를 걸었다. 열흘에 한 번 물을 주러 오자.", "You press the soil down and hang a name tag. Come water it every ten days.")); p.id = "arbor-done"; open(p); });
      go.id = "arbor-go"; go.style.marginTop = "8px"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.n !== SPOT || !(canPlant() || (S.kind && !S.grown))) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#arbor-card")?.remove();
      const box = el("div", "fact"); box.id = "arbor-card";
      const b = btn(canPlant() ? L("🌱 식목일 나무 심기", "🌱 Arbor Day planting") : L("💧 내 나무 보러 가기", "💧 Visit my tree"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); row.before(box);
    });
    K.arborDay = { open, plant, water, KINDS, get state() { return S; } };
  });
})();
