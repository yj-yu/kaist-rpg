/* campus-softghost.js: 👻 하나도 안 무서운 괴담. '괴담 동아리 회장'(ghostclub)과 친한 사이(우정 2단계)가 되고 열이레가 지나면, 회장이 "너한테는 안 무서운 얘기를 할 수 있어"라며 동아리 괴담의 밤에 낼 '안 무서운 괴담'을 같이 쓰자고 한다. 한 번만.
   - 1단계 쓰기(아무 때나): 캠퍼스 괴담 하나를 고르고, 무서운 대목 셋마다 뒤집는 문장(따뜻한, 웃긴, 그대로 무서운) 중 하나를 고른다.
   - 2단계 낭독: 쓴 날 뒤 첫 금요일 21~23시, 태울관(N13) 카드 단추나 캠퍼스. 따뜻하게 뒤집은 대목 수만큼 객석 반응이 좋아진다.
     회장 우정 +4(따뜻한 대목 둘 이상 +1, 셋이면 +1 더). 대본 한 부(가방).
   이벤트 softGhost {step: ask|write|read, warm, tale}  why "softghost"
   API: KRPG.softGhost = {open(), offer(), write(tale, picks), read(), readDay(), TALES, state}  저장 "kaist.softghost.v1"  끄기 ?softghost=0, 시험 ?softghostany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]softghost=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.softghost.v1", ANY = /[?&]softghostany=1\b/.test(location.search), WHO = "ghostclub", CODE = "N13";
  // 괴담: 제목, 대목 셋 [무서운 문장, 뒤집기 셋(0 따뜻한, 1 웃긴, 2 무서운)]
  const TALES = [
    [["새벽 세 시의 도서관 발소리", "Footsteps in the library at 3 a.m."], [
      [["아무도 없는 열람실에서 발소리가 다가온다.", "Footsteps approach in the empty reading room."], [["발소리는 졸던 내 어깨에 담요를 덮어 주고 멀어진다.", "The footsteps drape a blanket on my dozing shoulders and walk away."], ["발소리의 주인은 반납 기한을 넘긴 책이었다. 스스로 걸어 돌아온 것.", "The footsteps belonged to an overdue book. It walked itself back."], ["발소리가 내 바로 뒤에서 멈춘다.", "The footsteps stop right behind me."]]],
      [["책장 사이로 하얀 손이 보인다.", "A pale hand appears between the shelves."], [["손이 떨어진 내 볼펜을 주워 책상에 올려 둔다.", "The hand picks up my dropped pen and sets it on the desk."], ["손은 '정숙' 팻말을 들고 있었다.", "The hand was holding a 'Quiet please' sign."], ["손가락이 하나씩 나를 향해 접힌다.", "The fingers curl toward me one by one."]]],
      [["불이 꺼지고, 이름을 부르는 목소리.", "The lights go out, and a voice calls my name."], [["\"자리 맡아 둘게. 내일도 와.\"", "\"I'll save your seat. Come again tomorrow.\""], ["\"학번 끝자리가 홀수인 분, 대출증 두고 가셨어요.\"", "\"Whoever's ID ends in an odd number, you left your library card.\""], ["목소리가 이번엔 귀 바로 옆에서 부른다.", "This time the voice calls right next to my ear."]]]
    ]],
    [["오리연못에 비치는 다른 얼굴", "The other face in the duck pond"], [
      [["연못에 비친 얼굴이 나보다 한 박자 늦게 움직인다.", "My reflection in the pond moves one beat late."], [["알고 보니 연못 속의 나는 천천히 쉬는 법을 아는 나였다.", "Turns out the me in the pond knows how to slow down."], ["거위가 그 얼굴을 먼저 쪼았다. 거위가 이겼다.", "A goose pecked that face first. The goose won."], ["비친 얼굴이 먼저 웃는다.", "The reflection smiles first."]]],
      [["물속에서 무언가 손짓한다.", "Something beckons from under the water."], [["잉어 한 마리가 '밥은 먹었냐'는 듯 입을 뻐끔거린다.", "A carp opens and closes its mouth as if asking 'have you eaten?'"], ["손짓한 건 누가 빠뜨린 장갑 한 짝. 엄지가 '좋아요'를 하고 있다.", "It was a lost glove, thumb up in a 'like.'"], ["손짓이 점점 빨라진다.", "The beckoning gets faster."]]],
      [["자정, 물 위에 발자국이 생긴다.", "At midnight, footprints appear on the water."], [["달빛이 지나간 자리였다. 내일 아침 다시 해가 지나갈 길.", "It was where the moonlight passed. Where the sun walks tomorrow."], ["소금쟁이 대이동. 오늘이 이삿날이래.", "A great water-strider migration. It's moving day."], ["발자국이 내 쪽으로 걸어온다.", "The footprints walk toward me."]]]
    ]]
  ];
  let S = { at: -1, tale: -1, picks: [], wroteAt: -1, done: false, warm: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 22, wd = () => K.clock?.calendar?.weekday ?? 5;
    const nm = () => K.specials?.info?.(WHO)?.name || L("괴담 동아리 회장", "the ghost story club president"), emo = () => K.specials?.info?.(WHO)?.emoji || "👻";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const wrote = () => S.wroteAt >= 0;
    const readDay = () => {
      if (!wrote()) return -1;
      const w0 = (wd() - (d() - S.wroteAt) % 7 + 7) % 7; let k = (5 - w0 + 7) % 7; if (k === 0) k = 7;
      let x = S.wroteAt + k; while (x < d() || (x === d() && h() >= 23)) x += 7; return x;
    };
    const live = () => active() && wrote() && ready() && onCampus() && (ANY || (d() === readDay() && h() >= 21 && h() < 23));
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.ghost_script) I.ghost_script = { ic: "📄", n: [`안 무서운 괴담 '${TALES[S.tale][0][0]}' 대본`, `Script: the not-scary "${TALES[S.tale][0][1]}"`], price: 0, buff: 10, d: ["괴담 동아리 회장과 같이 쓴 대본. 무서운 대목마다 내가 고친 줄이 빨간 펜으로. 들고 있으면 10분 동안 XP +10%.", "The script you wrote with the ghost club president. Every scary line has your fix in red pen. Holding it gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"괴담의 밤에 낼 이야기, 이번엔 하나도 안 무서운 걸로 같이 써 볼래? 너한텐 그런 얘기를 할 수 있거든.\"", "\"For ghost story night, want to write one that's not scary at all, together? With you I can tell that kind of story.\""));
      K.emit("softGhost", { step: "ask" });
      return true;
    }
    function write(t, picks) {
      if (!active() || wrote() || !TALES[t] || !Array.isArray(picks) || picks.length !== 3 || picks.some(p => ![0, 1, 2].includes(p))) return null;
      S.tale = t; S.picks = picks; S.wroteAt = d(); save();
      K.bonds?.add?.(WHO, 1, "softghost");
      K.emit("softGhost", { step: "write", tale: TALES[t][0] });
      return { readDay: readDay() };
    }
    function read() {
      if (!live() || (!ANY && !onCampus())) return null;
      const warm = S.picks.filter(p => p === 0).length;
      S.done = true; S.warm = warm; save();
      reg(); K.bag?.add?.("ghost_script", 1);
      K.bonds?.add?.(WHO, 4 + (warm >= 2 ? 1 : 0) + (warm === 3 ? 1 : 0), "softghost");
      K.rpg?.addXP?.(35 + warm * 10, L("안 무서운 괴담", "A not-scary ghost story"));
      K.life?.add?.("fun", 12); K.clock?.advance?.(60);
      K.emit("softGhost", { step: "read", warm, tale: TALES[S.tale][0] });
      return { warm };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 17 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      if (!wrote()) return { ic: "👻", color: "#7e57c2", t: L("안 무서운 괴담 쓰기", "Write a not-scary ghost story"), m: L("무서운 대목 셋을 뒤집기", "Flip three scary beats"), go: () => open() };
      const left = readDay() - d();
      return { ic: "👻", color: "#7e57c2", t: L("괴담의 밤 낭독", "Read at ghost story night"), m: left > 0 ? L(`${left}일 뒤 금요일 21~23시, 태울관`, `Friday in ${left} days, 21:00-23:00, Taeul Hall`) : L("오늘 21~23시, 태울관", "Today 21:00-23:00, Taeul Hall"), go: live() ? () => open() : undefined, later: left > 0 };
    });
    let dialog = null, tsel = -1, picks = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "softghost"; document.body.append(dialog); }
      const parts = [el("h2", null, L("👻 하나도 안 무서운 괴담", "👻 A ghost story that isn't scary"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { tsel = -1; picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`'${P(TALES[S.tale][0])}', 무서운 대목 셋 가운데 ${S.warm}개를 따뜻하게 뒤집어 읽었어요.`, `"${P(TALES[S.tale][0])}": you flipped ${S.warm} of three scary beats into warm ones.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("괴담 동아리 회장과 더 친해지면 이야기를 같이 쓰자고 할지도 몰라요.", "Get closer to the ghost club president and they might ask you to co-write a story."))); return fin(); }
      if (!wrote()) {
        if (tsel < 0) {
          parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"무서운 얘기를 하는 건 무서운 게 많아서야. 이번엔 뒤집어 보자. 어떤 괴담으로 할까?\"", "\"I tell scary stories because lots of things scare me. Let's flip one this time. Which legend?\"")}`));
          TALES.forEach((t, i) => { const b = btn(`📖 ${P(t[0])}`, () => { tsel = i; picks = []; open(); }); b.dataset.tale = i; parts.push(b); });
          return fin();
        }
        const T = TALES[tsel], k = picks.length;
        if (k < 3) {
          parts.push(el("p", "sub", `${P(T[0])} (${k + 1}/3)`), el("p", "say", `🕯️ ${P(T[1][k][0])}`), el("p", null, L("다음 문장은?", "Next line?")));
          [0, 1, 2].sort((a, b) => ((a * 7 + k * 3 + tsel) % 5) - ((b * 7 + k * 3 + tsel) % 5)).forEach(i => { const b = btn(`✍️ ${P(T[1][k][1][i])}`, () => { picks = [...picks, i]; open(); }); b.dataset.flip = i; parts.push(b); });
          return fin();
        }
        const t = tsel, ps = picks; tsel = -1; picks = null; const r = write(t, ps); if (!r) return open();
        const p = el("div"); p.id = "softghost-written";
        p.append(el("p", "say", `${emo()} ${nm()}: ${L("\"다 썼다. 무서운 데가 하나도... 거의 없네. 금요일 밤 괴담의 밤에 같이 읽자.\"", "\"Done. Not a single scary part... almost. Let's read it together at Friday's ghost story night.\"")}`), el("p", "sub", L(`낭독은 ${r.readDay - d()}일 뒤 금요일 21~23시, 태울관.`, `The reading is Friday in ${r.readDay - d()} days, 21:00-23:00, Taeul Hall.`)));
        return open(p);
      }
      if (!live()) { parts.push(el("p", null, L(`괴담의 밤은 ${readDay() - d()}일 뒤 금요일 21~23시, 태울관에서.`, `Ghost story night is Friday in ${readDay() - d()} days, 21:00-23:00, Taeul Hall.`))); return fin(); }
      parts.push(el("p", null, L("촛불 하나 켜진 동아리방. 다들 무릎을 끌어안고 앉았다. 회장이 대본을 넘긴다.", "One candle in the club room. Everyone hugs their knees. The president turns to the script.")));
      const T = TALES[S.tale]; T[1].forEach((b, i) => parts.push(el("p", "sub", `🕯️ ${P(b[0])} ${P(b[1][S.picks[i]])}`)));
      const b = btn(L("📖 같이 읽기", "📖 Read it together"), () => {
        const r = read(); if (!r) return open();
        const p = el("div"); p.id = "softghost-done";
        p.append(el("p", null, r.warm >= 2 ? L("끝나자 누가 \"이게 왜 괴담이야\" 하고 웃는다. 박수가 촛불을 흔든다.", "When it ends someone laughs, \"How is this a ghost story?\" Applause makes the candle flicker.") : L("반은 웃고 반은 비명을 질렀다. 그것도 괴담의 밤답다.", "Half laughed, half screamed. Very ghost-story-night.")),
          el("p", "say", `${emo()} ${nm()}: ${L("\"처음으로 무섭지 않은 괴담을 읽었어. 생각보다 목소리가 안 떨리더라.\"", "\"First time I read a ghost story that isn't scary. My voice didn't shake as much as I thought.\"")}`));
        open(p);
      }); b.id = "softghost-read"; parts.push(b);
      fin();
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !active() || !wrote()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#softghost-card")?.remove();
      const box = el("div", "fact"); box.id = "softghost-card";
      const b = el("button", null, live() ? L("👻 괴담의 밤 들어가기", "👻 Enter ghost story night") : L("👻 괴담의 밤 날짜 보기", "👻 When is ghost story night?")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); row.before(box);
    });
    K.softGhost = { open, offer, write, read, readDay, TALES, get state() { return S; } };
  });
})();
