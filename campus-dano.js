/* campus-dano.js: 🪭 단옷날. 음력 5월 5일(2026년 6월 19일, 2027년 6월 9일, 2028년 5월 28일, 2029년 6월 16일, 2030년 6월 5일), 목표판에서.
   - 아침 6~11시: 창포물에 머리 감기(기숙사 공용 샤워실, 하루 기운 조금).
   - 언제든: 여름을 잘 나라고 친구 하나에게 단오 부채를 준다. 대나무, 꽃 그림, 붓글씨 가운데 친구 취향(친구마다 정해짐)이면 +4, 아니면 +2.
   - 14~18시: 노천극장 모래판에서 친구와 씨름 세 판. 밀기는 당기기를, 당기기는 버티기를, 버티기는 밀기를 이긴다.
     친구는 버릇 수를 첫째, 셋째 판에 쓰고, 판마다 몸짓으로 티가 난다. 두 판 이기면 장사(+3), 져도 +2.
   이벤트 dano {part: "hair"|"fan"|"ssireum", id, fan, liked, wins}
   API: KRPG.dano = {open(), hair(), fan(id, k), ssireum(id, moves), habit(id), today(), state}  저장 "kaist.dano.v1"  끄기 ?dano=0, 시험 ?danoany=1(날짜, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dano=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.dano.v1", ANY = /[?&]danoany=1\b/.test(location.search);
  const DATES = { 2026: [6, 19], 2027: [6, 9], 2028: [5, 28], 2029: [6, 16], 2030: [6, 5] };
  const FANS = { bamboo: ["🎋", ["대나무 살 부채", "Bamboo-rib fan"]], flower: ["🌸", ["꽃 그림 부채", "Flower-painted fan"]], brush: ["🖌️", ["붓글씨 부채", "Calligraphy fan"]] };
  const FK = Object.keys(FANS);
  // 씨름 수: 0 밀기, 1 당기기, 2 버티기. a가 b를 이기면 BEAT[a] === b
  const MOVES = [["밀기", "Push"], ["당기기", "Pull"], ["버티기", "Brace"]], BEAT = [1, 2, 0];
  const TELL = [
    ["친구가 발을 앞으로 깊게 내딛는다.", "Your friend plants a foot far forward."],
    ["친구가 샅바를 쥔 손에 힘을 준다.", "Your friend tightens their grip on your belt."],
    ["친구가 허리를 낮추고 꿈쩍도 안 한다.", "Your friend sinks low and doesn't budge."]
  ];
  let S = { years: {}, n: 0, champ: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, years: o.years || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 6, date: 1 };
    const h = () => K.clock?.hour ?? 12;
    const Y = () => (S.years[cal().year] = S.years[cal().year] || {});
    const today = () => { if (ANY) return true; const c = cal(), w = DATES[c.year]; return !!w && c.month === w[0] && c.date === w[1]; };
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const taste = id => FK[mix("danofan:" + id) % 3];
    const habit = id => mix("ssireum:" + id) % 3;
    // 친구가 판마다 쓰는 수: 첫째, 셋째 판은 버릇, 둘째 판은 버릇을 이기는 수
    const plan = id => { const b = habit(id); return [b, (b + 2) % 3, b]; };
    function hair() {
      const y = Y(); if (!today() || y.hair || !(ANY || (h() >= 6 && h() < 11))) return null;
      y.hair = 1; save(); K.life?.add?.("energy", 10); K.rpg?.addXP?.(15, L("창포물 머리 감기", "Iris-water hair wash"));
      K.emit("dano", { part: "hair" }); return { ok: true };
    }
    function fan(id, k) {
      const y = Y(); if (!today() || y.fan || !FANS[k] || !friends().includes(id)) return null;
      const liked = taste(id) === k; y.fan = { id, k, liked }; save();
      K.bonds?.add?.(id, liked ? 4 : 2, "dano");
      K.emit("dano", { part: "fan", id, fan: k, liked }); return { liked };
    }
    function ssireum(id, moves) {
      const y = Y(); if (!today() || y.ssireum || !friends().includes(id) || !(ANY || (h() >= 14 && h() < 18)) || !Array.isArray(moves) || moves.length !== 3) return null;
      const op = plan(id); let wins = 0; const res = moves.map((m, i) => { const w = BEAT[m] === op[i]; if (w) wins++; return { m, op: op[i], w, tie: m === op[i] }; });
      const champ = wins >= 2; y.ssireum = { id, wins }; S.n++; if (champ) S.champ++; save();
      K.bonds?.add?.(id, champ ? 3 : 2, "dano");
      K.emit("dano", { part: "ssireum", id, wins }); return { wins, champ, res };
    }

    let dialog = null, pick = null, rounds = [];
    function open(msg) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dano"; document.body.append(dialog); }
      const y = Y(), parts = [el("h2", null, L("🪭 단옷날", "🪭 Dano Day"))];
      if (msg) for (const m of [].concat(msg)) parts.push(el("p", "say", m));
      if (!today()) parts.push(el("p", null, L("음력 5월 5일 단옷날에 열려요.", "Opens on Dano, the 5th day of the 5th lunar month.")));
      else {
        if (!y.hair) { const b = btn(L("🌿 창포물에 머리 감기 (아침 6~11시)", "🌿 Wash hair in iris water (6:00-11:00)"), () => { const r = hair(); open(r ? L("창포 향이 은은하다. 올여름 머리카락이 윤기 나겠다.", "A faint iris scent. Your hair should shine all summer.") : L("아침에만 할 수 있어요.", "Mornings only.")); }); b.dataset.hair = "1"; parts.push(b); }
        const fs = friends();
        if (!y.fan && fs.length) {
          parts.push(el("p", null, L("여름 잘 나라고 부채를 선물하는 날. 누구에게, 어떤 부채를?", "Fans are gifts for a good summer. Who gets one, and which?")));
          const row = el("div", "row"); for (const id of fs.slice(0, 6)) { const b = btn((pick === id ? "✔ " : "") + nm(id), () => { pick = id; open(); }); b.dataset.fid = id; row.append(b); } parts.push(row);
          if (pick) { const r2 = el("div", "row"); for (const k of FK) { const b = btn(`${FANS[k][0]} ${P(FANS[k][1])}`, () => { const r = fan(pick, k); open(r?.liked ? L(`${nm(pick)}: "딱 내 스타일이다! 올여름 이걸로 버틴다."`, `${nm(pick)}: "So my style! This is getting me through summer."`) : L(`${nm(pick)}: "고마워. 잘 쓸게."`, `${nm(pick)}: "Thanks. I'll use it."`)); }); b.dataset.fan = k; r2.append(b); } parts.push(r2); }
        } else if (y.fan) parts.push(el("p", null, L(`부채는 ${nm(y.fan.id)}에게 줬어요.`, `You gave your fan to ${nm(y.fan.id)}.`)));
        if (!y.ssireum && fs.length) {
          if (!(ANY || (h() >= 14 && h() < 18))) parts.push(el("p", null, L("씨름판은 14~18시 노천극장에 열려요.", "The ssireum ring opens 14:00-18:00 at the amphitheater.")));
          else if (!rounds.id) {
            parts.push(el("p", null, L("노천극장 모래판. 누구랑 씨름할까?", "The amphitheater sand ring. Who will you wrestle?")));
            const row = el("div", "row"); for (const id of fs.slice(0, 6)) { const b = btn(nm(id), () => { rounds = []; rounds.id = id; open(); }); b.dataset.sid = id; row.append(b); } parts.push(row);
          } else {
            const id = rounds.id, i = rounds.length, op = plan(id);
            parts.push(el("p", null, L(`${jo(nm(id), "과", "와")} 샅바를 잡았다. ${i + 1}판째.`, `You grip belts with ${nm(id)}. Round ${i + 1}.`)));
            parts.push(el("p", "say", P(TELL[op[i]])));
            const row = el("div", "row"); for (const m of [0, 1, 2]) { const b = btn(P(MOVES[m]), () => { rounds.push(m); if (rounds.length < 3) return open(BEAT[m] === op[i] ? L("모래판에 친구가 눕는다!", "Your friend hits the sand!") : m === op[i] ? L("둘 다 버티다 같이 주저앉았다. 비긴 판.", "You both strain and sit down together. A draw.") : L("이번 판은 내줬다.", "You lose this round.")); const r = ssireum(id, rounds.slice()); rounds = []; open([r.champ ? L(`🏆 세 판 가운데 ${r.wins}판 이겨 단오 장사! 친구가 모래를 털며 웃는다.`, `🏆 Won ${r.wins} of 3. Dano champion! Your friend laughs, dusting off sand.`) : L(`세 판 가운데 ${r.wins}판 이겼다. 다음 단오엔 꼭.`, `Won ${r.wins} of 3. Next Dano for sure.`)]); }); b.dataset.move = m; row.append(b); } parts.push(row);
          }
        }
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    (K.goalHooks = K.goalHooks || []).push(() => { if (!today() || ANY) return null; const y = Y(); if (y.fan && y.ssireum) return null; return { ic: "🪭", color: "#7cbf8e", t: L("단옷날", "Dano Day"), m: L("부채 선물, 오후엔 노천극장 씨름", "Fan gifts, ssireum at the amphitheater in the afternoon"), go: () => open() }; });
    K.dano = { open, hair, fan, ssireum, habit, plan, taste, today, DATES, get state() { return S; } };
  });
})();
