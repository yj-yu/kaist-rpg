/* campus-nightround.js: 🔑 밤 복도 순찰. '기숙사 사감 조교'(dormhead)와 친한 사이(우정 2단계)가 되고 열아흐레가 지나면, 선배가 밤 순찰을 한 번 같이 돌자고 한다. 한 번만.
   - 19~23시 캠퍼스(미르관 W6 카드 단추도). 복도 문 다섯 앞에서 들리는 소리(한숨, 쿵, 키보드, 큰 음악, 웃음 등)를 듣고 할 일을 고른다.
     노크하고 간식 건네기, 괜찮냐고 묻기, 문틈 쪽지, 소리 좀 줄여 달라고 부탁, 그냥 지나가기.
   - 끝나면 선배가 열쇠 꾸러미에서 작은 방울 하나를 떼어 준다(가방). 선배 우정 +5(넷 이상 맞으면 +1).
   - 친구 스토리의 "무슨 일 있으면 열쇠 소리 듣고 문 열어"를 잇는다.
   이벤트 nightRound {step: ask|done, good}  why "nightround"
   API: KRPG.nightRound = {open(), offer(), walk(picks), doors(), DOORS, state}  저장 "kaist.nightround.v1"  끄기 ?nightround=0, 시험 ?nightroundany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nightround=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.nightround.v1", ANY = /[?&]nightroundany=1\b/.test(location.search), WHO = "dormhead", CODE = "W6";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 할 일: 0 노크하고 간식, 1 괜찮냐고 묻기, 2 문틈 쪽지, 3 소리 좀 줄여 달라고, 4 그냥 지나가기
  const ACTS = [["🍪", ["노크하고 간식 건네기", "Knock and hand over a snack"]], ["🚪", ["\"괜찮아요?\" 하고 묻기", "Ask \"Are you okay?\""]], ["📝", ["문틈에 쪽지 넣기", "Slip a note under the door"]], ["🔉", ["소리 좀 줄여 달라고 부탁", "Ask them to turn it down"]], ["🚶", ["조용히 지나가기", "Walk on quietly"]]];
  // 문: 소리, 맞는 할 일, 맞았을 때, 틀렸을 때
  const DOORS = [
    [["😮‍💨 길고 낮은 한숨, 몇 번이고.", "😮‍💨 Long, low sighs, again and again."], 0, ["문이 빼꼼 열리고, 과자를 받은 손이 조금 떨린다. \"...고마워요.\"", "The door cracks open; the hand that takes the snack trembles a little. \"...Thanks.\""], ["한숨 소리가 문 너머에서 더 길어진다.", "Behind the door, the sighs grow longer."]],
    [["💥 쿵! 뭔가 크게 넘어지는 소리, 그리고 조용.", "💥 Thud! Something big falls, then silence."], 1, ["\"괜찮아요! 의자에서 졸다가...\" 웃음 섞인 대답.", "\"I'm fine! Dozed off on my chair...\" An answer with a laugh."], ["조용함이 마음에 걸린다. 선배가 대신 노크한다.", "The silence bothers you. Your senior knocks instead."]],
    [["⌨️ 새벽까지 멈추지 않는 키보드 소리.", "⌨️ Keyboard clatter that won't stop till dawn."], 2, ["다음 날 아침, 쪽지에 '물 마심, 고마워' 답장이 붙어 있었대.", "Next morning, your note had a reply stuck to it: 'Drank water. Thanks.'"], ["마감 중인 사람에게는 문 두드리는 소리가 천둥 같다.", "To someone on deadline, a knock sounds like thunder."]],
    [["🔊 벽이 울릴 만큼 큰 음악.", "🔊 Music loud enough to shake the wall."], 3, ["\"헉, 죄송해요!\" 소리가 반으로 줄었다. 옆방 문틈으로 고맙다는 손짓.", "\"Oh no, sorry!\" The volume halves. A thank-you wave from the next door."], ["옆방에서 베개로 벽을 치는 소리가 난다.", "Someone next door thumps the wall with a pillow."]],
    [["😆 여럿이 깔깔대는 웃음, 보드게임 주사위 소리.", "😆 Several people cackling, board game dice rattling."], 4, ["선배가 미소 짓는다. \"좋은 소리는 지나가 주는 게 순찰이야.\"", "Your senior smiles. \"Letting good noise be is part of the round.\""], ["웃음이 뚝 끊긴다. 괜히 미안해진다.", "The laughter cuts off. You feel a bit sorry."]],
    [["🎻 서툰 바이올린, 같은 소절을 열 번째.", "🎻 Clumsy violin, the same bar for the tenth time."], 4, ["열한 번째에 드디어 넘어간다. 둘이 복도에서 몰래 주먹을 쥔다.", "On the eleventh try it finally gets through. You both pump fists in the hall."], ["연습 소리가 멈추고, 다시 시작되지 않는다.", "The practice stops and doesn't start again."]],
    [["📞 \"응, 엄마. 나 잘 지내...\" 목소리가 갈라진다.", "📞 \"Yeah, Mom. I'm doing fine...\" The voice cracks."], 2, ["다음 날 그 방 문에 '쪽지 고마워요' 스티커가 붙었다.", "The next day a 'thanks for the note' sticker appeared on that door."], ["통화가 갑자기 짧게 끝난다.", "The call suddenly ends short."]]
  ];
  let S = { at: -1, done: false, good: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 20;
    const nm = () => K.specials?.info?.(WHO)?.name || L("기숙사 사감 조교", "the dorm RA"), emo = () => K.specials?.info?.(WHO)?.emoji || "🔑";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || (h() >= 19 && h() < 23));
    // 오늘 밤 문 다섯(알린 날로 고름)
    const doors = () => DOORS.map((_, i) => i).sort((a, b) => mix(S.at + ":door" + a) - mix(S.at + ":door" + b)).slice(0, 5);
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.dorm_bell) I.dorm_bell = { ic: "🔔", n: ["사감 선배 열쇠고리 방울", "The RA's key-ring bell"], price: 0, buff: 10, d: ["밤 순찰 날 선배가 열쇠 꾸러미에서 떼어 준 방울. 흔들면 그 복도 소리가 난다. 들고 있으면 10분 동안 XP +10%.", "The bell your RA took off their key ring after the night round. Shake it and you hear that hallway. Holding it gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"오늘 밤 순찰 한 바퀴 같이 돌래? 문마다 소리가 다 달라. 저녁 7시 넘어서.\"", "\"Walk the night round with me? Every door sounds different. After 7 p.m.\""));
      K.emit("nightRound", { step: "ask" });
      return true;
    }
    function walk(picks) {
      const ds = doors();
      if (!can() || !Array.isArray(picks) || picks.length !== ds.length || picks.some(p => !ACTS[p])) return null;
      const good = picks.filter((p, i) => p === DOORS[ds[i]][1]).length;
      S.done = true; S.good = good; save();
      reg(); K.bag?.add?.("dorm_bell", 1);
      K.bonds?.add?.(WHO, 5 + (good >= 4 ? 1 : 0), "nightround");
      K.rpg?.addXP?.(30 + good * 8, L("밤 복도 순찰", "Night hallway round"));
      K.life?.add?.("social", 10); K.clock?.advance?.(60);
      K.emit("nightRound", { step: "done", good });
      return { good };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 19 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "🔑", color: "#5c6bc0", t: L("사감 선배와 밤 순찰", "Night round with the RA"), m: L("캠퍼스 19~23시, 문 다섯", "On campus 19:00-23:00, five doors"), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null, picks = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nightround"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🔑 밤 복도 순찰", "🔑 Night hallway round"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L("열쇠 방울을 흔들면 그날 밤 복도 소리가 들리는 것 같아요.", "Shake the key bell and you can almost hear that night's hallway."))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("사감 조교 선배와 더 친해지면 밤 순찰에 데려가 줄지도 몰라요.", "Get closer to the dorm RA and they might take you on a night round."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("저녁 7시부터 11시 사이에 캠퍼스에서 만나요.", "Meet on campus between 7 and 11 p.m."))); return fin(); }
      const ds = doors();
      if (!picks) {
        parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"순찰은 혼내는 게 아니라 듣는 거야. 문 앞에서 잠깐 서서 들어 봐.\"", "\"A round isn't about scolding. It's about listening. Stop at each door for a moment.\"")}`));
        const b = btn(L("🔦 복도로", "🔦 Into the hallway"), () => { picks = []; open(); }); b.id = "nightround-go"; parts.push(b);
        return fin();
      }
      const k = picks.length;
      if (k > 0) { const D = DOORS[ds[k - 1]]; parts.push(el("p", "sub", P(picks[k - 1] === D[1] ? D[2] : D[3]))); }
      if (k < ds.length) {
        parts.push(el("p", "sub", L(`${k + 1}번째 문`, `Door ${k + 1}`)), el("p", "say", P(DOORS[ds[k]][0])));
        const order = [0, 1, 2, 3, 4].sort((a, b) => mix(S.at + ":nr" + k + a) - mix(S.at + ":nr" + k + b));
        for (const i of order) { const b = btn(`${ACTS[i][0]} ${P(ACTS[i][1])}`, () => { picks = [...picks, i]; open(); }); b.dataset.act = i; parts.push(b); }
        return fin();
      }
      const ps = picks; picks = null; const r = walk(ps); if (!r) return open();
      const p = el("div"); p.id = "nightround-done";
      p.append(el("p", null, L("복도 끝 창문으로 달이 보인다. 선배가 열쇠 꾸러미에서 작은 방울 하나를 뗀다.", "The moon shows through the window at the end of the hall. Your senior takes a small bell off the key ring.")),
        el("p", "say", `${emo()} ${nm()}: ${r.good >= 4 ? L("\"너, 문 너머 소리를 나보다 잘 듣네. 이거 가져. 방울 소리 나면 나라고 생각해.\"", "\"You hear through doors better than I do. Take this. When it jingles, think of me.\"") : L("\"처음엔 다 그래. 듣는 것도 연습이야. 이거 가져, 다음엔 네가 먼저 듣게.\"", "\"Everyone starts like that. Listening takes practice. Take this, so next time you listen first.\"")}`),
        el("p", "sub", L(`맞게 고른 문 ${r.good}/${ds.length}. 방울을 가방에 넣었어요.`, `Doors handled well: ${r.good}/${ds.length}. The bell is in your bag.`)));
      open(p);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !active()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#nightround-card")?.remove();
      const box = el("div", "fact"); box.id = "nightround-card";
      const b = el("button", null, L("🔑 사감 선배와 밤 순찰", "🔑 Night round with the RA")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); row.before(box);
    });
    K.nightRound = { open, offer, walk, doors, DOORS, get state() { return S; } };
  });
})();
