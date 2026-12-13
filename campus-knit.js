/* campus-knit.js: 🧶 겨울 손뜨개 목도리. 11월부터 2월까지. 친구(우정 1+) 하나에게 줄 목도리를 직접 뜬다.
   1) 실 사기: 원도심(대흥 은행 선화 동네, 260m) 뜨개방, 10~19시. 친구와 실 색(청자색, 백자색, 갈색, 남색)을 고른다. 9,000원.
      친구가 좋아하는 색은 도자기 공방 유약 색과 같다(취향 노트 "좋아하는 색" 칸을 알면 가게에서 보인다).
   2) 뜨기: 서로 다른 날 저녁 20~24시에 세 번. 무늬(겉뜨기 V, 안뜨기 —)의 다음 코를 맞히면 그날 단이 고르게 나온다.
   3) 선물: 세 번 다 뜨면 건넨다. 우정 +5, 좋아하는 색이면 +3, 고른 단마다 +1. 목도리를 받은 친구는 소식에 자랑한다.
   이벤트 knitBuy {id, color}, knitRow {n, ok}, knitGift {id, ids, color, fav, neat, n}
   API: KRPG.knit = {open(), buy(id, color), row(pick), give(), pattern(n), COLORS, state}  저장 "kaist.knit.v1"  끄기 ?knit=0, 시험 ?knitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]knit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.knit.v1", ANY = /[?&]knitany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa", YARN = 9000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const COLORS = { celadon: ["🟢", ["청자색", "Celadon"]], white: ["⚪", ["백자색", "Porcelain white"]], brown: ["🟤", ["갈색", "Earth brown"]], navy: ["🔵", ["남색", "Navy"]] };
  const ST = { k: ["V", ["겉뜨기", "Knit"]], p: ["—", ["안뜨기", "Purl"]], o: ["○", ["코 늘리기", "Yarn over"]] };
  const UNITS = [["k", "p"], ["k", "k", "p", "p"], ["k", "p", "p"], ["k", "k", "p"], ["k", "k", "k", "p"], ["k", "o", "k", "p"]];
  let S = { cur: null, n: 0, given: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 21, mo = () => K.clock?.calendar?.month ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const season = () => ANY || mo() >= 11 || mo() <= 2;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const shopOpen = () => ANY || (h() >= 10 && h() < 19);
    const nightOpen = () => ANY || h() >= 20;
    const favColor = id => K.pottery?.favGlaze?.(id) || Object.keys(COLORS)[mix("glaze:" + id) % 4];
    const knownColor = id => K.friendNote?.known?.(id)?.glaze;
    // n번째 단 무늬: 보여 줄 코 일곱과 다음 코
    const pattern = n => { const c = S.cur; const u = UNITS[mix((c ? c.id + c.day : "x") + ":kp:" + n) % UNITS.length]; const seq = Array.from({ length: 8 }, (_, i) => u[i % u.length]); return { show: seq.slice(0, 7), next: seq[7] }; };
    function buy(id, color) {
      if (S.cur || !season() || !shopOpen() || !near() || !friends().includes(id) || !COLORS[color]) return null;
      if (K.wallet && K.wallet.balance() < YARN) return null;
      K.wallet?.spend?.(YARN, L("목도리 털실", "Scarf yarn"));
      S.cur = { id, color, day: d(), rows: [], last: -1 }; save();
      K.emit("knitBuy", { id, color });
      return S.cur;
    }
    function row(pick) {
      const c = S.cur; if (!c || c.rows.length >= 3 || !nightOpen() || (!ANY && c.last === d())) return null;
      const ok = pick === pattern(c.rows.length).next;
      c.rows.push(ok ? 1 : 0); c.last = d(); save();
      K.life?.add?.("fun", 6); K.life?.add?.("energy", -5); K.clock?.advance?.(60);
      K.emit("knitRow", { n: c.rows.length, ok });
      return { ok, n: c.rows.length };
    }
    function give() {
      const c = S.cur; if (!c || c.rows.length < 3) return null;
      const fav = c.color === favColor(c.id), neat = c.rows.reduce((a, b) => a + b, 0), b = 5 + (fav ? 3 : 0) + neat;
      S.cur = null; S.n++; S.given[c.id] = (S.given[c.id] || 0) + 1; save();
      K.bonds?.add?.(c.id, b, "knit");
      K.rpg?.addXP?.(40 + neat * 10, L("손뜨개 목도리", "Hand-knit scarf"));
      K.life?.add?.("social", 15);
      if (fav) K.friendNote?.learn?.(c.id, "glaze", c.color);
      K.emit("knitGift", { id: c.id, ids: [c.id], color: c.color, fav, neat, n: S.n });
      return { id: c.id, color: c.color, fav, neat, bond: b };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur;
      if (c && c.rows.length >= 3) return { ic: "🧣", color: "#b5838d", t: L(`${nm(c.id)}에게 목도리 건네기`, `Give the scarf to ${nm(c.id)}`), m: L("다 떴어요. 눌러서 건네기", "It's finished. Tap to hand it over"), go: () => open() };
      if (c) return nightOpen() && (ANY || c.last !== d()) ? { ic: "🧶", color: "#b5838d", t: L(`목도리 뜨기 ${c.rows.length}/3`, `Knit the scarf ${c.rows.length}/3`), m: L("저녁 20시 넘어 한 단씩", "One row each evening after 20:00"), go: () => open(), later: true } : null;
      if (!season() || !shopOpen() || !friends().length || mix(d() + ":knitg") % 4 !== 0) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🧶", color: "#b5838d", t: L("원도심 뜨개방에서 털실 사기", "Buy yarn at the old-town knitting shop"), m: L(`${pname()} 10~19시. 친구에게 목도리를 떠 주자`, `${pname()}, 10:00-19:00. Knit a friend a scarf`), x: q?.x, z: q?.z, place: pname(), later: true };
    });
    let dialog = null, who = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "knit"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🧶 손뜨개 목도리", "🧶 Hand-knit scarf"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => { who = null; dialog.close(); })); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.n) parts.push(el("p", "sub", L(`건넨 목도리 ${S.n}개`, `Scarves given: ${S.n}`)));
      const c = S.cur;
      if (c && c.rows.length >= 3) {
        parts.push(el("p", null, L(`${COLORS[c.color][0]} ${P(COLORS[c.color][1])} 목도리가 다 떠졌다. ${nm(c.id)}에게 건넬까?`, `The ${P(COLORS[c.color][1]).toLowerCase()} scarf is finished. Give it to ${nm(c.id)}?`)));
        const g = btn(L("🎁 건네기", "🎁 Give it"), () => {
          const r = give(); if (!r) return open();
          const p = el("div"); p.id = "knit-done";
          p.append(el("p", "say", r.fav ? L(`${emo(r.id)} ${nm(r.id)}: "이 색, 내가 제일 좋아하는 색이잖아. 어떻게 알았어?" 그 자리에서 바로 둘렀다.`, `${emo(r.id)} ${nm(r.id)}: "This is my favorite color. How did you know?" They put it on right away.`)
            : L(`${emo(r.id)} ${nm(r.id)}: "직접 뜬 거야? 진짜?" 목도리를 한참 만지작거린다.`, `${emo(r.id)} ${nm(r.id)}: "You knit this yourself? Really?" They keep running their fingers over it.`)));
          if (r.neat < 3) p.append(el("p", "sub", L(`삐뚤어진 단이 ${3 - r.neat}줄 있지만, 그게 손뜨개 맛이라고 했다.`, `${3 - r.neat} uneven row(s), but they said that's the charm of hand-knitting.`)));
          open(p);
        }); g.id = "knit-give"; parts.push(g);
        return fin();
      }
      if (c) {
        parts.push(el("p", null, L(`${nm(c.id)}에게 줄 ${COLORS[c.color][0]} ${P(COLORS[c.color][1])} 목도리, ${c.rows.length}/3단`, `A ${P(COLORS[c.color][1]).toLowerCase()} scarf for ${nm(c.id)}, row ${c.rows.length}/3`)));
        if (!nightOpen() || (!ANY && c.last === d())) { parts.push(el("p", "sub", L("뜨개는 저녁 20시 넘어, 하루에 한 단씩.", "Knit after 20:00, one row a day."))); return fin(); }
        const pt = pattern(c.rows.length);
        parts.push(el("p", "say", L("무늬를 보고 다음 코를 떠요: ", "Read the pattern and make the next stitch: ") + pt.show.map(s => ST[s][0]).join(" ") + " ?"));
        parts.push(el("p", "sub", L("V 겉뜨기, — 안뜨기, ○ 코 늘리기", "V knit, — purl, ○ yarn over")));
        const sh = mix(d() + ":kno:" + c.rows.length) % 3, keys = Object.keys(ST);
        for (let j = 0; j < 3; j++) { const k = keys[(j + sh) % 3]; const b = btn(`${ST[k][0]} ${P(ST[k][1])}`, () => {
          const r = row(k); if (!r) return open();
          open(el("p", r.ok ? "say" : "sub", r.ok ? L(`코가 고르게 맞물렸다. ${r.n}/3단.`, `The stitches line up neatly. Row ${r.n}/3.`) : L(`한 코가 빠져서 단이 살짝 울었다. 그래도 계속 간다. ${r.n}/3단.`, `A dropped stitch puckers the row a little. Onward anyway. Row ${r.n}/3.`)));
        }); b.dataset.st = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        return fin();
      }
      if (!season()) { parts.push(el("p", null, L("손뜨개는 11월부터 2월까지, 목도리가 필요한 철에.", "Knitting season is November to February, when people need scarves."))); return fin(); }
      const fs = friends();
      if (!fs.length) { parts.push(el("p", null, L("목도리를 줄 친구가 생기면 열어 보자.", "Come back once you have a friend to knit for."))); return fin(); }
      if (!shopOpen() || !near()) { parts.push(el("p", null, L(`${pname()} 원도심 뜨개방(10~19시)에서 털실을 사요. ${YARN.toLocaleString()}원.`, `Buy yarn at the old-town knitting shop in ${pname()} (10:00-19:00). ${YARN.toLocaleString()} won.`))); return fin(); }
      if (!who) {
        parts.push(el("p", null, L("가게 할머니: \"누구 줄 거유? 그 사람 생각하면서 떠야 예뻐.\"", "Shop owner: \"Who's it for? It comes out nicer if you think of them while you knit.\"")));
        fs.forEach(id => { const b = btn(`${emo(id)} ${nm(id)}${S.given[id] ? " 🧣" : ""}`, () => { who = id; open(); }); b.dataset.who = id; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
        return fin();
      }
      const kc = knownColor(who);
      parts.push(el("p", null, L(`${nm(who)}에게 어울릴 실 색은?`, `Which yarn color suits ${nm(who)}?`)));
      if (kc && COLORS[kc]) parts.push(el("p", "sub", L(`📒 취향 노트: 좋아하는 색 ${COLORS[kc][0]} ${P(COLORS[kc][1])}`, `📒 Taste notes: favorite color ${COLORS[kc][0]} ${P(COLORS[kc][1])}`)));
      for (const k of Object.keys(COLORS)) { const b = btn(`${COLORS[k][0]} ${P(COLORS[k][1])}`, () => {
        const r = buy(who, k); who = null; if (!r) return open();
        open(el("p", "say", L("털실 두 타래와 대바늘 한 쌍을 받았다. 오늘 밤부터 시작이다.", "Two skeins of yarn and a pair of needles. Starting tonight.")));
      }); b.dataset.color = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      fin();
    }
    K.knit = { open, buy, row, give, pattern, favColor, COLORS, get state() { return S; } };
  });
})();
