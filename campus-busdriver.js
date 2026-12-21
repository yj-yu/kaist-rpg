/* campus-busdriver.js: 🚌 단골 버스 기사님. 시내버스를 탈 때마다(busRide mode bus) 같은 기사님을 만나는 날이 있다. 두 번 탈 때마다 이야기 한 장(모두 다섯 장).
   - 장마다 대답 둘. 기사님은 지어낸 인물('오 기사님', 실존 인물 아님).
   - 넷째 장에서 다음 달 정년 퇴직 이야기를 듣고, 다섯째 장 전에 캠퍼스 사람 셋에게 말 걸어(pedTalk) 감사 롤링페이퍼를 모은다.
   - 다섯째 장: 마지막 운행 날 버스에서 롤링페이퍼를 건넨다. XP 150, 가방에 기사님 모자 배지(장식 아님, 보면 힘 남).
   이벤트 busDriver {ch, pick}, busDriverDone {warm}
   API: KRPG.busDriver = {state, show(ch), pick(i), sign()}  저장 "kaist.busdriver.v1"  끄기 ?busdriver=0, 시험 ?drivernow=1(탈 때마다 한 장) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]busdriver=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.busdriver.v1", NOW = /[?&]drivernow=1\b/.test(location.search);
  let S = { rides: 0, ch: 0, warm: 0, sign: 0, done: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 장: [글, [대답, 기사님 말, 따뜻함]...]
  const CH = [
    [["교통카드를 찍자 '잔액이 부족합니다'. 뒤에 줄이 길다. 기사님이 손을 휘휘 젓는다. \"학생, 그냥 타. 다음에 두 번 찍어.\"", "Your card beeps: 'Insufficient balance.' A line behind you. The driver waves you on. \"Just get on, student. Tap twice next time.\""],
      [[["\"꼭 두 번 찍을게요!\"", "\"I'll tap twice, promise!\""], ["\"그래, 그 말 믿는다.\" 백미러로 웃는 눈이 보인다.", "\"I'll hold you to it.\" You see smiling eyes in the mirror."], 1], [["꾸벅 인사하고 맨 뒷자리로", "Bow and head to the back"], ["기사님이 고개를 한 번 끄덕였다.", "The driver gives a single nod."], 0]]],
    [["\"학생 카이스트 다니지? 우리 손주가 과학고 간다고 난리야. 거기 연못에 오리 있다며?\"", "\"You're at KAIST, right? My grandkid's dead set on science high school. There are ducks in the pond there?\""],
      [[["\"여섯 마리요. 손주랑 꼭 놀러 오세요\"", "\"Six of them. Bring your grandkid to visit!\""], ["\"여섯 마리! 손주한테 자랑해야겠네.\"", "\"Six! I'm telling my grandkid.\""], 1], [["\"오리보다 거위가 더 무서워요\"", "\"The geese are scarier than the ducks\""], ["\"하하, 거위 조심하라고 일러둬야겠다.\"", "\"Ha! I'll warn the kid about the geese.\""], 1]]],
    [["창밖에 비가 쏟아진다. 내리려는데 기사님이 운전석 옆 비닐우산을 내민다. \"잃어버린 물건 칸에 석 달째 있던 거야. 가져가.\"", "Rain pours outside. As you get off, the driver hands you a plastic umbrella. \"It's been in lost-and-found for three months. Take it.\""],
      [[["고맙게 받아 쓰기", "Gratefully take it"], ["\"감기 걸리지 마라.\" 문이 닫힌다.", "\"Don't catch a cold.\" The doors close."], 1], [["\"다음 사람 쓰게 두세요\" 하고 뛰어가기", "\"Keep it for someone else\" and run for it"], ["\"허허, 젊다.\" 웃음소리가 빗소리에 섞인다.", "\"Ha, youth.\" The laugh mixes with the rain."], 0]]],
    [["신호 대기 중 기사님이 혼잣말처럼 말한다. \"다음 달이면 정년이야. 이 노선만 이십 년 돌았는데.\"", "At a red light, Driver Oh says, half aloud, \"I retire next month. Twenty years on this one route.\""],
      [[["\"마지막 날 꼭 탈게요\"", "\"I'll ride on your last day\""], ["\"그럼 그날은 제일 살살 몰아야겠네.\"", "\"Then I'll drive extra gently that day.\""], 1], [["\"그동안 고생 많으셨어요\"", "\"Thank you for all those years\""], ["기사님이 대답 대신 경적을 짧게 한 번 울렸다.", "Instead of answering, Driver Oh gives a short tap on the horn."], 1]]],
    [["마지막 운행 날. 운전석 옆에 작은 꽃다발이 벌써 하나 놓여 있다. 롤링페이퍼를 건넨다.", "Driver Oh's last shift. A small bouquet already sits by the driver's seat. You hand over the rolling paper."],
      [[["\"이 노선 단골들이 쓴 거예요\"", "\"From the regulars on this route\""], ["", ""], 1], [["말없이 건네고 고개 숙이기", "Hand it over with a silent bow"], ["", ""], 1]]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    let dialog = null, open = -1;
    function frame(parts, close = true) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "busdriver"; document.body.append(dialog); }
      if (close) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🚌 오 기사님", "🚌 Driver Oh"));
    const ready = () => S.ch < 4 || (S.ch === 4 && S.sign >= 3);
    function show(ch) {
      if (ch !== S.ch || S.done || !CH[ch]) return null;
      open = ch; const c = CH[ch];
      const parts = [title(), el("p", "sub", L(`${ch + 1}장`, `Chapter ${ch + 1}`)), el("p", null, P(c[0]))];
      c[1].forEach((o, i) => { const b = btn(P(o[0]), () => { const r = pick(i); if (r) after(r); }); b.dataset.drv = i; b.style.cssText += ";display:block;width:100%;text-align:left;margin:4px 0"; parts.push(b); });
      frame(parts, false); return ch;
    }
    function pick(i) {
      const c = CH[open]; if (!c || open !== S.ch || !c[1][i]) return null;
      const ch = open, o = c[1][i]; open = -1;
      S.warm += o[2]; S.ch++; save();
      K.rpg?.addXP?.(20, L("오 기사님", "Driver Oh"));
      K.emit("busDriver", { ch, pick: i });
      if (ch === 4) { S.done = 1; save(); K.rpg?.addXP?.(150, L("기사님의 마지막 운행", "Driver Oh's last shift")); reg(); K.bag?.add?.("driverpin", 1); K.emit("busDriverDone", { warm: S.warm }); }
      return { ch, o };
    }
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.driverpin) K.bag.ITEMS.driverpin = { ic: "🎖️", n: ["기사님 모자 배지", "Driver's cap pin"], price: 0, buff: 30, d: ["오 기사님이 준 배지. 보면 30분 동안 XP +10%", "A pin from Driver Oh. +10% XP for 30 min"] }; };
    setTimeout(reg, 0);
    function after(r) {
      if (r.ch === 4) {
        const h3 = el("h3", null, L("🚌 마지막 종점", "🚌 The last stop")); h3.id = "driver-done";
        return frame([title(), h3, el("p", null, L(`기사님이 롤링페이퍼를 한참 읽는다. 종점에서 시동을 끄고 모자에 달린 배지를 떼어 준다. "이십 년 동안 받은 것 중에 이게 제일이다. 학생, 공부 열심히 하고, 카드 잔액은 늘 넉넉히."`, `Driver Oh reads the rolling paper for a long time. At the last stop the engine goes off and the badge comes off the cap. "Best thing I've gotten in twenty years. Study hard, student, and keep your card topped up."`)), el("p", "sub", L(`XP +150, 가방에 🎖️ 기사님 모자 배지` + (S.warm >= 4 ? ". 기사님이 처음 만난 날을 기억하고 있었다." : ""), `+150 XP, 🎖️ Driver's cap pin in your bag` + (S.warm >= 4 ? ". Driver Oh remembered the day you first met." : "")))]);
      }
      const parts = [title(), el("p", null, P(r.o[1]))];
      if (r.ch === 3) parts.push(el("p", "say", L("📝 캠퍼스에서 사람 셋에게 말을 걸어 기사님께 드릴 롤링페이퍼를 모아요. 그다음 버스를 타면 마지막 운행이에요.", "📝 Talk to three people on campus to fill a rolling paper for Driver Oh. Your next bus ride after that is the last shift.")));
      frame(parts);
    }
    function sign() { if (S.ch !== 4 || S.done || S.sign >= 3) return false; S.sign++; save(); K.toast?.(L(`📝 롤링페이퍼 ${S.sign}/3: "기사님 덕분에 지각 안 했어요!"`, `📝 Rolling paper ${S.sign}/3: "Thanks to you I was never late!"`)); return true; }
    K.on("pedTalk", () => sign());
    K.on("busRide", e => {
      if (e?.mode !== "bus" || S.done) return;
      S.rides++; save();
      if (!ready()) return;
      if (!NOW && S.rides % 2) return;
      setTimeout(() => { if (!document.querySelector("dialog[open]")) show(S.ch); else setTimeout(() => show(S.ch), 2500); }, 900);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || S.ch < 4) return null;
      return S.sign < 3 ? { ic: "📝", color: "#5a8ac8", t: L("기사님 롤링페이퍼", "Rolling paper for Driver Oh"), m: L(`캠퍼스 사람에게 말 걸기 ${S.sign}/3`, `Talk to people on campus ${S.sign}/3`) } : { ic: "🚌", color: "#5a8ac8", t: L("기사님의 마지막 운행", "Driver Oh's last shift"), m: L("시내버스를 한 번 타요", "Ride a city bus once"), go: () => K.transit?.open?.() };
    });
    K.busDriver = { show, pick, sign, get state() { return S; } };
  });
})();
