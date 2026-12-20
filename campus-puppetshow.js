/* campus-puppetshow.js: 🎎 다락방 인형극단. 대흥동 골목 2층 다락에서 낡은 줄인형을 혼자 고치는 옛 인형극단 안 단장님(지어낸 인물)과, 흩어진 극단을 다시 꾸려 병원 소아 병동 아이들 앞에서 공연을 여는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행동, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 다락의 인형들, 2장 새 단원, 3장 대본, 4장 병동 규칙, 5장 공연 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 puppet_string(단장님이 준 인형 줄 한 타래, 버프).
   이벤트 puppetShow {step, good, done, warm}
   API: KRPG.puppetShow = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.puppetshow.v1"  끄기 ?puppetshow=0, 시험 ?puppetshowany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]puppetshow=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.puppetshow.v1", ANY = /[?&]puppetshowany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대흥동 골목, 낡은 건물 2층 다락. 창문 틈으로 나무 인형 스무 개가 줄에 매달린 게 보인다. 안 단장님이 호랑이 인형의 끊어진 줄을 이빨로 물고 잇고 있다. \"극단 문 닫은 지 십이 년. 그래도 얘들 줄은 매년 갈아 줘.\"", "An attic above an old building in a Daeheung-dong alley. Through the window, twenty wooden puppets hang from strings. Director An is holding a snapped string from a tiger puppet in their teeth, splicing it. \"Twelve years since the troupe closed. I still restring them every year.\""],
      [[["극단이 어떤 공연을 했는지, 인형마다 이름이 있는지 여쭌다", "Ask what shows the troupe did and whether each puppet has a name"], 1, ["\"호랑이는 어흥이, 떡장수는 복순이, 이 도깨비는 방망이를 잃어버린 깨비.\" 단장님이 하나씩 짚는다. \"전국 병원, 고아원, 섬마을 분교까지 다녔어. 애들이 무대 뒤로 와서 인형 손 잡아 보는 게 제일 좋았지.\"", "\"The tiger is Eoheung, the rice-cake seller is Boksun, this goblin is Kkaebi, who lost the magic club.\" The director points to each. \"We toured hospitals, orphanages, island branch schools. Best part was kids sneaking backstage to hold a puppet's hand.\""]],
       [["단장님 허락을 받아 도깨비 인형을 직접 움직여 본다", "With permission, try working the goblin puppet yourself"], 1, ["줄 여섯 가닥이 엉키고 도깨비가 물구나무를 선다. 단장님이 배를 잡고 웃는다. \"처음엔 다 그래. 손목으로 하지 말고 숨으로 해.\" 두 번째엔 도깨비가 한 발 걷는다.", "Six strings tangle and the goblin does a headstand. The director doubles over laughing. \"Everyone starts like that. Don't use your wrist, use your breath.\" On the second try, the goblin takes one step."]],
       [["인형을 박물관에 기증하면 오래 보존되지 않겠느냐고 한다", "Suggest donating the puppets to a museum where they'd be preserved"], 0, ["단장님이 호랑이 인형을 품에 안는다. \"유리 상자 안에선 얘들이 못 움직여. 인형은 움직여야 살아 있는 거야.\"", "The director hugs the tiger. \"Behind glass they can't move. A puppet's only alive when it moves.\""]]]],
    [["단장님이 오래된 공문을 꺼낸다. 소아 병동 아이들을 위한 공연 요청이다. \"병원에서 또 연락이 왔어. 근데 나 혼자선 인형 스무 개를 못 놀려. 손이 열 개는 있어야 해.\"", "The director pulls out an old letter: a request for a show for the children's ward. \"The hospital wrote again. But I can't work twenty puppets alone. I'd need ten pairs of hands.\""],
      [[["대학 연극 동아리와 동네 아이들에게 '인형 손 오디션'을 열자고 한다", "Suggest holding 'puppet-hand auditions' for a campus theater club and neighborhood kids"], 1, ["다락에 열넷이 모인다. 대학생 여섯, 초등학생 다섯, 은퇴한 미술 선생님 셋. 단장님이 고개를 끄덕인다. \"손보다 눈이 중요해. 인형을 보는 눈.\" 여덟이 남는다.", "Fourteen crowd the attic: six college students, five elementary kids, three retired art teachers. The director nods. \"Eyes matter more than hands. Eyes that watch the puppet.\" Eight make the cut."]],
       ["friend", 1, ["친구가 옛 극단 단원 둘을 찾아낸다. 하나는 세종에서 목수 일을, 하나는 대전에서 학원 강사를 한다. 둘 다 전화를 받자마자 말한다. \"어흥이 아직 있어요?\"", "Your friend tracks down two former troupe members, one a carpenter in Sejong, one a cram-school teacher in Daejeon. Both say the moment they pick up, \"Is Eoheung still around?\""]],
       [["단장님 혼자 할 수 있는 작은 인형 하나로 줄여 보자고 한다", "Suggest cutting it down to one small puppet the director can handle alone"], 0, ["단장님이 고개를 젓는다. \"어흥이만 나오면 복순이랑 깨비가 서운하지.\" 인형들이 줄에 매달려 흔들린다.", "The director shakes their head. \"If only Eoheung goes, Boksun and Kkaebi will feel left out.\" The puppets sway on their strings."]]]],
    [["대본을 고를 차례. 단장님 옛 대본은 \"착한 호랑이와 떡장수\". 새 단원 대학생이 조심스럽게 말한다. \"요즘 애들한텐 좀 길지 않을까요?\"", "Time to pick a script. The director's old one is \"The Kind Tiger and the Rice-Cake Seller.\" A new college member says carefully, \"Won't that be a bit long for kids today?\""],
      [[["병동 아이들에게 '인형이 해 줬으면 하는 이야기'를 미리 받아 새 대본을 짠다", "Collect 'stories you want the puppets to tell' from the kids on the ward and write a new script"], 1, ["쪽지 서른두 장. \"호랑이가 주사 맞는 이야기.\" \"도깨비가 퇴원하는 이야기.\" 단장님이 웃으며 쪽지를 엮는다. \"깨비가 방망이 대신 링거대를 들고 퇴원하는 거야.\"", "Thirty-two notes. \"The tiger getting a shot.\" \"The goblin going home from the hospital.\" The director laughs, weaving them together. \"Kkaebi leaves the hospital carrying an IV pole instead of a club.\""]],
       [["병동 아이 한 명에게 새 인형 하나를 직접 디자인해 달라고 부탁한다", "Ask one child on the ward to design a brand-new puppet"], 1, ["일곱 살 지후가 크레파스로 그린다. 귀가 하나 짧은 토끼, 이름은 \"반쪽귀\". 단장님이 그날 밤 다락에서 나무를 깎는다. \"주인공 하나 더 생겼네.\"", "Seven-year-old Jihu draws one in crayon: a rabbit with one short ear, named \"Half-Ear.\" The director carves it that night in the attic. \"Looks like we've got another lead.\""]],
       [["옛 대본 그대로 하자고 한다", "Suggest just doing the old script as is"], 0, ["리허설 십 분째에 초등학생 단원 하나가 하품을 한다. 단장님이 대본을 내려다본다.", "Ten minutes into rehearsal, one of the kid members yawns. The director looks down at the script."]]]],
    [["병원 담당자가 규칙을 알려 준다. \"감염 때문에 큰 무대는 못 들어와요. 그리고 격리실 아이 셋은 침대에서 못 나와요.\"", "The hospital coordinator explains the rules. \"No big stage, for infection control. And three kids in isolation can't leave their beds.\""],
      [[["침대 높이에 맞춘 바퀴 달린 작은 무대를 만들어 병실을 돌자고 한다", "Build a small wheeled stage at bed height and take the show room to room"], 1, ["옛 단원 목수가 주말 동안 무대를 짠다. 소독할 수 있게 니스 칠한 나무, 바퀴 넷. 병실 문을 지날 만큼 좁다. 단장님이 무대를 밀어 본다. \"유랑극단 시절 같네.\"", "The carpenter alum builds it over a weekend: varnished wood that can be disinfected, four wheels, narrow enough for a ward door. The director gives it a push. \"Just like our touring days.\""]],
       [["격리실 아이들에게는 태블릿 영상 통화로 공연을 실시간으로 보여 준다", "Stream the show live to the isolation rooms by tablet video call"], 1, ["격리실 태블릿 화면에 어흥이 얼굴이 꽉 찬다. 아이가 화면에 손을 댄다. 어흥이가 그 손에 코를 비빈다. 유리 너머로 웃음소리가 들린다.", "Eoheung's face fills the tablet screen in the isolation room. A child touches the screen; Eoheung nuzzles the spot. Laughter comes through the glass."]],
       [["공연장에 나올 수 있는 아이들만 보자고 한다", "Just do it for the kids who can make it to the playroom"], 0, ["격리실 문 유리창에 작은 얼굴 셋이 붙어 있다. 공연 소리만 들린다.", "Three little faces press against the isolation room windows. All they get is the sound."]]]],
    [["공연 날. 소아 병동 놀이방에 링거대를 끈 아이들이 모였다. 불이 꺼지고, 작은 무대에 어흥이가 등장한다. 아이들이 숨을 죽인다.", "Show day. Kids with IV poles gather in the ward playroom. The lights go down and Eoheung steps onto the little stage. The kids hold their breath."],
      [[["마지막 장면에 지후가 디자인한 반쪽귀 토끼가 등장하게 한다", "Bring out Jihu's Half-Ear rabbit for the final scene"], 1, ["반쪽귀가 깡총 뛰어나와 깨비 손을 잡고 퇴원한다. 지후가 벌떡 일어난다. \"저거 내 거야!\" 놀이방이 박수로 터진다. 단장님이 무대 뒤에서 눈가를 닦는다.", "Half-Ear hops out, takes Kkaebi's hand, and they leave the hospital together. Jihu jumps up. \"That's mine!\" The playroom erupts in applause. Backstage, the director wipes their eyes."]],
       [["공연 뒤 아이들이 무대 뒤로 와서 인형 줄을 직접 잡아 보게 한다", "After the show, invite the kids backstage to hold the strings themselves"], 1, ["복순이가 아이 손끝에서 비틀비틀 걷는다. 단장님이 옛날처럼 속삭인다. \"손목 말고 숨으로.\" 아이가 숨을 쉬자 복순이가 고개를 든다.", "Boksun wobbles along from a child's fingertips. The director whispers, just like old times, \"Use your breath, not your wrist.\" The child breathes, and Boksun lifts its head."]],
       [["공연만 끝나면 짐 정리를 서두른다", "Hurry to pack up once the show ends"], 0, ["아이들이 무대 뒤로 오기도 전에 인형이 상자에 들어간다. 지후가 문간에서 반쪽귀 상자를 쳐다본다.", "The puppets are boxed before the kids can come backstage. Jihu stares at Half-Ear's box from the doorway."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.puppet_string) K.bag.ITEMS.puppet_string = { ic: "🎎", n: ["인형 줄 한 타래", "A skein of puppet string"], price: 0, buff: 10, d: ["대흥동 다락 인형극단 안 단장님이 준 인형 줄 한 타래. 들고 있으면 10분 동안 XP +10%.", "A skein of puppet string from Director An of the Daeheung-dong attic troupe. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("pup:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("puppetshow:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎎 대흥동 골목 2층 다락 창문 틈으로 줄에 매달린 나무 인형들이 보인다.", "🎎 Through an attic window above a Daeheung-dong alley, wooden puppets hang from strings."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "puppetshow"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("puppet_string", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("다락방 인형극단", "The attic puppet troupe"));
      if (good) K.life?.add?.("social", 8);
      K.emit("puppetShow", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎎", color: "#fca5a5", t: L("다락방 인형극단", "The attic puppet troupe"), m: L(`${S.step + 1}/${N}장, 대흥동 골목 다락`, `Chapter ${S.step + 1}/${N}, Daeheung-dong alley attic`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "puppetshow"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎎 다락방 인형극단", "🎎 The attic puppet troupe"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대흥동 다락 창문에 \"인형극단 다시 엽니다, 단원 모집\" 종이가 붙어 있다. 줄에 매달린 인형 사이에 귀 하나 짧은 토끼가 새로 걸렸다.", "A sign in the Daeheung-dong attic window: \"Puppet troupe reopening, members wanted.\" Among the hanging puppets is a new rabbit with one short ear."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥동에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung-dong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpu:" + S.step + a) - mix("orpu:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "puppetshow-done";
            p.append(el("p", null, res.gift ? L("안 단장님이 인형 줄 한 타래를 건넨다. \"숨으로 움직이는 거 잊지 마. 다음 순회 때 손 하나 빌려줘.\"", "Director An hands you a skein of puppet string. \"Remember, move with your breath. Lend us a hand on the next tour.\"") : L("안 단장님이 어흥이 손을 들어 대신 흔들어 준다.", "Director An lifts Eoheung's paw and waves it at you.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.puppetShow = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
