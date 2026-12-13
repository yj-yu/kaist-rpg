/* campus-summernight.js: 🍉 열대야. 게임 달력 7월 15일~8월 20일, 21~24시 기숙사 카드에 "잠이 안 온다" 단추. 하루 한 번.
   - 셋 가운데 하나: 기숙사 옥상 수박 씨 멀리 뱉기(친구 둘과), 갑천 둔치 바람 쐬기(친구 하나와, 돗자리에 누워 이야기), 편의점 앞 빙수 나눠 먹기(6000원).
   - 수박 씨 뱉기: 오늘 바람(-2~+2칸)을 보고 힘(1~5)을 고른다. 거리 = 힘×2 + 바람(너무 세면 씨가 옆으로 샘). 세 번 던져 가장 먼 것.
     친구 둘의 기록을 넘기면 "씨 뱉기 왕". 친구는 우정 +1(why "summer").
   - 철이 아닐 땐 단추가 없다. 시험 ?summernightany=1
   이벤트 summerNight {kind, best, win, ids}
   API: KRPG.summerNight = {open(), start(kind), spit(power), wind(), state}  저장 "kaist.summernight.v1"  끄기 ?summernight=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]summernight=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.summernight.v1", ANY = /[?&]summernightany=1\b/.test(location.search), ICE = 6000;
  let S = { day: -1, n: 0, best: 0, king: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  S.cur = null;
  const save = () => { try { const c = S.cur; S.cur = null; localStorage.setItem(KEY, JSON.stringify(S)); S.cur = c; } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const season = () => { const c = K.clock?.calendar; if (!c) return false; return (c.month === 7 && c.date >= 15) || (c.month === 8 && c.date <= 20); };
    const openNow = () => ANY || (season() && h() >= 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pickFriends = n => friends().sort((a, b) => mix(d() + ":" + a) - mix(d() + ":" + b)).slice(0, n);
    const wind = () => (mix(d() + ":wind") % 5) - 2;
    function start(kind) {
      if (S.day === d() || S.cur || !openNow() || !["seed", "river", "ice"].includes(kind)) return null;
      const ids = pickFriends(kind === "seed" ? 2 : 1);
      if (kind === "ice" && K.wallet && !K.wallet.spend(ICE, L("빙수", "Bingsu"))) return { broke: true };
      S.day = d(); S.n++;
      if (kind === "seed") { S.cur = { kind, ids, throws: [], rivals: ids.map((id, i) => 6 + (mix(id + ":" + d()) % 4) + i) }; save(); return S.cur; }
      ids.forEach(id => K.bonds?.add?.(id, 1, "summer"));
      K.life?.add?.("energy", 10); K.life?.add?.("social", ids.length ? 12 : 4); K.life?.add?.("fun", 8);
      K.clock?.advance?.(60);
      K.rpg?.addXP?.(20, L("열대야", "Tropical night"));
      save();
      K.emit("summerNight", { kind, best: 0, win: false, ids });
      return { kind, ids };
    }
    function spit(power) {
      const c = S.cur; if (!c || c.kind !== "seed" || c.throws.length >= 3 || !(power >= 1 && power <= 5)) return null;
      const w = wind(), wobble = mix(`${d()}:${c.throws.length}:${power}`) % 2;
      // 힘 5에 맞바람이면 씨가 옆으로 새 버린다
      const miss = power === 5 && (w < 0 || wobble === 1);
      const dist = miss ? 2 : Math.max(1, power * 2 + w + wobble);
      c.throws.push(dist); save();
      const out = { dist, miss, left: 3 - c.throws.length };
      if (c.throws.length >= 3) out.end = finish();
      return out;
    }
    function finish() {
      const c = S.cur; S.cur = null;
      const best = Math.max(...c.throws), win = best > Math.max(...c.rivals, 0);
      S.best = Math.max(S.best, best); if (win) S.king++; save();
      c.ids.forEach(id => K.bonds?.add?.(id, 1, "summer"));
      K.life?.add?.("fun", 15); K.life?.add?.("social", 10); K.life?.add?.("hunger", 20);
      K.clock?.advance?.(40);
      K.rpg?.addXP?.(20 + (win ? 20 : 0), L("수박 씨 뱉기", "Watermelon seed spitting"));
      K.emit("summerNight", { kind: "seed", best, win, ids: c.ids });
      return { best, win, rivals: c.rivals };
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !openNow() || S.day === d()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#summernight-card")?.remove();
      const box = el("div", "fact"); box.id = "summernight-card";
      const b = el("button", null, L("🍉 열대야, 잠이 안 온다", "🍉 Too hot to sleep")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });

    let dialog = null, power = 3;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "summernight"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🍉 열대야", "🍉 Tropical night")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    const windText = w => (w === 0 ? L("바람 없음", "No wind") : w > 0 ? L(`뒷바람 ${w}칸`, `Tailwind ${w}`) : L(`맞바람 ${-w}칸`, `Headwind ${-w}`));
    function open(msg) {
      const c = S.cur, parts = [];
      if (msg) { const m = el("p", "say", msg); m.id = "summernight-say"; parts.push(m); }
      if (c && c.kind === "seed") {
        parts.push(el("p", null, L(`옥상 난간 앞, 수박 반 통. ${c.ids.map(nm).join(", ")}의 기록: ${c.rivals.join(", ")}칸. 오늘 ${windText(wind())}.`, `On the roof with half a watermelon. Records to beat (${c.ids.map(nm).join(", ")}): ${c.rivals.join(", ")}. Today: ${windText(wind())}.`)));
        parts.push(el("p", "sub", L(`던진 기록: ${c.throws.join(", ") || "-"} (${c.throws.length}/3)`, `Your throws: ${c.throws.join(", ") || "-"} (${c.throws.length}/3)`)));
        const pr = el("div"); [1, 2, 3, 4, 5].forEach(p => { const b = btn((power === p ? "● " : "") + L(`힘 ${p}`, `Power ${p}`), () => { power = p; open(); }); b.dataset.power = p; pr.append(b); }); parts.push(pr);
        const go = btn(L("💦 퉤!", "💦 Ptooey!"), () => { const r = spit(power); if (!r) return open(); let t = r.miss ? L("너무 세게 뱉었다. 씨가 옆으로 휙.", "Too hard. The seed veers sideways.") : L(`${r.dist}칸 날아갔다.`, `Flew ${r.dist}.`); if (r.end) t += " " + (r.end.win ? L(`최고 ${r.end.best}칸! 오늘 밤 씨 뱉기 왕은 나.`, `Best ${r.end.best}! Tonight's seed-spitting champion: me.`) : L(`최고 ${r.end.best}칸. 친구들이 수박 껍질로 왕관을 씌워 줬다. 꼴찌용이다.`, `Best ${r.end.best}. Your friends crown you with a rind. The loser's crown.`)); open(t); });
        go.id = "summernight-spit"; parts.push(go);
      } else if (!openNow()) parts.push(el("p", null, L("열대야는 7월 중순부터 8월 20일까지, 밤 9시 넘어서.", "Tropical nights run mid-July to Aug 20, after 21:00.")));
      else if (S.day === d()) parts.push(el("p", null, L("오늘 밤은 바람 좀 쐤다. 이제 잘 수 있을 것 같다.", "You got some air tonight. Maybe you can sleep now.")));
      else {
        parts.push(el("p", null, L("선풍기가 뜨거운 바람만 돌린다. 뭐라도 하자.", "The fan just spins hot air. Let's do something.")));
        [["seed", L("🍉 옥상에서 수박 씨 멀리 뱉기 (친구 둘)", "🍉 Rooftop watermelon seed spitting (two friends)")], ["river", L("🌙 갑천 둔치에 돗자리 깔고 바람 쐬기", "🌙 Lie on a mat by the Gapcheon for the breeze")], ["ice", L(`🍧 편의점 앞 빙수 나눠 먹기 (${ICE}원)`, `🍧 Share bingsu outside the convenience store (₩${ICE})`)]].forEach(([k, t]) => {
          const b = btn(t, () => { const r = start(k); if (!r) return open(); if (r.broke) return open(L("지갑이 모자라다.", "Not enough money.")); if (k === "seed") return open(); const who = r.ids.length ? nm(r.ids[0]) : null; open(k === "river" ? (who ? L(`${who}, 돗자리에 나란히 누워 별 하나 세다 말고 졸업하면 뭐 할지 이야기했다.`, `Lying beside ${who} on the mat, you stop counting stars to talk about life after graduation.`) : L("혼자 둑에 누웠다. 강바람이 생각보다 시원하다.", "Lying alone on the bank. The river breeze is cooler than expected.")) : (who ? L(`${who}, 숟가락 두 개로 빙수 한 그릇. 팥 위치로 잠깐 신경전.`, `One bowl of bingsu, two spoons with ${who}. A brief standoff over the red beans.`) : L("빙수를 혼자 다 먹었다. 머리가 띵하다.", "You finished the bingsu alone. Brain freeze."))); });
          b.dataset.kind = k; parts.push(b);
        });
      }
      parts.push(el("p", "sub", L(`열대야 ${S.n}번, 씨 뱉기 최고 ${S.best}칸, 왕 ${S.king}번`, `${S.n} tropical nights, best spit ${S.best}, champion ${S.king}x`)));
      frame(parts);
    }
    K.summerNight = { open, start, spit, wind, get state() { return S; } };
  });
})();
