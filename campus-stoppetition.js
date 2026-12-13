/* campus-stoppetition.js: 🪑 우리 정류장에 의자 하나. 버스를 여덟 번 넘게 탄 뒤, 세 번 넘게 내린 동네 정류장에서 서서 기다리던 이웃이 한숨을 쉰다.
   - 서명 열둘 모으기: 그 동네를 오가는 버스를 탈 때마다 같이 기다리던 사람 둘이 서명해 준다. 친구(우정 1단계 이상)도 한 번씩 서명(셋까지).
   - 다 모으면 평일 9~18시 둔산 시청 쪽(dunsan-tanbang) 민원 창구에 낸다. 글을 어떻게 쓰느냐에 따라 설치가 7일, 14일 뒤, 또는 다시 써 오라는 답.
   - 의자가 생기면 그 동네에 버스로 내릴 때마다 기운 +3, 가끔 이웃의 한마디.
   이벤트 stopPetition {step: "start"|"sign"|"submit"|"built", signs, stop, score}
   API: KRPG.stopPetition = {open(), start(id), sign(id), submit(i), state}  저장 "kaist.stoppetition.v1"  끄기 ?stoppetition=0, 시험 ?stoppetitionany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stoppetition=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.stoppetition.v1", ANY = /[?&]stoppetitionany=1\b/.test(location.search), HALL = "dunsan-tanbang", NEED = 12;
  const WRITE = [
    [["하루 이용객, 배차 간격, 서서 기다리는 시간을 적고 의자 한 개를 부탁한다", "List daily riders, bus intervals and standing wait times, and ask for one bench"], 2, ["담당자가 서류를 넘기며 고개를 끄덕인다. \"숫자가 있으니 위에 올리기 쉽겠네요. 일주일 안에 갈게요.\"", "The clerk flips through and nods. \"With numbers like these, it's an easy sell upstairs. Within a week.\""]],
    [["다리가 불편한 이웃 이야기를 담아 마음에 호소한다", "Appeal with the story of a neighbor who struggles to stand"], 1, ["\"사정은 잘 알겠어요. 현장 확인하고 2주 안에 연락드릴게요.\"", "\"I understand. We'll check on site and get back within two weeks.\""]],
    [["\"당장 안 놓으면 매일 민원 넣겠다\"고 쓴다", "Write \"Install it now or I'll file a complaint every day\""], 0, ["담당자가 볼펜을 내려놓는다. \"내용을 조금 다듬어서 다시 내 주시겠어요?\"", "The clerk sets down their pen. \"Could you revise this and resubmit?\""]]
  ];
  const LINES = [
    ["\"학생이 이거 하는 거야? 나도 써 줄게.\"", "\"You're the one doing this? I'll sign too.\""],
    ["\"맨날 여기 서서 기다렸는데, 잘됐으면 좋겠네.\"", "\"I stand here every day. Hope it works out.\""],
    ["\"의자 생기면 버스 놓쳐도 덜 억울하겠다.\"", "\"With a bench, missing the bus would sting less.\""],
    ["\"우리 엄마도 여기서 타셔. 두 장 쓸게.\"", "\"My mom catches the bus here too. I'll sign for both.\""],
    ["\"이런 건 누가 해 주길 기다렸지.\"", "\"Been waiting for someone to do this.\""]
  ];
  let S = { arr: {}, rides: 0, step: "none", stop: null, signs: 0, friends: [], tries: 0, score: -1, buildDay: -1, built: 0, seen: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const wd = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const place = id => K.transit?.nameOf?.(id) || id;
    const nearHall = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === HALL), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const hallOpen = () => ANY || (wd() >= 1 && wd() <= 5 && h() >= 9 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function start(id) {
      if (S.step !== "none" || !id || id === "kaist") return null;
      S.step = "sign"; S.stop = id; S.signs = 0; save();
      K.emit("stopPetition", { step: "start", signs: 0, stop: id, score: -1 });
      K.toast?.("🪑 " + L(`${place(id)} 정류장, 서서 기다리던 이웃이 무릎을 두드린다. "여기 의자 하나만 있으면 좋겠는데." 서명을 모아 볼까?`, `At the ${place(id)} stop, a neighbor rubs their knees: "If only there were a bench here." Maybe gather signatures?`), true);
      K.refreshGoals?.();
      return S.stop;
    }
    function addSigns(n, why) {
      if (S.step !== "sign") return 0;
      S.signs = Math.min(NEED, S.signs + n); save();
      K.emit("stopPetition", { step: "sign", signs: S.signs, stop: S.stop, score: -1, why });
      return S.signs;
    }
    function sign(id) {
      if (S.step !== "sign" || !friends().includes(id) || S.friends.includes(id) || S.friends.length >= 3) return null;
      S.friends.push(id); save();
      K.bonds?.add?.(id, 1, "petition");
      return addSigns(1, "friend");
    }
    function submit(i) {
      if (S.step !== "sign" || S.signs < NEED || !nearHall() || !hallOpen() || !WRITE[i]) return null;
      const sc = WRITE[i][1]; S.tries++;
      if (sc > 0) { S.step = "wait"; S.score = sc; S.buildDay = d() + (sc === 2 ? 7 : 14); }
      save();
      K.rpg?.addXP?.(sc > 0 ? 50 : 10, L("정류장 의자 민원", "Bus stop bench petition"));
      K.emit("stopPetition", { step: "submit", signs: S.signs, stop: S.stop, score: sc });
      K.refreshGoals?.();
      return { score: sc, react: P(WRITE[i][2]), day: S.buildDay };
    }
    function build() {
      S.step = "done"; S.built = 1; save();
      K.rpg?.addXP?.(80, L("우리 정류장 의자", "Our bus stop bench"));
      K.life?.add?.("social", 15);
      K.emit("stopPetition", { step: "built", signs: S.signs, stop: S.stop, score: S.score });
      K.toast?.("🪑 " + L(`${place(S.stop)} 정류장에 나무 의자가 생겼다! 그 이웃이 먼저 앉아 손을 흔든다.`, `A wooden bench appeared at the ${place(S.stop)} stop! That neighbor is already sitting on it, waving.`), true);
      K.refreshGoals?.();
    }
    K.on("busRide", e => {
      if (!e || e.mode !== "bus") return;
      S.rides++;
      if (e.to && e.to !== "kaist") S.arr[e.to] = (S.arr[e.to] || 0) + 1;
      if (S.step === "none" && S.rides >= 8 && e.to && e.to !== "kaist" && S.arr[e.to] >= 3) { start(e.to); return; }
      if (S.step === "sign" && (e.to === S.stop || e.from === S.stop)) {
        const n = addSigns(2, "ride");
        K.toast?.("🪑 " + P(LINES[mix(d() + ":" + S.signs) % LINES.length]) + L(` (서명 ${n}/${NEED})`, ` (signatures ${n}/${NEED})`));
        if (n >= NEED) K.toast?.("🪑 " + L("서명 열둘! 평일 낮에 둔산 시청 쪽 민원 창구로.", "Twelve signatures! Take them to the Dunsan city hall desk on a weekday."), true);
      }
      if (S.step === "done" && e.to === S.stop) {
        K.life?.add?.("energy", 3);
        if (mix(d() + ":bench") % 3 === 0) K.toast?.("🪑 " + L("정류장 의자에 앉아 기다렸다. 옆 사람이 \"이거 학생이 만든 거라며?\" 한다.", "You wait sitting on the stop bench. Someone says, \"Heard a student got this put in?\""));
      }
      save();
    });
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 4) return; tick = 0;
      if (S.step === "wait" && d() >= S.buildDay) build();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.step === "sign") return { ic: "🪑", color: "#a3825c", t: L("정류장 의자 서명", "Bus stop bench petition"), m: S.signs >= NEED ? L("평일 9~18시 둔산 시청 쪽 민원 창구", "Weekdays 09:00-18:00, Dunsan city hall desk") : L(`${place(S.stop)} 오가는 버스 타기 (${S.signs}/${NEED})`, `Ride buses to or from ${place(S.stop)} (${S.signs}/${NEED})`), go: () => open(), later: S.signs < NEED };
      if (S.step === "wait") return { ic: "🪑", color: "#a3825c", t: L("정류장 의자 기다리는 중", "Waiting for the bench"), m: L(`D-${Math.max(0, S.buildDay - d())}`, `D-${Math.max(0, S.buildDay - d())}`), go: () => open(), later: true };
      return null;
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stoppetition"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🪑 우리 정류장에 의자 하나", "🪑 A bench for our bus stop")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      const parts = [];
      if (msg) { const m = el("p", "say", msg); m.id = "stoppetition-say"; parts.push(m); }
      if (S.step === "none") parts.push(el("p", null, L("버스를 자주 타다 보면 고치고 싶은 정류장이 생겨요.", "Ride the bus enough and you'll find a stop worth fixing.")));
      else if (S.step === "sign") {
        parts.push(el("p", null, L(`${place(S.stop)} 정류장 의자 서명 ${S.signs}/${NEED}. 그 동네를 오가는 버스를 타면 같이 기다리는 사람들이 서명해 줘요.`, `${place(S.stop)} stop bench: ${S.signs}/${NEED} signatures. Ride buses to or from there and fellow riders will sign.`)));
        const fs = friends().filter(id => !S.friends.includes(id));
        if (S.friends.length < 3) fs.slice(0, 6).forEach(id => { const b = btn(L(`✍️ 서명 부탁: ${nm(id)}`, `✍️ Ask ${nm(id)} to sign`), () => { sign(id); open(L(`${nm(id)}: "당연하지. 나도 거기서 타 봤어."`, `${nm(id)}: "Of course. I've waited there too."`)); }); b.dataset.friend = id; parts.push(b); });
        if (S.signs >= NEED) {
          if (!nearHall()) parts.push(el("p", null, L("서명지를 들고 둔산 시청 쪽 민원 창구로 가요.", "Take the sheet to the Dunsan city hall desk.")));
          else if (!hallOpen()) parts.push(el("p", null, L("민원 창구는 평일 9~18시에 열어요.", "The desk is open weekdays 09:00-18:00.")));
          else {
            parts.push(el("p", null, L("민원 창구 담당자: \"요청 내용을 한 줄로 써 주세요.\"", "The clerk: \"Please write your request in a line or two.\"")));
            const order = [0, 1, 2].sort((a, b) => mix(`${S.tries}:${a}`) - mix(`${S.tries}:${b}`));
            order.forEach(i => { const b = btn(P(WRITE[i][0]), () => { const r = submit(i); open(r ? r.react : null); }); b.dataset.write = i; parts.push(b); });
          }
        }
      } else if (S.step === "wait") parts.push(el("p", null, L(`민원이 받아들여졌어요. ${place(S.stop)} 정류장 의자까지 D-${Math.max(0, S.buildDay - d())}.`, `Petition accepted. Bench at ${place(S.stop)} in ${Math.max(0, S.buildDay - d())} days.`)));
      else parts.push(el("p", null, L(`${place(S.stop)} 정류장엔 이제 의자가 있다. 버스를 기다리는 시간이 조금 덜 길다.`, `The ${place(S.stop)} stop has a bench now. Waiting feels a little shorter.`)));
      frame(parts);
    }
    K.stopPetition = { open, start, sign, submit, get state() { return S; } };
  });
})();
