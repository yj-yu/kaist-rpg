/* campus-dogwalk.js: 🐕 호숫가 강아지 산책 알바. 도안 관저 동네(260m)에서 평일 17~20시, 하루 한 번. 이웃 강아지 셋 가운데 그날 한 마리(지어낸 강아지)를 맡아 호숫가를 한 바퀴 돈다.
   - 산책 중 일 셋(다섯 가운데 날마다 섞음): 고양이 발견, 다른 강아지, 볼일, 물웅덩이, 만져 보고 싶은 아이. 고를 것 셋 가운데 알맞은 것 하나.
     다른 강아지 만났을 때는 그날 강아지 성격(순둥이, 겁쟁이, 개구쟁이)에 따라 답이 다르다.
   - 12,000원에 맞힌 일마다 2,000원. 셋 다 맞히면 주인이 간식 봉투(가방)를 준다(처음 한 번). 칭호.
   이벤트 dogWalk {dog, score, pay, n}
   API: KRPG.dogWalk = {open(), walk(picks), today(), state}  저장 "kaist.dogwalk.v1"  끄기 ?dogwalk=0, 시험 ?dogany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dogwalk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.dogwalk.v1", ANY = /[?&]dogany=1\b/.test(location.search), PLACE = "doan-gwanjeo", BASE = 12000, PER = 2000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const DOGS = {
    gentle: ["🐶", ["1203호 순둥이 백구 '몽이'", "Mongi, the gentle white dog from unit 1203"], ["꼬리를 천천히 흔들며 아무나 좋아한다.", "Wags slowly and likes everyone."]],
    shy: ["🐕", ["707호 겁 많은 푸들 '솜이'", "Somi, the timid poodle from unit 707"], ["낯선 소리만 나도 다리 뒤로 숨는다.", "Hides behind your legs at any strange sound."]],
    rascal: ["🦮", ["301호 개구쟁이 진돗개 '번개'", "Beongae, the mischievous Jindo from unit 301"], ["줄을 잡자마자 앞으로 튀어 나간다.", "Bolts forward the moment you take the leash."]]
  };
  // 일: 아이콘, 상황, 고를 것 셋, 정답(문자열 또는 강아지별 표), 맞을 때
  const EVENTS = [
    ["🐈", ["수풀에서 고양이가 튀어나왔다. 강아지가 몸을 낮춘다.", "A cat darts out of the bushes. The dog crouches."], [["목줄을 짧게 잡고 멈춰 기다리기", "Shorten the leash and wait"], ["같이 쫓아가기", "Chase it together"], ["목줄을 놓기", "Let go of the leash"]], 0, ["고양이가 사라질 때까지 기다렸다. 강아지가 다시 꼬리를 흔든다.", "You waited until the cat was gone. The dog wags again."]],
    ["🐩", ["맞은편에서 다른 강아지가 산책 온다.", "Another dog is coming the other way."], [["주인에게 물어보고 인사시키기", "Ask the owner, then let them say hi"], ["길을 건너 멀리 돌아가기", "Cross the street and go around"], ["간식으로 시선 돌리기", "Distract with a treat"]], { gentle: 0, shy: 1, rascal: 2 }, ["딱 맞는 판단이었다. 산책이 매끄럽게 이어진다.", "Exactly the right call. The walk carries on smoothly."]],
    ["💩", ["강아지가 잔디에 볼일을 봤다.", "The dog does its business on the grass."], [["봉투로 치우고 쓰레기통에", "Bag it and bin it"], ["못 본 척 지나가기", "Pretend you didn't see"], ["흙으로 덮기", "Cover it with dirt"]], 0, ["지나가던 어르신이 \"요즘 학생들 착하네\" 한다.", "A passing elder says, \"Young people these days are so good.\""]],
    ["💧", ["산책길에 커다란 물웅덩이가 있다. 강아지가 신나 한다.", "A huge puddle on the path. The dog is thrilled."], [["웅덩이를 돌아가기", "Walk around it"], ["그냥 첨벙첨벙", "Splash right through"], ["강아지를 안고 건너기", "Carry the dog across"]], 0, ["발이 깨끗한 채로 돌아가면 주인이 좋아할 거다.", "The owner will be glad to get the dog back with clean paws."]],
    ["🧒", ["꼬마가 \"만져 봐도 돼요?\" 하며 다가온다.", "A little kid comes up: \"Can I pet it?\""], [["천천히, 손등부터 냄새 맡게 하기", "Slowly, let it sniff the back of their hand first"], ["\"안 돼!\" 하고 피하기", "Say \"No!\" and pull away"], ["번쩍 들어서 안겨 주기", "Lift the dog into the kid's arms"]], 0, ["꼬마가 강아지 머리를 쓰다듬고 활짝 웃는다.", "The kid pats the dog's head and beams."]]
  ];
  const MISS = ["조금 허둥댔다. 다음엔 더 잘할 수 있을 거다.", "A bit of a fumble. Next time will go better."];
  let S = { day: -1, n: 0, perfect: 0, treat: 0, earned: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 18, wd = () => K.clock?.calendar?.weekday ?? 2;
    const openNow = () => ANY || (wd() >= 1 && wd() <= 5 && h() >= 17 && h() < 20);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const today = () => { const dog = Object.keys(DOGS)[mix(d() + ":dog") % 3]; const ev = EVENTS.map((_, i) => i).sort((a, b) => mix(d() + ":dwe:" + a) - mix(d() + ":dwe:" + b)).slice(0, 3); return { dog, ev }; };
    const answer = (i, dog) => { const a = EVENTS[i][3]; return typeof a === "number" ? a : a[dog]; };
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.dog_treats) K.bag.ITEMS.dog_treats = { ic: "🦴", n: ["강아지 간식 봉투", "Bag of dog treats"], price: 0, buff: 10, d: ["주인이 고맙다며 준 봉투. 동네 강아지들이 알아본다. 보면 10분 동안 XP +10%.", "A thank-you from the owner. Neighborhood dogs recognize it. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function walk(picks) {
      if (S.day === d() || !openNow() || !near() || !Array.isArray(picks) || picks.length !== 3) return null;
      const t = today(), hits = t.ev.map((i, k) => picks[k] === answer(i, t.dog)), score = hits.filter(Boolean).length, pay = BASE + score * PER;
      S.day = d(); S.n++; S.earned += pay; if (score === 3) S.perfect++;
      let treat = false; if (score === 3 && !S.treat) { S.treat = 1; treat = true; reg(); K.bag?.add?.("dog_treats", 1); }
      save();
      K.wallet?.earn?.(pay, L("강아지 산책 알바", "Dog-walking gig"));
      K.life?.add?.("energy", -12); K.life?.add?.("fun", 12); K.clock?.advance?.(60);
      K.rpg?.addXP?.(20 + score * 8, L("강아지 산책", "Dog walk"));
      K.emit("dogWalk", { dog: t.dog, score, pay, n: S.n });
      return { score, pay, hits, treat, t };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.day === d() || !openNow() || (!ANY && mix(d() + ":dwg") % 3 !== 0)) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🐕", color: "#dda15e", t: L("호숫가 강아지 산책 알바", "Lakeside dog-walking gig"), m: L(`${pname()} 아파트, 평일 17~20시`, `Apartments in ${pname()}, weekdays 17:00-20:00`), x: q?.x, z: q?.z, place: pname(), later: true };
    });
    let dialog = null, picks = [];
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dogwalk"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🐕 호숫가 강아지 산책", "🐕 Lakeside dog walk"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.n) parts.push(el("p", "sub", L(`산책 ${S.n}번, 완벽한 산책 ${S.perfect}번`, `Walks: ${S.n}, perfect walks: ${S.perfect}`)));
      if (S.day === d()) { parts.push(el("p", null, L("오늘 산책은 끝났어요. 강아지가 현관에서 꼬리를 흔든다.", "Today's walk is done. The dog wags at the door."))); return fin(); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`${pname()} 호숫가 아파트에서 평일 17~20시에 열어요.`, `Open this at the lakeside apartments in ${pname()}, weekdays 17:00-20:00.`))); return fin(); }
      const t = today(), dg = DOGS[t.dog];
      if (!picks.length) parts.push(el("p", null, L(`오늘 맡은 강아지: ${dg[0]} ${P(dg[1])}. ${P(dg[2])} 산책비 ${BASE.toLocaleString()}원, 잘 해내면 더.`, `Today's dog: ${dg[0]} ${P(dg[1])}. ${P(dg[2])} ${BASE.toLocaleString()} won, more if it goes well.`)));
      const ev = EVENTS[t.ev[picks.length]];
      parts.push(el("p", "sub", L(`산책 ${picks.length + 1}/3`, `Walk ${picks.length + 1}/3`)), el("p", "say", `${ev[0]} ${P(ev[1])}`));
      const sh = mix(d() + ":dwo:" + picks.length) % 3;
      for (let j = 0; j < 3; j++) { const k = (j + sh) % 3; const b = btn(P(ev[2][k]), () => {
        picks = [...picks, k]; if (picks.length < 3) return open();
        const ps = picks; picks = []; const r = walk(ps); if (!r) return open();
        const p = el("div"); p.id = "dogwalk-done";
        r.t.ev.forEach((i, n) => p.append(el("p", r.hits[n] ? "say" : "sub", `${EVENTS[i][0]} ${P(r.hits[n] ? EVENTS[i][4] : MISS)}`)));
        p.append(el("p", "sub", L(`산책비 ${r.pay.toLocaleString()}원.`, `Paid ${r.pay.toLocaleString()} won.`)));
        if (r.treat) p.append(el("p", "sub", L("🦴 주인이 고맙다며 간식 봉투를 건넸다.", "🦴 The owner hands you a bag of treats as thanks.")));
        open(p);
      }); b.dataset.pick = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      fin();
    }
    K.dogWalk = { open, walk, today, answer, get state() { return S; } };
  });
})();
