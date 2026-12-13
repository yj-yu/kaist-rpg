/* campus-bughunt.js: 🐞 친구가 버그 찾아 줌. '새벽 두 시 해커톤 참가자'(hacker)와 친한 사이(우정 2단계)가 되고 스물나흘이 지나면, 선배가 "커밋 메시지에 네 이름 쓰게 버그 좀 같이 찾아 줘"라고 한다. 한 번만.
   - 캠퍼스 20~24시. 증상 한 줄과 쉬운 의사 코드 네 줄을 보고 틀린 줄을 고른다(넷).
   - 끝나면 선배가 쓸 커밋 메시지를 셋 가운데 고른다. 선배 우정 +4(셋 이상 맞히면 +1, 다 맞히면 +2), 가방에 '버그 사냥꾼' 스티커.
   - 친구 스토리의 "어제 처음 길게 썼어. '친구가 버그 찾아 줌.'"을 잇는다.
   이벤트 bugHunt {step: ask|done, hits, msg}  why "bughunt"
   API: KRPG.bugHunt = {open(), offer(), solve(picks, msg), BUGS, state}  저장 "kaist.bughunt.v1"  끄기 ?bughunt=0, 시험 ?bughuntany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bughunt=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.bughunt.v1", ANY = /[?&]bughuntany=1\b/.test(location.search), WHO = "hacker";
  // 버그: 증상, 코드 넷, 틀린 줄 번호, 고친 줄
  const BUGS = [
    [["거위가 다섯 마리인데 화면엔 1마리래요.", "There are five geese, but the screen says 1."],
      [["수 = 0", "count = 0"], ["연못의 거위마다:", "for each goose in pond:"], ["    수 = 1", "    count = 1"], ["수를 보여 줌", "show count"]], 2, ["    수 = 수 + 1", "    count = count + 1"]],
    [["월요일인데 화요일 학식 메뉴가 떠요.", "It's Monday, but Tuesday's cafeteria menu shows up."],
      [["메뉴표 = [월, 화, 수, 목, 금]", "menus = [Mon, Tue, Wed, Thu, Fri]"], ["오늘 = 0  (월요일)", "today = 0  (Monday)"], ["보여 줄 메뉴 = 메뉴표[오늘 + 1]", "menu = menus[today + 1]"], ["메뉴를 화면에", "show menu"]], 2, ["보여 줄 메뉴 = 메뉴표[오늘]", "menu = menus[today]"]],
    [["비가 오는데 우산 챙기라는 말이 안 나와요.", "It's raining, but no umbrella reminder."],
      [["비 = 날씨 확인()", "rain = check_weather()"], ["만약 비가 아니면:", "if not rain:"], ["    \"우산 챙겨!\"", "    \"Take an umbrella!\""], ["끝", "end"]], 1, ["만약 비가 오면:", "if rain:"]],
    [["택시를 오래 탈수록 요금이 줄어요.", "The longer the taxi ride, the lower the fare."],
      [["기본요금 = 4800", "base = 4800"], ["거리 = 0", "km = 0"], ["1km 갈 때마다 거리 + 1", "every 1 km: km + 1"], ["요금 = 기본요금 - 거리 x 100", "fare = base - km x 100"]], 3, ["요금 = 기본요금 + 거리 x 100", "fare = base + km x 100"]]
  ];
  const MSGS = [
    ["fix: 거위 수, 학식 요일, 우산, 택시 요금 (친구가 버그 찾아 줌)", "fix: goose count, menu day, umbrella, taxi fare (a friend found the bugs)"],
    ["fix: 혼자서는 못 찾던 버그 넷, 둘이 찾음", "fix: four bugs I couldn't find alone, found by two"],
    ["fix: 새벽 두 시에도 옆에 사람이 있으면 코드가 고쳐진다", "fix: at 2 a.m. code gets fixed when someone is beside you"]
  ];
  let S = { at: -1, done: false, hits: 0, msg: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:3px 0;text-align:left;font-family:ui-monospace,monospace;white-space:pre"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 21;
    const nm = () => K.specials?.info?.(WHO)?.name || L("새벽 두 시 해커톤 참가자", "the 2 a.m. hacker"), emo = () => K.specials?.info?.(WHO)?.emoji || "💻";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || h() >= 20);
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.hacker_sticker) I.hacker_sticker = { ic: "🐞", n: ["'버그 사냥꾼' 스티커", "\"Bug Hunter\" sticker"], price: 0, buff: 10, d: ["해커 선배가 노트북에 붙이던 것과 같은 스티커. 커밋 기록 어딘가에 내 몫이 있다. 들고 있으면 10분 동안 XP +10%.", "The same sticker your hacker senior has on their laptop. Somewhere in the commit log, there's your share. Holding it gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"버그 넷이 안 잡혀. 밤에 캠퍼스 오면 같이 봐 줄래? 커밋 메시지에 네 몫 남길게.\"", "\"Four bugs I can't catch. Come look at them with me on campus tonight? I'll credit you in the commit message.\""));
      K.emit("bugHunt", { step: "ask" });
      return true;
    }
    function solve(picks, msg) {
      if (!can() || !Array.isArray(picks) || picks.length !== BUGS.length || !MSGS[msg]) return null;
      const hits = picks.filter((p, i) => p === BUGS[i][2]).length;
      S.done = true; S.hits = hits; S.msg = msg; save();
      reg(); K.bag?.add?.("hacker_sticker", 1);
      K.bonds?.add?.(WHO, 4 + (hits === 4 ? 2 : hits >= 3 ? 1 : 0), "bughunt");
      K.rpg?.addXP?.(30 + hits * 10, L("버그 사냥", "Bug hunt"));
      K.life?.add?.("energy", -10); K.clock?.advance?.(60);
      K.emit("bugHunt", { step: "done", hits, msg: MSGS[msg] });
      return { hits };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 24 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "🐞", color: "#4b5563", t: L("해커 선배와 버그 찾기", "Hunt bugs with the hacker"), m: L("캠퍼스 20~24시, 버그 넷", "On campus 20:00-24:00, four bugs"), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null, picks = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bughunt"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🐞 친구가 버그 찾아 줌", "🐞 A friend found the bugs"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`선배 커밋 기록에 이 줄이 있어요: "${MSGS[S.msg][0]}"`, `This line is in your senior's commit log: "${MSGS[S.msg][1]}"`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("해커 선배와 더 친해지면 같이 밤샐 일이 생길지도 몰라요.", "Get closer to the hacker and you might pull an all-nighter together."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("캠퍼스에서 20~24시에 만나요.", "Meet on campus, 20:00-24:00."))); return fin(); }
      if (!picks) {
        parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"증상 보고 어느 줄이 틀렸는지만 짚어 줘. 코드 몰라도 돼, 말이 되는지만 보면 돼.\"", "\"Read the symptom and point at the wrong line. You don't need to know code, just whether it makes sense.\"")}`));
        const b = btn(L("🔎 버그 찾기 시작", "🔎 Start hunting"), () => { picks = []; open(); }); b.id = "bughunt-go"; b.style.fontFamily = ""; parts.push(b);
        return fin();
      }
      const k = picks.length;
      if (k > 0) { const pb = BUGS[k - 1], ok = picks[k - 1] === pb[2]; parts.push(el("p", "sub", (ok ? L("✅ 맞아, 거기! 이렇게 고쳤어: ", "✅ Yes, there! Fixed it to: ") : L(`❌ 아깝다. 범인은 ${pb[2] + 1}번 줄. 이렇게 고쳐야 해: `, `❌ Close. The culprit was line ${pb[2] + 1}. It should be: `)) + P(pb[3]).trim())); }
      if (k < BUGS.length) {
        const B = BUGS[k];
        parts.push(el("p", "sub", L(`버그 ${k + 1}/${BUGS.length}`, `Bug ${k + 1}/${BUGS.length}`)), el("p", "say", `🐞 ${P(B[0])}`));
        B[1].forEach((ln, i) => { const b = btn(`${i + 1}  ${P(ln)}`, () => { picks = [...picks, i]; open(); }); b.dataset.line = i; parts.push(b); });
        return fin();
      }
      const hits = picks.filter((p, i) => p === BUGS[i][2]).length;
      parts.push(el("p", null, L(`넷 중 ${hits}개를 짚었다. 선배가 커밋 메시지 칸에서 손을 멈춘다.`, `You spotted ${hits} of four. Your senior pauses at the commit message box.`)), el("p", "say", `${emo()} ${nm()}: ${L("\"맨날 'fix'라고만 썼는데... 이번엔 뭐라고 쓸까?\"", "\"I always just write 'fix'... what should I write this time?\"")}`));
      MSGS.forEach((m, i) => { const b = btn(`📝 ${P(m)}`, () => {
        const ps = picks; picks = null; const r = solve(ps, i); if (!r) return open();
        const p = el("div"); p.id = "bughunt-done";
        p.append(el("p", "say", `${emo()} ${nm()}: ${L("\"푸시 완료. 커밋 기록은 안 지워지니까, 너도 이제 영원히 여기 있어.\"", "\"Pushed. Commit history never goes away, so now you're in here forever.\"")}`), el("p", "sub", L("'버그 사냥꾼' 스티커를 받았어요.", "You got a \"Bug Hunter\" sticker.")));
        open(p);
      }); b.dataset.msg = i; b.style.whiteSpace = "normal"; parts.push(b); });
      fin();
    }
    K.bugHunt = { open, offer, solve, BUGS, get state() { return S; } };
  });
})();
