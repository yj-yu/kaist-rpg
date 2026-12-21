/* campus-cinemasign.js: 🪜 극장 간판의 마지막 그림. 은행동 옛 극장에서 사십 년 손으로 영화 간판을 그린 화가 할아버지(지어낸 인물)가 극장 문 닫기 전 마지막 간판을 그리는 시내 이야기 다섯 장.
   - 버스로 원도심(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 사다리 위 화가, 2장 페인트 색 맞추기, 3장 마지막 간판 소재(친구 부탁), 4장 비 오는 날, 5장 간판 공개.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 sign_brush(간판 붓, 버프).
   이벤트 cinemaSign {step, good, done, warm}
   API: KRPG.cinemaSign = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.cinemasign.v1"  끄기 ?cinemasign=0, 시험 ?cinemasignany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cinemasign=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.cinemasign.v1", ANY = /[?&]cinemasignany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 골목 끝 옛 극장. 사다리 위에서 할아버지가 커다란 붓으로 배우 얼굴을 그리고 있다. 간판 아래 종이 한 장. '이달 말 영업 종료. 그동안 고마웠습니다.'", "An old cinema at the end of an Eunhaeng-dong alley. Up a ladder, a grandpa paints a giant actor's face with a broad brush. A sheet of paper below the sign: 'Closing at the end of the month. Thank you for everything.'"],
      [[["사다리를 붙잡아 드린다", "Hold the ladder steady for them"], 1, ["할아버지가 내려다보며 웃는다. \"사십 년 동안 사다리 잡아 준 사람은 우리 짝꿍이랑 학생뿐이네.\"", "Grandpa looks down and grins. \"In forty years, only my partner and you have held this ladder.\""]],
       [["간판이 손으로 그린 거냐고 묻는다", "Ask if the sign is really hand-painted"], 1, ["\"요샌 다 인쇄지. 이 동네에 손 간판은 이게 마지막이야.\"", "\"Everything's printed now. This is the last hand-painted sign in the neighborhood.\""]],
       [["사진 한 장 찍고 지나간다", "Snap a photo and keep walking"], 0, ["사진 속 간판은 반쯤 그려진 얼굴이다. 눈이 아직 없다.", "In the photo the sign is a half-finished face. No eyes yet."]]]],
    [["할아버지가 페인트 통을 늘어놓는다. \"마지막 간판은 영화 말고 다른 걸 그리고 싶어. 근데 색부터 맞춰야지. 저녁 햇빛에 보일 색으로.\"", "Grandpa lines up paint cans. \"For the last sign, I want to paint something other than a movie. But colors first. Ones that show in evening light.\""],
      [[["해 질 녘에 간판 앞에서 색을 같이 본다", "Check the colors in front of the sign at dusk"], 1, ["노을이 들자 파랑이 보라로 바뀐다. 할아버지가 무릎을 친다. \"파랑을 한 숟갈 줄여야겠네.\"", "At sunset the blue turns purple. Grandpa slaps their knee. \"One spoon less blue, then.\""]],
       [["휴대폰 색상표로 맞추자고 한다", "Suggest matching with a phone color picker"], 0, ["\"화면 색이랑 벽 색은 달라.\" 할아버지가 손가락으로 붓끝을 문지른다.", "\"Screen color and wall color aren't the same.\" Grandpa rubs the brush tip with a finger."]],
       [["옛날 간판 사진첩을 보여 달라고 한다", "Ask to see their album of old signs"], 1, ["누렇게 바랜 사진 수백 장. 1980년대 간판의 빨강이 지금도 선명하다. \"이 빨강은 내 비법이야.\"", "Hundreds of yellowed photos. The red on the 1980s signs is still vivid. \"That red is my secret.\""]]]],
    [["\"마지막 간판엔 이 극장에 온 사람들을 그리고 싶어. 근데 얼굴이 하나도 생각이 안 나. 다 어두운 데서 봤거든.\" 할아버지가 웃는다.", "\"For the last sign I want to paint the people who came to this cinema. But I can't recall a single face. I only ever saw them in the dark.\" Grandpa laughs."],
      [[["골목 가게 사장님들께 극장 추억을 여쭌다", "Ask the alley shop owners for their cinema memories"], 1, ["떡볶이집 사장님은 첫 데이트, 철물점 할머니는 아이 손 잡고 본 만화 영화. 수첩이 금방 찬다.", "The tteokbokki owner remembers a first date; the hardware store grandma, a cartoon they watched holding their kid's hand. Your notebook fills fast."]],
       ["friend", 1, ["친구가 동네 단톡방에 '옛 극장 앞에서 찍은 사진 있으세요?' 하고 올린다. 이틀 만에 사진 마흔 장. 할아버지가 한 장 한 장 확대경으로 본다.", "Your friend posts in the neighborhood chat: 'Any old photos in front of the cinema?' Forty photos in two days. Grandpa studies each one with a magnifier."]],
       [["유명한 배우 얼굴을 그리자고 한다", "Suggest painting a famous actor instead"], 0, ["\"배우는 사십 년 그렸어. 마지막은 관객 차례야.\"", "\"I painted actors for forty years. The last one is the audience's turn.\""]]]],
    [["간판을 절반쯤 그렸을 때 장대비가 쏟아진다. 마르지 않은 페인트가 흘러내리기 시작한다.", "Halfway through the sign, a downpour hits. The wet paint starts to run."],
      [[["극장 창고 비닐을 꺼내 간판을 덮는다", "Grab plastic sheeting from the storeroom and cover the sign"], 1, ["둘이 흠뻑 젖은 채 비닐 끝을 테이프로 붙인다. 할아버지가 젖은 머리를 털며 웃는다. \"영화보다 낫네.\"", "Soaked, you two tape down the edges. Grandpa shakes out their wet hair and laughs. \"Better than a movie.\""]],
       [["흐른 자국을 그대로 살리자고 한다", "Suggest keeping the drips as part of the art"], 1, ["할아버지가 흐른 파랑을 한참 본다. \"비 오는 날 극장 앞이네. 이거 그대로 두자.\"", "Grandpa studies the running blue for a long while. \"A rainy day outside the cinema. Let's leave it.\""]],
       [["비 그치면 다시 오겠다며 간다", "Say you'll come back after the rain"], 0, ["다음 날 와 보니 할아버지 혼자 흘러내린 얼굴을 다시 칠하고 있다.", "Next day you find them alone, repainting the faces that ran."]]]],
    [["극장 마지막 날 저녁. 천을 걷자 간판 가득 동네 사람들 얼굴이 나타난다. 떡볶이집 사장님, 철물점 할머니, 그리고 구석에 사다리를 잡은 학생 하나.", "The cinema's last evening. The cloth comes off: the sign is full of neighborhood faces. The tteokbokki owner, the hardware store grandma, and in the corner, a student holding a ladder."],
      [[["간판 앞에서 동네 사람들과 단체 사진을 찍는다", "Take a group photo with the neighbors under the sign"], 1, ["\"하나, 둘!\" 간판 속 얼굴과 간판 앞 얼굴이 나란하다. 할아버지가 붓 한 자루를 건넨다. \"학생 몫. 나는 이제 붓 놓을 거야.\"", "\"One, two!\" Faces on the sign and faces in front line up. Grandpa hands you a brush. \"Yours. I'm putting mine down.\""]],
       [["간판을 떼지 말고 남겨 달라고 구청에 편지를 쓴다", "Write to the district office asking to keep the sign up"], 1, ["며칠 뒤 답장이 온다. '골목 문화 자료로 그 자리에 보존합니다.' 할아버지가 편지를 액자에 넣는다.", "A reply comes days later: 'It will be preserved in place as part of the alley's heritage.' Grandpa frames the letter."]],
       [["마지막 상영 영화표만 사 간다", "Just buy a ticket for the last screening"], 0, ["상영관 맨 뒷줄에서 영화를 본다. 엔딩 크레디트가 끝나도 아무도 일어나지 않는다.", "You watch from the back row. Long after the credits, nobody gets up."]]]]
  ];
  const N = STEPS.length;
  let S = { step: 0, warm: 0, day: -1, ready: false, done: 0, friend: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sign_brush) K.bag.ITEMS.sign_brush = { ic: "🖌️", n: ["간판 붓", "Sign painter's brush"], price: 0, buff: 10, d: ["은행동 극장 간판 화가가 준 붓. 들고 있으면 10분 동안 XP +10%.", "A brush from the Eunhaeng-dong cinema sign painter. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("cinemasign1:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("cinemasign2:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪜 은행동 옛 극장 간판 앞에 사다리가 서 있다.", "🪜 A ladder leans against the old Eunhaeng-dong cinema sign."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "cinemasign"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("sign_brush", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("극장 간판의 마지막 그림", "The cinema sign's last painting"));
      if (good) K.life?.add?.("social", 8);
      K.emit("cinemasign", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪜", color: "#c94a4a", t: L("극장 간판의 마지막 그림", "The cinema sign's last painting"), m: L(`${S.step + 1}/${N}장, 원도심`, `Chapter ${S.step + 1}/${N}, old downtown`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cinemasign"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, "🪜 " + L("극장 간판의 마지막 그림", "The cinema sign's last painting"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 옛 극장 간판에 동네 사람들 얼굴이 그대로 남아 있다.", "The neighborhood's faces remain on the old Eunhaeng-dong cinema sign."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 원도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to old downtown and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("cinemasign3:" + S.step + a) - mix("cinemasign3:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "cinemasign-done";
            p.append(el("p", null, res.gift ? L("간판 붓을 가방에 넣었다. 붓끝에 그 빨강이 조금 남아 있다.", "You tuck the brush into your bag. A trace of that red is still on the tip.") : L("극장 간판 아래로 사람들이 사진을 찍으러 모인다.", "People gather under the cinema sign to take photos.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.cinemaSign = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
