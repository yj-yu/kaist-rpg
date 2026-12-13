/* campus-seehome.js: 🌙 바래다주기. 밤 9시 넘어 친한 친구(우정 2단계)를 직접 만나고 나면, 시내에 사는 친구가 "우리 동네 정류장까지 같이 가 줄래?" 하고 묻는다(하루 한 번).
   - 같이 가기로 하면 그 밤(다음 날 새벽 2시까지) 친구네 동네(campus-homedinner.js home)로 버스나 도시철도를 탄다(택시 빼고).
   - 내리기 전 친구가 요즘 걱정을 하나 꺼낸다. 친구마다 바라는 대답(들어 주기, 같이 방법 찾기, 웃겨 주기)이 정해져 있다. 맞으면 우정 +5, 아니면 +2.
   - 한 번 겪은 친구는 다음에 "지난번엔 ~가 좋았나 보다" 힌트가 뜬다. 돌아오는 길은 막차 모듈(campus-lastbus.js)이 이어 받는다.
   이벤트 seeHome {id, hood, ok, style}  bonds why "seehome"
   API: KRPG.seeHome = {offer(id), accept(), decline(), arrive(to, mode), answer(i), cur(), state}  저장 "kaist.seehome.v1"  끄기 ?seehome=0, 시험 ?seehomeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]seehome=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.seehome.v1", ANY = /[?&]seehomeany=1\b/.test(location.search);
  const REMOTE = new Set(["text", "feed", "diary", "missyou", "textHelp", "seehome", "wakecall", "intro"]);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const WORRY = [
    ["요즘 전공이 나랑 안 맞는 것 같아. 다들 잘하는데 나만 제자리야.", "Lately my major doesn't feel like mine. Everyone's moving and I'm stuck."],
    ["엄마가 요즘 전화를 자꾸 짧게 끊어. 무슨 일 있는 건 아닌가 싶어.", "Mom keeps cutting our calls short. I wonder if something's wrong."],
    ["알바 사장님이 다음 달부터 시간을 줄인대. 월세 어떡하지.", "My boss is cutting my shifts next month. Not sure about rent."],
    ["동아리에서 내가 맡은 일이 너무 많아. 근데 못 한다고 말을 못 하겠어.", "I took on too much at my club and can't bring myself to say no."],
    ["친한 줄 알았던 애가 요즘 나를 피하는 것 같아.", "Someone I thought was close seems to be avoiding me."],
    ["졸업하면 뭐 하고 살지 아무것도 안 떠올라.", "I can't picture anything I'd do after graduating."]
  ];
  // 대답 셋: 0 들어 주기, 1 같이 방법 찾기, 2 웃겨 주기
  const STYLE = [["들어 주기", "Just listen"], ["같이 방법 찾기", "Work it out together"], ["웃겨 주기", "Cheer them up with a joke"]];
  const SAY = [
    ["\"응, 그랬구나.\" 말없이 끝까지 듣는다.", "\"Yeah, I see.\" You listen to the end without cutting in."],
    ["\"그럼 이번 주에 하나만 같이 해 보자.\" 할 일을 같이 쪼갠다.", "\"Let's try one small thing this week.\" You break it down together."],
    ["\"그럼 내가 대신 걱정해 줄게. 1회 500원.\" 친구가 피식 웃는다.", "\"I'll worry for you. 500 won a session.\" Your friend snorts."]
  ];
  const REACT = [
    ["\"…고마워. 말하고 나니까 좀 낫다.\"", "\"…Thanks. I feel better just saying it.\""],
    ["\"그거면 할 수 있겠다. 내일 바로 해 볼게.\"", "\"I can do that. I'll start tomorrow.\""],
    ["\"아 진짜, 너 때문에 웃었다. 별거 아닌 것 같네.\"", "\"Ugh, you made me laugh. Maybe it's not such a big deal.\""]
  ];
  let S = { cur: null, asked: -1, n: 0, good: 0, know: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, know: o.know || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const hood = id => K.friendHome?.(id) || K.homeDinner?.home?.(id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const want = id => mix("seehome:" + id) % 3;
    const night = () => ANY || h() >= 21;
    function offer(id) {
      if (S.cur || !hood(id) || K.abroad?.away?.(id)) return null;
      S.cur = { id, hood: hood(id), day: d(), step: "ask", w: mix(d() + ":w:" + id) % WORRY.length }; S.asked = d(); save();
      K.toast?.(L(`🌙 ${nm(S.cur.id)}: "늦었네… ${pname(S.cur.hood)} 우리 동네 정류장까지 같이 가 줄래?"`, `🌙 ${nm(S.cur.id)}: "It's late… walk me to my stop in ${pname(S.cur.hood)}?"`), true);
      K.refreshGoals?.(); return S.cur;
    }
    function accept() { if (S.cur?.step !== "ask") return false; S.cur.step = "ride"; save(); K.refreshGoals?.(); return true; }
    function decline() { if (S.cur?.step !== "ask") return false; S.cur = null; save(); K.refreshGoals?.(); return true; }
    const expired = c => !ANY && (d() > c.day + 1 || (d() === c.day + 1 && h() >= 2));
    function arrive(to, mode) {
      const c = S.cur; if (!c || c.step !== "ride" || to !== c.hood || mode === "taxi") return false;
      c.step = "talk"; save(); pending = true; return true;
    }
    function answer(i) {
      const c = S.cur; if (!c || c.step !== "talk" || !(i >= 0 && i < 3)) return null;
      const ok = i === want(c.id); S.cur = null; S.n++; if (ok) S.good++; S.know[c.id] = 1; S.last = { id: c.id, day: d(), ok, w: c.w }; save();
      K.bonds?.add?.(c.id, ok ? 5 : 2, "seehome");
      K.emit("seeHome", { id: c.id, hood: c.hood, ok, style: i });
      K.refreshGoals?.(); return { ok, react: REACT[want(c.id)] };
    }
    let dialog = null, pending = false;
    function show(msg) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "seehome"; document.body.append(dialog); }
      const c = S.cur, parts = [el("h2", null, L("🌙 바래다주기", "🌙 Seeing a friend home"))];
      if (msg) for (const m of [].concat(msg)) parts.push(el("p", "say", m));
      if (c?.step === "talk") {
        parts.push(el("p", null, L(`${pname(c.hood)} 정류장이 가까워질 무렵, ${jo(nm(c.id), "이", "가")} 창밖을 보며 말을 꺼낸다.`, `As ${pname(c.hood)} gets close, ${nm(c.id)} looks out the window and speaks up.`)));
        parts.push(el("p", "say", `${nm(c.id)}: "${P(WORRY[c.w])}"`));
        if (S.know[c.id]) parts.push(el("p", null, L(`지난번엔 ${P(STYLE[want(c.id)])}가 좋았나 보다.`, `Last time, "${P(STYLE[want(c.id)])}" seemed to help.`)));
        const order = [0, 1, 2].sort((a, b) => mix(d() + ":" + c.id + a) - mix(d() + ":" + c.id + b));
        for (const i of order) { const b = btn(P(STYLE[i]), () => { const r = answer(i); show([P(SAY[i]), `${nm(c.id)}: ${P(r.react)}`, r.ok ? L("정류장에 내려 친구가 골목으로 들어갈 때까지 손을 흔들었다. 오늘 밤은 좀 가까워진 것 같다.", "You wave until they turn into the alley. Tonight brought you closer.") : L("친구가 고맙다며 들어간다. 그래도 뭔가 조금 어긋난 느낌이다.", "They thank you and head in. Something felt slightly off, though."), L("돌아가는 막차 시간을 확인하자.", "Check the last bus back.")]); }); b.dataset.style = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      } else if (c?.step === "ask") {
        parts.push(el("p", "say", L(`${nm(c.id)}: "${pname(c.hood)}까지 같이 가 줄래? 버스로 금방이야."`, `${nm(c.id)}: "Ride with me to ${pname(c.hood)}? It's quick by bus."`)));
        const r = el("div", "row"); const a = btn(L("같이 간다", "Go together"), () => { accept(); show(L(`${pname(c.hood)} 가는 버스나 지하철을 같이 타요(택시 말고).`, `Take a bus or the subway to ${pname(c.hood)} together (not a taxi).`)); }); a.dataset.go = "1";
        const n = btn(L("오늘은 여기서", "Not tonight"), () => { decline(); dialog.close(); }); n.dataset.go = "0"; r.append(a, n); parts.push(r);
      } else if (c?.step === "ride") parts.push(el("p", null, L(`${jo(nm(c.id), "과", "와")} ${pname(c.hood)} 가는 길이에요. 새벽 2시까지 버스나 지하철로.`, `Heading to ${pname(c.hood)} with ${nm(c.id)}. Bus or subway, before 2 a.m.`)));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.on("bondPts", e => {
      if (!e?.id || REMOTE.has(e.why) || (e.n || 0) <= 0 || S.cur || S.asked === d() || !night()) return;
      if ((K.bonds?.level?.(e.id) || 0) < 2) return;
      setTimeout(() => offer(e.id), ANY ? 0 : 2500);
    });
    K.on("busRide", e => arrive(e?.to, e?.mode));
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      if (S.cur && S.cur.step !== "talk" && expired(S.cur)) { if (S.cur.step === "ride") K.toast?.(L(`🌙 ${nm(S.cur.id)}: "어제 혼자 잘 들어왔어. 다음엔 꼭 같이 가자."`, `🌙 ${nm(S.cur.id)}: "Got home fine on my own. Next time, come with me."`)); S.cur = null; save(); K.refreshGoals?.(); }
      if (pending && !document.querySelector("dialog[open]:not(#seehome)")) { pending = false; show(); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      return { urgent: true, ic: "🌙", color: "#8f9bd8", t: L("바래다주기", "See a friend home"), m: c.step === "ask" ? L(`${jo(nm(c.id), "이", "가")} 같이 가 달래요`, `${nm(c.id)} asked you to come along`) : L(`${jo(nm(c.id), "과", "와")} ${pname(c.hood)}까지 버스나 지하철`, `Bus or subway to ${pname(c.hood)} with ${nm(c.id)}`), go: () => show() };
    });
    K.seeHome = { offer, accept, decline, arrive, answer, open: () => show(), want, cur: () => S.cur, get state() { return S; } };
  });
})();
