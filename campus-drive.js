/* campus-drive.js: 🚙 면허 딴 뒤 주말 나눔카 드라이브. 운전은 내가, 길 안내는 친구가.
   - 운전면허(campus-license.js road)가 있고 토, 일 9~17시면 한 주에 한 번. 나눔카 4시간 24,000원(예시값), 친구가 반을 보탠다.
   - 갈 곳 셋: 대청호 전망대, 계룡산 동학사 입구, 신탄진 금강 둑길. 갈림길 다섯마다 표지판과 친구 말이 나온다. 왼쪽, 직진, 오른쪽 가운데 고른다.
     친구 길 안내 버릇(아이디로 정해짐): 또박또박(늘 맞음), 자신만만(가끔 반대로 말함), 지도 돌리는 중(아무 말 못 할 때가 있음). 표지판은 늘 맞다.
     잘못 들면 15분 돌아간다. 가는 길에 운전 상황 하나(면허 도로 주행 상황 재사용): 위험한 선택이면 친구가 비명, 우정 덜 오름.
   - 도착하면 경치 한 줄. 우정 +4(헤맨 만큼 웃음은 덤), why "drive".
   이벤트 drive {id, dest, wrong, safe}
   API: KRPG.drive = {open(), start(id, dest), turn(dir), safety(i), cur(), style(id), DESTS, state}  저장 "kaist.drive.v1"  끄기 ?drive=0, 시험 ?driveany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]drive=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.drive.v1", ANY = /[?&]driveany=1\b/.test(location.search), FEE = 24000;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const DIRS = { L: ["⬅️ 왼쪽", "⬅️ Left"], S: ["⬆️ 직진", "⬆️ Straight"], R: ["➡️ 오른쪽", "➡️ Right"] };
  const ARROW = { L: "←", S: "↑", R: "→" };
  const DESTS = {
    lake: [["대청호 전망대", "Daecheong Lake overlook"], ["물이 하늘 색을 그대로 따라 한다. 둘 다 한참 말이 없었다.", "The water copies the sky exactly. Neither of you said anything for a while."], ["대청호", "Daecheong Lake"]],
    gyeryong: [["계룡산 동학사 입구", "Donghaksa gate, Gyeryongsan"], ["계곡물 소리 옆에서 파전 하나 나눠 먹었다. 운전한 사람은 사이다.", "Shared a scallion pancake by the stream. The driver had cider."], ["동학사", "Donghaksa"]],
    geumgang: [["신탄진 금강 둑길", "Geum River levee, Sintanjin"], ["둑에 차 세우고 강바람 맞으며 편의점 컵라면. 이게 드라이브지.", "Parked on the levee, cup noodles in the river wind. This is what driving is for."], ["신탄진", "Sintanjin"]]
  };
  const DECOY = [["세종", "Sejong"], ["공주", "Gongju"], ["회덕", "Hoedeok"], ["옥천", "Okcheon"], ["유성 시내", "Yuseong center"], ["대전역", "Daejeon Station"]];
  const STYLE = [["또박또박", "Clear"], ["자신만만", "Confident"], ["지도 돌리는 중", "Map-spinner"]];
  let S = { week: -1, n: 0, last: null, run: null, went: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, went: o.went || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const licensed = () => K.license?.state?.road != null;
    const isTime = () => ANY || ((wd() === 0 || wd() === 6) && h() >= 9 && h() < 17);
    const week = () => Math.floor(d() / 7);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const style = id => mix("navi:" + id) % 3;
    function start(id, dest) {
      if (S.run || !licensed() || !isTime() || S.week === week() || !DESTS[dest] || !friends().includes(id)) return null;
      if (K.wallet && !K.wallet.spend(FEE / 2, L("나눔카", "Car share"))) return { broke: true };
      const seed = "drv:" + d() + ":" + id + ":" + dest, js = [];
      for (let i = 0; i < 5; i++) {
        const ks = ["L", "S", "R"], ok = ks[mix(seed + i) % 3], other = ks.filter(k => k !== ok)[mix(seed + "o" + i) % 2];
        const st = style(id), r = mix(seed + "s" + i) % 100;
        const say = st === 0 ? ok : st === 1 ? (r < 35 ? other : ok) : (r < 40 ? null : ok);
        js.push({ ok, other, decoy: mix(seed + "d" + i) % DECOY.length, say });
      }
      const safeAt = 1 + mix(seed + "safe") % 4, road = mix(seed + "road") % (K.license?.ROADS?.length || 1);
      S.week = week(); S.run = { id, dest, js, i: 0, wrong: 0, safeAt, road, safe: null, mins: 0, lost: false }; save();
      return S.run;
    }
    const cur = () => S.run;
    function turn(dir) {
      const r = S.run; if (!r || !DIRS[dir] || (r.i === r.safeAt && r.safe === null)) return null;
      const j = r.js[r.i], ok = dir === j.ok;
      if (!ok) { r.wrong++; r.mins += 15; r.lost = true; } else r.lost = false;
      r.i++; r.mins += 12; save();
      if (r.i >= r.js.length) return end();
      return { ok };
    }
    function safety(i) {
      const r = S.run, R = K.license?.ROADS; if (!r || r.i !== r.safeAt || r.safe !== null || !R) return null;
      const o = R[r.road]?.[1]?.[i]; if (!o) return null;
      r.safe = o[1] === 0 ? 2 : o[1] === null ? 0 : 1; save();
      return { safe: r.safe };
    }
    function end() {
      const r = S.run; S.run = null; S.n++; S.went[r.dest] = (S.went[r.dest] || 0) + 1;
      const gain = r.safe === 0 ? 1 : 4;
      S.last = { day: d(), id: r.id, dest: r.dest, wrong: r.wrong, safe: r.safe }; save();
      K.clock?.advance?.(r.mins + 60);
      K.bonds?.add?.(r.id, gain, "drive");
      K.rpg?.addXP?.(30 - r.wrong * 4, L("드라이브", "Drive"));
      K.life?.add?.("fun", 20); K.life?.add?.("social", 15);
      K.emit("drive", { id: r.id, dest: r.dest, wrong: r.wrong, safe: r.safe });
      return { done: true, ...S.last };
    }

    let dialog = null, note = null, pickF = null, pickD = "lake";
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "drive"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚙 주말 드라이브", "🚙 Weekend drive")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function friendSays(r, j) {
      const n = nm(r.id);
      if (j.say == null) return `${n}: ` + L("\"잠깐만, 지도가 자꾸 돌아가... 어디였지?\"", "\"Hold on, the map keeps spinning... where was it?\"");
      return `${n}: ` + P({ L: ["\"여기서 왼쪽! 확실해.\"", "\"Left here! I'm sure.\""], S: ["\"쭉 직진이야.\"", "\"Straight on.\""], R: ["\"다음에서 오른쪽!\"", "\"Right at the next one!\""] }[j.say]);
    }
    function summary(x) {
      const D = DESTS[x.dest], n = nm(x.id);
      const way = x.wrong === 0 ? L("한 번도 안 헤맸다.", "Didn't miss a single turn.") : x.wrong <= 2 ? L(`${x.wrong}번 잘못 들어 돌아갔다.`, `Missed ${x.wrong} turn${x.wrong > 1 ? "s" : ""} and looped back.`) : L(`${x.wrong}번이나 헤맸다. 둘 다 배가 아플 만큼 웃었다.`, `Got lost ${x.wrong} times. You both laughed till it hurt.`);
      const sf = x.safe === 0 ? L(` 가는 길에 ${jo(n, "이", "가")} 비명을 질렀다. 다음엔 더 조심하자.`, ` ${n} screamed once on the way. Be more careful next time.`) : x.safe === 2 ? L(" 운전이 생각보다 듬직하다는 말을 들었다.", " You were told your driving is steadier than expected.") : "";
      return `${P(D[0])}. ${P(D[1])} ${way}${sf}`;
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const r = S.run;
      if (r) {
        const n = nm(r.id), D = DESTS[r.dest];
        parts.push(el("p", "sub", L(`${P(D[0])} 가는 길, 갈림길 ${r.i + 1}/5, 조수석에 ${n} (${P(STYLE[style(r.id)])} 길 안내)`, `To ${P(D[0])}, junction ${r.i + 1}/5, ${n} navigating (${P(STYLE[style(r.id)])})`)));
        if (r.lost) parts.push(el("p", "say", L("앗, 아니었다. 유턴할 곳 찾는 데 15분.", "Oops, wrong way. Fifteen minutes to find a U-turn.")));
        if (r.i === r.safeAt && r.safe === null && K.license?.ROADS) {
          const sc = K.license.ROADS[r.road];
          parts.push(el("p", null, P(sc[0])));
          for (const i of [0, 1, 2].map(i => [mix("ds" + r.road + i + d()), i]).sort((a, b) => a[0] - b[0]).map(x => x[1])) { const b = btn(P(sc[1][i][0]), () => { const x = safety(i); note = x?.safe === 0 ? L(`${n}: "야!!! 심장 떨어지는 줄!"`, `${n}: "Hey!!! My heart nearly stopped!"`) : x?.safe === 1 ? L(`${n}: "음... 괜찮았어, 아마."`, `${n}: "Um... that was fine, probably."`) : L(`${n}: "오, 운전 잘하네?"`, `${n}: "Oh, you drive well?"`); open(); }); b.dataset.safe = i; b.style.cssText += ";display:block;margin:4px 0;white-space:normal"; parts.push(b); }
          return frame(parts);
        }
        const j = r.js[r.i], dests = [[j.ok, P(D[2])], [j.other, P(DECOY[j.decoy])]];
        parts.push(el("p", null, L("표지판: ", "Sign: ") + dests.map(([k, t]) => `${ARROW[k]} ${t}`).join("   ")));
        parts.push(el("p", "say", friendSays(r, j)));
        for (const k of ["L", "S", "R"]) { const b = btn(P(DIRS[k]), () => { const x = turn(k); if (x?.done) note = summary(x); open(); }); b.dataset.dir = k; b.style.cssText += ";display:inline-block;margin:3px"; parts.push(b); }
        return frame(parts);
      }
      if (!licensed()) { parts.push(el("p", null, L("운전면허가 있어야 해요. 송촌 운전면허 학원부터.", "You need a driver's license first. Start at the Songchon driving school."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("나눔카 드라이브는 토, 일 9~17시에 출발해요.", "Car-share drives leave Sat-Sun 9:00-17:00."))); return frame(parts); }
      if (S.week === week()) { parts.push(el("p", null, L("이번 주엔 벌써 다녀왔어요. 기름값도 생각해야죠.", "Already went this week. Think of the fuel."))); return frame(parts); }
      const fs = friends();
      if (!fs.length) { parts.push(el("p", null, L("조수석에 앉을 친구가 없어요. 먼저 친해져요.", "No one to ride shotgun yet. Make friends first."))); return frame(parts); }
      parts.push(el("p", "sub", L("나눔카 4시간 24,000원, 친구가 반 보탬. 누구랑 어디로?", "Car share, 4 hours, 24,000 won, friend pays half. Who and where?")));
      if (!fs.includes(pickF)) pickF = fs[0];
      const row = el("div", "row"); for (const id of fs.slice(0, 6)) { const b = btn((pickF === id ? "✅ " : "") + nm(id), () => { pickF = id; open(); }); b.dataset.mate = id; row.append(b); } parts.push(row);
      const row2 = el("div", "row"); for (const k in DESTS) { const b = btn((pickD === k ? "✅ " : "") + P(DESTS[k][0]) + (S.went[k] ? " ✓" : ""), () => { pickD = k; open(); }); b.dataset.dest = k; row2.append(b); } parts.push(row2);
      const go = btn(L("🔑 출발", "🔑 Let's go"), () => { const x = start(pickF, pickD); if (x?.broke) note = L("지갑이 모자라요.", "Not enough money."); open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.run) return { ic: "🚙", color: "#9ec5f0", t: L("드라이브 중", "Driving"), m: L("핸들 잡기", "Take the wheel"), go: open, urgent: true };
      if (ANY || !licensed() || !isTime() || S.week === week() || !friends().length) return null;
      return { ic: "🚙", color: "#9ec5f0", t: L("주말 드라이브", "Weekend drive"), m: L("친구 태우고 나눔카로", "Car share with a friend"), go: open, later: true };
    });
    K.drive = { open, start, turn, safety, cur, style, DESTS, get state() { return S; } };
  });
})();
