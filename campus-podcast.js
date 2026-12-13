/* campus-podcast.js: 🎙️ 둘이 하는 팟캐스트. 휴대폰 앱. 친한 친구(우정 2단계 이상) 하나를 공동 진행자로 정해 한 주에 한 편 녹음한다.
   - 주제 셋 가운데 하나: 이번 주에 한 일(버스 타기, 시내 이야기, 화분 등)에서 나온 주제가 먼저, 모자라면 늘 있는 주제.
   - 녹음은 세 마디. 마디마다 맞장구, 반대 의견, 썰 풀기 가운데 하나. 진행자마다 좋아하는 흐름이 하나 있다(친구마다 고정, 몇 편 하다 보면 감이 온다).
     좋아하는 흐름이면 호흡 +2, 같은 흐름 세 번 연속이면 지루함 -1. 호흡(0~6)으로 청취자가 는다.
   - 다섯 번째 편부터 청취자 사연을 하나 읽는다. 한 편마다 진행자와 정 +1(why "podcast"), 호흡 5 이상이면 +2.
   이벤트 podcast {ep, host, chem, listeners, topic, gained}
   API: KRPG.podcast = {open(), setHost(id), topics(), start(topicId), talk(k), canRecord(), likes(id), STYLES, state}  저장 "kaist.podcast.v1"  끄기 ?podcast=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]podcast=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.podcast.v1";
  const STYLES = { agree: ["👍", ["맞장구", "Agree along"]], debate: ["⚔️", ["반대 의견", "Push back"]], story: ["📖", ["썰 풀기", "Tell a story"]] };
  const SK = Object.keys(STYLES);
  // 이번 주 한 일에서 나오는 주제: [이벤트, id, 제목]
  const WEEKLY = [
    ["busRide", "bus", ["시내버스 창밖으로 본 것들", "Things seen from the city bus window"]],
    ["windowPlant", "plant", ["기숙사에서 뭘 키운다는 것", "Keeping something alive in a dorm"]],
    ["tramwork", "tram", ["공사장 옆 가게들", "The shops next to construction sites"]],
    ["cellist", "cello", ["어른이 돼서 다시 시작하는 취미", "Picking a hobby back up as an adult"]],
    ["picnic", "picnic", ["최고의 도시락 반찬", "The best lunchbox side dish"]],
    ["clawGame", "claw", ["인형 뽑기는 실력인가 운인가", "Claw machines: skill or luck?"]],
    ["comicCafe", "comic", ["스포일러는 어디까지 괜찮은가", "How much spoiler is okay?"]],
    ["badminton", "badminton", ["운동은 왜 같이 하면 덜 힘들까", "Why exercise is easier together"]],
    ["exam", "exam", ["시험 전날 밤의 법칙", "The laws of the night before an exam"]],
    ["summerNight", "summer", ["열대야 버티는 법", "Surviving tropical nights"]]
  ];
  const BASE = [["dorm", ["기숙사 밥 순위", "Ranking dorm meals"]], ["weather", ["대전 날씨 이야기", "Talking Daejeon weather"]], ["late", ["과제를 미루는 사람의 마음", "Inside the mind of a procrastinator"]], ["goose", ["오리연못 거위는 왜 당당한가", "Why the pond geese are so confident"]]];
  const LETTERS = [
    ["\"룸메이트가 새벽 세 시에 라면을 끓여요. 냄새가 너무 좋아서 화를 못 내겠어요.\"", "\"My roommate cooks ramen at 3 a.m. It smells too good to get mad.\""],
    ["\"버스에서 매일 보는 사람한테 인사해도 될까요?\"", "\"Is it okay to say hi to someone I see on the bus every day?\""],
    ["\"전공이 나랑 안 맞는 것 같은데, 다들 그런가요?\"", "\"I feel like my major doesn't fit me. Does everyone feel that?\""],
    ["\"고향 친구들이랑 점점 할 말이 없어져요.\"", "\"I'm running out of things to say to friends back home.\""],
    ["\"화분을 세 개째 죽였어요. 저는 안 되는 걸까요?\"", "\"I've killed my third plant. Am I hopeless?\""]
  ];
  let S = { host: null, ep: 0, listeners: 0, week: -1, cur: null, wk: -1, did: {}, hist: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, did: o.did || {}, hist: o.hist || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, week = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const rollWeek = () => { if (S.wk !== week()) { S.wk = week(); S.did = {}; save(); } };
    for (const [ev, id] of WEEKLY) K.on(ev, () => { rollWeek(); S.did[id] = (S.did[id] || 0) + 1; save(); });
    const likes = id => SK[mix("pod:" + id) % SK.length];
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2);
    const hostOk = () => S.host && friends().some(s => s.id === S.host);
    function setHost(id) { if (!friends().some(s => s.id === id)) return null; S.host = id; save(); return { id }; }
    function topics() {
      rollWeek();
      const w = WEEKLY.filter(t => S.did[t[1]]).map(t => [t[1], t[2], true]);
      const base = BASE.slice().sort((a, b) => mix("pt:" + week() + a[0]) - mix("pt:" + week() + b[0])).map(t => [t[0], t[1], false]);
      return [...w.sort((a, b) => mix("pw:" + week() + a[0]) - mix("pw:" + week() + b[0])), ...base].slice(0, 3);
    }
    const canRecord = () => hostOk() && S.week !== week();
    function start(topicId) {
      if (!canRecord()) return null;
      const t = topics().find(x => x[0] === topicId); if (!t) return null;
      S.cur = { topic: t[0], fresh: t[2], talks: [], chem: t[2] ? 1 : 0 }; save();
      return S.cur;
    }
    function talk(k) {
      const c = S.cur; if (!c || !STYLES[k] || c.talks.length >= 3 || !canRecord()) return null;
      c.talks.push(k);
      let delta = 0;
      if (k === likes(S.host)) delta += 2;
      if (c.talks.length === 3 && c.talks.every(x => x === k)) delta -= 1;
      c.chem = Math.max(0, Math.min(6, c.chem + delta)); save();
      const out = { delta, chem: c.chem, left: 3 - c.talks.length };
      if (c.talks.length === 3) out.end = finish();
      return out;
    }
    function finish() {
      const c = S.cur; S.ep++; S.week = week();
      const gained = 5 + c.chem * 6 + Math.min(S.ep, 10) * 2 + (S.ep >= 5 ? 10 : 0);
      S.listeners += gained; S.cur = null;
      const host = S.host; S.hist[host] = (S.hist[host] || 0) + 1; save();
      K.bonds?.add?.(host, c.chem >= 5 ? 2 : 1, "podcast");
      K.rpg?.addXP?.(20 + c.chem * 5, L("팟캐스트 녹음", "Podcast recording"));
      K.life?.add?.("fun", 10); K.life?.add?.("social", 10);
      const letter = S.ep >= 5 ? LETTERS[S.ep % LETTERS.length] : null;
      K.emit("podcast", { ep: S.ep, host, chem: c.chem, listeners: S.listeners, topic: c.topic, gained });
      K.refreshGoals?.();
      return { ep: S.ep, chem: c.chem, gained, listeners: S.listeners, letter };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!canRecord() || S.ep === 0) return null;
      return { ic: "🎙️", color: "#b9775b", later: true, t: L("이번 주 팟캐스트 녹음", "This week's podcast"), m: L(`${S.ep + 1}화, 진행: ${nm(S.host)}`, `Episode ${S.ep + 1}, co-host: ${nm(S.host)}`), go: () => open() };
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "podcast"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎙️ 둘이 하는 팟캐스트", "🎙️ Our two-person podcast")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "podcast-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      parts.push(el("p", "sub", L(`지금까지 ${S.ep}화, 청취자 ${S.listeners}명`, `${S.ep} episodes so far, ${S.listeners} listeners`)));
      if (!hostOk()) {
        const fs = friends();
        parts.push(el("p", null, fs.length ? L("같이 진행할 친구를 고르세요. 마이크 두 개는 동아리방에서 빌렸다.", "Pick a friend to co-host. You borrowed two mics from the club room.") : L("우정 2단계 이상인 친구가 있으면 같이 녹음할 수 있어요.", "Once a friend reaches bond level 2, you can record together.")));
        for (const s of fs.slice(0, 6)) { const b = btn(`🎙️ ${nm(s.id)}`, () => { setHost(s.id); open(L(`${nm(s.id)}: "좋아! 이름은 녹음하면서 정하자."`, `${nm(s.id)}: "Sure! We'll name it as we go."`)); }); b.dataset.host = s.id; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
        return frame(parts);
      }
      const c = S.cur;
      if (!c) {
        if (!canRecord()) { parts.push(el("p", null, L(`이번 주 녹음은 끝났어요. 다음 주에 ${jo(nm(S.host), "과", "와")} 또 해요.`, `This week's episode is done. Record again with ${nm(S.host)} next week.`))); if ((S.hist[S.host] || 0) >= 3) parts.push(el("p", "sub", L(`${jo(nm(S.host), "은", "는")} ${P(STYLES[likes(S.host)][1])} 흐름일 때 제일 신나 보인다.`, `${nm(S.host)} lights up most when you ${P(STYLES[likes(S.host)][1]).toLowerCase()}.`))); return frame(parts); }
        parts.push(el("p", null, L(`${S.ep + 1}화 주제를 고르세요. 진행: ${nm(S.host)}`, `Pick a topic for episode ${S.ep + 1}. Co-host: ${nm(S.host)}`)));
        for (const t of topics()) { const b = btn((t[2] ? "✨ " : "") + P(t[1]), () => { start(t[0]); open(); }); b.dataset.topic = t[0]; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        parts.push(el("p", "sub", L("✨ 이번 주에 직접 한 일이라 할 말이 많아요(호흡 +1).", "✨ Something you did this week, so there's more to say (+1 chemistry).")));
        return frame(parts);
      }
      const t = topics().find(x => x[0] === c.topic) || BASE.map(x => [x[0], x[1]]).find(x => x[0] === c.topic) || [c.topic, WEEKLY.find(w => w[1] === c.topic)?.[2] || ["", ""]];
      parts.push(el("p", null, L(`🔴 녹음 중: ${P(t[1])}`, `🔴 Recording: ${P(t[1])}`)), el("p", "sub", L(`호흡 ${"●".repeat(c.chem)}${"○".repeat(6 - c.chem)}  남은 마디 ${3 - c.talks.length}`, `Chemistry ${"●".repeat(c.chem)}${"○".repeat(6 - c.chem)}  ${3 - c.talks.length} segments left`)));
      const ord = SK.slice().sort((a, b) => mix("po:" + S.ep + c.talks.length + a) - mix("po:" + S.ep + c.talks.length + b));
      for (const k of ord) {
        const b = btn(`${STYLES[k][0]} ${P(STYLES[k][1])}`, () => {
          const r = talk(k); if (!r) return open();
          const say = r.delta >= 2 ? L(`${jo(nm(S.host), "이", "가")} 마이크에 바짝 다가앉는다. 말이 술술 나온다.`, `${nm(S.host)} leans into the mic. The words flow.`) : r.delta < 0 ? L("같은 흐름이 이어지자 둘 다 하품을 참는다.", "Same rhythm again. You both stifle a yawn.") : L(`${jo(nm(S.host), "이", "가")} 고개를 끄덕이며 받아 준다.`, `${nm(S.host)} nods and goes with it.`);
          if (!r.end) return open(say);
          const e = r.end, out = [say, L(`${e.ep}화 업로드! 청취자 +${e.gained}명(모두 ${e.listeners}명).`, `Episode ${e.ep} uploaded! +${e.gained} listeners (${e.listeners} total).`)];
          if (e.letter) out.push(L("📮 이번 화 청취자 사연: ", "📮 Listener letter this week: ") + P(e.letter));
          open(out);
        });
        b.dataset.talk = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b);
      }
      frame(parts);
    }
    K.podcast = { open, setHost, topics, start, talk, canRecord, likes, STYLES, get state() { return S; } };
  });
})();
