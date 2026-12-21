/* campus-firstbus.js: 🌅 첫차 사람들. 새벽 5~7시에 시내버스를 타면 첫차에서만 보이는 장면 하나가 나온다(하루 한 번).
   - 장면 여덟(지어낸 사람들): 환경미화원, 시장 상인, 퇴근하는 간호사, 보리차 할머니, 단어장 고등학생, 등산 모임, 제빵사, 갑천 해돋이.
   - 장면마다 고를 것 둘. 기운, 재미, 사람 욕구가 조금씩 바뀌고 안 본 장면이 먼저 나온다.
   - 다섯 장면을 보면 칭호. 여덟 장면을 다 보면 스크랩북에 한 줄.
   이벤트 firstBus {i, pick, n, all}
   API: KRPG.firstBus = {open(i), pick(j), seen(), state}  저장 "kaist.firstbus.v1"  끄기 ?firstbus=0, 시험 ?firstbusany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firstbus=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.firstbus.v1", ANY = /[?&]firstbusany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 장면: 아이콘, 글, [고를 것, 결과, 효과{energy, fun, social, item}] 둘
  const SCENES = [
    ["🧹", ["형광 조끼를 입은 환경미화원님이 타면서 기사님 이름을 부른다. 둘은 매일 이 시간에 만나는 사이다.", "A street cleaner in a hi-vis vest gets on and greets the driver by name. They meet at this hour every day."],
      [[["\"수고 많으세요\" 인사하기", "Say \"Thanks for your hard work\""], ["\"학생도 일찍 다니네.\" 미화원님이 사탕 하나를 건넨다.", "\"Up early too, huh?\" A candy lands in your hand."], { social: 8, energy: 5 }], [["창밖 깨끗한 길 바라보기", "Look out at the clean streets"], ["이 길이 원래 이렇게 깨끗한 게 아니었구나.", "So these streets don't just stay clean on their own."], { fun: 5 }]]],
    ["🥬", ["커다란 채소 보따리를 든 시장 상인이 타다가 보따리 하나가 문에 걸린다.", "A market vendor with huge bundles of greens gets on, and one bundle catches on the door."],
      [[["보따리 하나 들어 주기", "Carry one bundle"], ["\"아이고 고마워라.\" 내릴 때 상추 한 줌을 쥐여 준다.", "\"Oh, thank you.\" The vendor presses a handful of lettuce into your hands on the way out."], { social: 10, energy: -5 }], [["자리 비켜 드리기", "Give up your seat"], ["보따리가 자리를 차지하고, 상인은 그 옆에 서서 웃는다.", "The bundles take the seat, and the vendor stands beside them, smiling."], { social: 5 }]]],
    ["🩺", ["밤 근무를 마친 간호사가 앉자마자 창에 머리를 기대고 잠든다. 내릴 곳을 지나칠 것 같다.", "A nurse off the night shift falls asleep against the window right after sitting down. Looks likely to miss their stop."],
      [[["내릴 데 물어보고 깨워 주기", "Ask their stop and wake them"], ["\"정부청사요...\" 두 정거장 전에 깨워 주니 고개를 꾸벅 숙인다.", "\"Government Complex...\" You wake them two stops early, and they bow in thanks."], { social: 8 }], [["조용히 두기", "Let them sleep"], ["종점 방송에 화들짝 깬다. 기사님이 \"괜찮아요, 돌아가는 차예요\" 한다.", "They jolt awake at the last-stop announcement. The driver says, \"It's fine, this bus goes back.\""], { fun: 3 }]]],
    ["🫖", ["할머니가 보온병을 꺼내 뚜껑에 보리차를 따르더니 옆자리인 나에게 내민다.", "A grandmother pours barley tea into a thermos cap and offers it to you, the seat neighbor."],
      [[["감사히 마시기", "Drink it gratefully"], ["뜨끈한 보리차가 목을 타고 내려간다. 새벽 추위가 풀린다.", "Warm barley tea goes down. The dawn chill melts away."], { energy: 12, social: 5 }], [["\"할머니 드세요\" 사양하기", "\"You have it\" and decline"], ["\"요즘 애들은 사양도 잘하네.\" 할머니가 웃으며 한 모금 마신다.", "\"Kids these days are so polite.\" Grandma laughs and takes a sip."], { social: 5 }]]],
    ["📇", ["교복 입은 고등학생이 영어 단어장을 넘기며 입으로 중얼거린다. 한 단어에서 계속 멈춘다.", "A uniformed high schooler flips through vocab cards, mumbling. Keeps stalling on one word."],
      [[["\"내가 문제 내 줄까?\" 묻기", "Offer: \"Want me to quiz you?\""], ["다섯 정거장 동안 스무 단어. 내릴 때 \"오늘 시험 잘 볼 것 같아요\" 한다.", "Twenty words in five stops. Getting off, they say, \"I think today's test will go well.\""], { social: 10, energy: -3 }], [["속으로만 응원하기", "Root for them silently"], ["멈춘 단어는 'perseverance'. 나도 속으로 뜻을 떠올려 본다.", "The stuck word is 'perseverance'. You quietly recall its meaning too."], { fun: 4 }]]],
    ["🥾", ["알록달록 등산복 차림 어른 여섯이 한꺼번에 탄다. 버스 안이 갑자기 시끌벅적하다.", "Six adults in bright hiking gear board at once. The bus is suddenly lively."],
      [[["\"어디 가세요?\" 말 걸기", "Ask \"Where are you headed?\""], ["\"계족산! 학생도 따라올래?\" 귤 두 개를 받았다.", "\"Gyejoksan! Want to come?\" You get two tangerines."], { social: 10, fun: 5 }], [["이어폰 빼고 구경만 하기", "Take out earbuds and just listen"], ["누가 김밥을 쌌는지로 오 분째 다툰다. 새벽부터 기운이 넘친다.", "They argue for five minutes about who packed the gimbap. So much energy at dawn."], { fun: 6 }]]],
    ["🥖", ["밀가루가 묻은 앞치마를 가방에 넣은 제빵사가 탄다. 버스 안에 버터 냄새가 퍼진다.", "A baker with a flour-dusted apron in their bag gets on. The bus fills with the smell of butter."],
      [[["\"빵 냄새 좋네요\" 말하기", "Say \"Smells like bread\""], ["\"어제 남은 거예요.\" 모닝빵 하나를 받았다.", "\"Leftover from yesterday.\" You get a dinner roll."], { social: 6, energy: 8 }], [["코로 실컷 맡기", "Just breathe it in"], ["배가 꼬르륵 울린다. 내리면 빵집부터 가야겠다.", "Your stomach growls. First stop after this: a bakery."], { fun: 4 }]]],
    ["🌄", ["버스가 갑천 다리를 건널 때 강 끝에서 해가 올라온다. 차 안 사람들이 하나둘 창밖을 본다.", "As the bus crosses the Gapcheon bridge, the sun rises at the end of the river. One by one, passengers look out."],
      [[["사진 찍기", "Take a photo"], ["흔들렸지만 제일 마음에 드는 사진이 됐다.", "It's blurry, but it becomes your favorite photo."], { fun: 10 }], [["그냥 눈에 담기", "Just watch"], ["다리를 다 건널 때까지 아무도 말이 없었다.", "No one said a word until the bridge ended."], { fun: 6, energy: 5 }]]]
  ];
  let S = { day: -1, seen: {}, n: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const seen = () => Object.keys(S.seen).length;
    K.on("busRide", e => {
      if (!e || e.mode === "subway" || e.mode === "bike" || e.mode === "taxi" || S.day === d()) return;
      if (!ANY && (h() < 5 || h() >= 7)) return;
      const fresh = SCENES.map((_, i) => i).filter(i => !S.seen[i]), pool = fresh.length ? fresh : SCENES.map((_, i) => i);
      const i = pool[mix(d() + ":firstbus") % pool.length];
      S.day = d(); S.cur = i; save();
      setTimeout(() => open(i), 400);
    });
    function pick(j) {
      const i = S.cur; if (i == null || !SCENES[i] || !SCENES[i][2][j]) return null;
      const fx = SCENES[i][2][j][2];
      for (const k of ["energy", "fun", "social"]) if (fx[k]) K.life?.add?.(k, fx[k]);
      const first = !S.seen[i]; S.seen[i] = 1; S.cur = null; S.n++; save();
      K.rpg?.addXP?.(first ? 20 : 8, L("첫차 사람들", "First-bus people"));
      const all = first && seen() === SCENES.length;
      K.emit("firstBus", { i, pick: j, n: seen(), all, first });
      return { i, j, first, n: seen(), all };
    }
    let dialog = null;
    function open(i, last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "firstbus"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🌅 첫차 사람들", "🌅 First-bus people"))];
      if (last) parts.push(last);
      else if (i == null || i !== S.cur) parts.push(el("p", null, L(`새벽 5~7시 시내버스에서만 보이는 사람들. 본 장면 ${seen()}/${SCENES.length}`, `People you only see on the 5-7 a.m. city bus. Scenes seen: ${seen()}/${SCENES.length}`)));
      else {
        const sc = SCENES[i];
        parts.push(el("p", "say", `${sc[0]} ${P(sc[1])}`));
        sc[2].forEach((c, j) => { const b = btn(P(c[0]), () => { const r = pick(j); if (!r) return; const p = el("div"); p.id = "firstbus-done"; p.append(el("p", "say", P(c[1]))); if (r.first) p.append(el("p", "sub", L(`새 장면 ${r.n}/${SCENES.length}`, `New scene ${r.n}/${SCENES.length}`))); open(null, p); }); b.dataset.pick = j; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => { dialog.close(); if (S.cur != null) { S.cur = null; save(); } })); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.firstBus = { open: i => open(i ?? S.cur), pick, seen, SCENES, get state() { return S; } };
  });
})();
