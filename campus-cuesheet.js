/* campus-cuesheet.js: 🎭 조명 큐 시트. '무대 뒤 조명 담당'(stagehand)과 친한 사이(우정 2단계)가 되고 스물엿새가 지나면, 선배가 토요일 연극 조명을 같이 하자고 한다. 한 번만.
   - 알린 날 뒤 첫 토요일 19~21시, 대강당(카드 단추나 70m 안). 놓치면 다음 토요일로 밀린다.
   - 대본 다섯 줄마다 맞는 조명을 부른다: 노을빛, 달빛, 핀 조명, 암전. 맞힌 만큼 무대가 산다.
   - 커튼콜: 사회자에게 쪽지를 건네 "조명, ○○" 하고 선배 이름을 불러 달라고 할지, 그냥 같이 박수 칠지 고른다.
     선배 우정 +5(다섯 다 맞히면 +1, 쪽지 건네면 +1).
   - 친구 스토리의 "무대 뒤 사람은 이름이 안 불려"를 잇는다.
   이벤트 cueSheet {step: ask|show, score, note}  why "cuesheet"
   API: KRPG.cueSheet = {open(), offer(), run(picks, note), showDay(), CUES, state}  저장 "kaist.cuesheet.v1"  끄기 ?cuesheet=0, 시험 ?cuesheetany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cuesheet=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.cuesheet.v1", ANY = /[?&]cuesheetany=1\b/.test(location.search), WHO = "stagehand", SPOT = "대강당";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const LIGHTS = [["🌅", ["노을빛", "Sunset amber"]], ["🌙", ["푸른 달빛", "Blue moonlight"]], ["🔦", ["핀 조명 하나", "A single spotlight"]], ["⬛", ["암전", "Blackout"]]];
  // 대본: 줄, 맞는 조명, 맞혔을 때 무대
  const CUES = [
    [["\"해가 지기 전에 이 마을을 떠나야 해.\" (두 사람이 언덕에 선다)", "\"We have to leave this town before sundown.\" (Two figures on a hill)"], 0, ["언덕이 주황빛으로 물든다. 객석에서 작은 탄성.", "The hill glows orange. A small gasp from the seats."]],
    [["(밤. 혼자 남은 아이가 창밖을 본다)", "(Night. The child, alone, looks out the window)"], 1, ["푸른 빛 속에 창틀 그림자가 길게 눕는다.", "In the blue light, the window frame's shadow stretches long."]],
    [["\"아무도 내 노래를 안 들어도 괜찮아.\" (아이가 한 발 앞으로)", "\"It's fine if no one hears my song.\" (The child steps forward)"], 2, ["둥근 빛 하나가 아이만 비춘다. 숨소리도 멈춘다.", "One round light finds only the child. Even breathing stops."]],
    [["(쿵, 문이 닫힌다)", "(Thud. A door slams)"], 3, ["한순간 캄캄. 누군가 의자에서 들썩인다.", "Instant dark. Someone jumps in their seat."]],
    [["\"돌아왔어. 해 뜨기 전에.\" (모두 무대로)", "\"I'm back. Before sunrise.\" (Everyone onstage)"], 0, ["무대 전체가 따뜻하게 밝아진다. 박수가 먼저 터진다.", "The whole stage warms up. Applause breaks out early."]]
  ];
  let S = { at: -1, done: false, score: -1, note: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = () => K.specials?.info?.(WHO)?.name || L("무대 뒤 조명 담당", "the stagehand"), emo = () => K.specials?.info?.(WHO)?.emoji || "🎭";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const showDay = () => {
      if (S.at < 0) return -1;
      const w0 = (wd() - (d() - S.at) % 7 + 7) % 7; let k = (6 - w0 + 7) % 7; if (k === 0) k = 7;
      let x = S.at + k; while (x < d() || (x === d() && h() >= 21)) x += 7; return x;
    };
    const spot = () => (K.buildings || []).find(x => x.b?.n === SPOT)?.c || null;
    const nearSpot = () => { if (ANY) return true; const c = spot(), p = K.player?.pos; return !!(c && p && Math.hypot(c[0] - p.x, c[1] - p.z) < 70); };
    const active = () => S.at >= 0 && !S.done;
    const live = () => active() && ready() && (ANY || (d() === showDay() && h() >= 19 && h() < 21));
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"토요일 저녁 대강당 연극, 조명을 혼자 하기엔 큐가 너무 많아. 옆에서 대본 보고 불러 줄래?\"", "\"Saturday's play at the main auditorium has too many cues for me alone. Sit beside me and call them from the script?\""));
      K.emit("cueSheet", { step: "ask" });
      return true;
    }
    function run(picks, note) {
      if (!live() || !nearSpot() || !Array.isArray(picks) || picks.length !== CUES.length || picks.some(p => !LIGHTS[p])) return null;
      const score = picks.filter((p, i) => p === CUES[i][1]).length;
      S.done = true; S.score = score; S.note = !!note; save();
      K.bonds?.add?.(WHO, 5 + (score === CUES.length ? 1 : 0) + (note ? 1 : 0), "cuesheet");
      K.rpg?.addXP?.(30 + score * 8, L("조명 큐 시트", "Lighting cue sheet"));
      K.life?.add?.("fun", 12); K.clock?.advance?.(100);
      K.emit("cueSheet", { step: "show", score, note: !!note });
      return { score, note: !!note };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 26 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      const left = showDay() - d(), c = spot();
      return { ic: "🎭", color: "#7a4a8c", t: L("토요일 연극 조명 큐 부르기", "Call lighting cues for Saturday's play"), m: left > 0 ? L(`${left}일 뒤 토요일 19~21시, ${SPOT}`, `Saturday in ${left} days, 19:00-21:00, main auditorium`) : L(`오늘 19~21시, ${SPOT}`, `Today 19:00-21:00, main auditorium`), x: c?.[0], z: c?.[1], go: live() && nearSpot() ? () => open() : undefined, later: left > 0 };
    });
    let dialog = null, picks = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cuesheet"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎭 조명 큐 시트", "🎭 Lighting cue sheet"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, S.note ? L("그날 커튼콜에 선배 이름이 불렸어요. 선배는 조명실에서 고개만 꾸벅 숙였대요.", "At that curtain call, your senior's name was called. They just bowed their head in the booth.") : L("그날 조명실에서 둘이서만 조용히 박수를 쳤어요.", "That night, the two of you clapped quietly in the booth."))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("조명 담당 선배와 더 친해지면 무대 뒤 구경을 시켜 줄지도 몰라요.", "Get closer to the stagehand and they might show you backstage."))); return fin(); }
      if (!live() || !nearSpot()) { parts.push(el("p", null, L(`연극은 ${showDay() - d()}일 뒤 토요일 19~21시, ${SPOT}에서. 조명실은 객석 맨 뒤.`, `The play is Saturday in ${showDay() - d()} days, 19:00-21:00, at the main auditorium. The booth is at the back.`))); return fin(); }
      if (!picks) {
        parts.push(el("p", null, L("조명실은 좁고 따뜻하다. 선배가 손때 묻은 대본을 내 앞에 펼친다.", "The booth is cramped and warm. Your senior opens a worn script in front of you.")), el("p", "say", `${emo()} ${nm()}: ${L("\"대사 읽고 무슨 빛이 맞을지 불러 줘. 나는 손만 움직일게.\"", "\"Read the line and call the light. I'll just move my hands.\"")}`));
        const b = btn(L("🎬 막 올리기", "🎬 Raise the curtain"), () => { picks = []; open(); }); b.id = "cuesheet-go"; parts.push(b);
        return fin();
      }
      const k = picks.length;
      if (k > 0) { const pc = CUES[k - 1]; parts.push(el("p", "sub", picks[k - 1] === pc[1] ? P(pc[2]) : L("빛이 살짝 어긋났다. 배우가 눈치껏 한 걸음 옮긴다.", "The light's a little off. The actor shifts a step to find it."))); }
      if (k < CUES.length) {
        parts.push(el("p", "sub", L(`큐 ${k + 1}/${CUES.length}`, `Cue ${k + 1}/${CUES.length}`)), el("p", "say", `📜 ${P(CUES[k][0])}`));
        const order = [0, 1, 2, 3].sort((a, b) => mix(S.at + ":cue" + k + a) - mix(S.at + ":cue" + k + b));
        for (const i of order) { const b = btn(`${LIGHTS[i][0]} ${P(LIGHTS[i][1])}`, () => { picks = [...picks, i]; open(); }); b.dataset.light = i; parts.push(b); }
        return fin();
      }
      parts.push(el("p", null, L("막이 내리고 커튼콜. 사회자가 배우 이름을 하나씩 부른다.", "Curtain down, then the curtain call. The host calls out the actors one by one.")));
      const go = note => () => {
        const ps = picks; picks = null; const r = run(ps, note); if (!r) return open();
        const p = el("div"); p.id = "cuesheet-done";
        p.append(el("p", "sub", L(`맞힌 큐 ${r.score}/${CUES.length}`, `Cues hit: ${r.score}/${CUES.length}`)));
        if (r.note) p.append(el("p", null, L(`"그리고 오늘 조명, ${nm()}!" 객석이 뒤를 돌아본다. 선배가 얼어붙었다가 고개를 숙인다.`, `"And tonight's lighting: ${nm()}!" The audience turns around. Your senior freezes, then bows.`)), el("p", "say", `${emo()} ${nm()}: ${L("\"...이름 불린 거 처음이야. 생각보다 크게 들리네.\"", "\"...First time my name's been called. It's louder than I thought.\"")}`));
        else p.append(el("p", "say", `${emo()} ${nm()}: ${L("\"오늘 조명 좋았지? 이번엔 내가 너한테 묻네.\"", "\"Lighting was good tonight, right? This time I'm the one asking you.\"")}`));
        open(p);
      };
      const a = btn(L("📝 사회자에게 쪽지: \"조명 감독 이름도 불러 주세요\"", "📝 Pass the host a note: \"Please call the lighting designer too\""), go(true)); a.dataset.note = 1;
      const b = btn(L("👏 조명실에서 같이 박수만 치기", "👏 Just clap together in the booth"), go(false)); b.dataset.note = 0;
      parts.push(a, b); fin();
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.n !== SPOT || !active()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#cuesheet-card")?.remove();
      const box = el("div", "fact"); box.id = "cuesheet-card";
      const b = el("button", null, live() ? L("🎭 조명실로 가기", "🎭 Go to the lighting booth") : L("🎭 연극 날짜 보기", "🎭 When is the play?")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); row.before(box);
    });
    K.cueSheet = { open, offer, run, showDay, CUES, get state() { return S; } };
  });
})();
