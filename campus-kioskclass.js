/* campus-kioskclass.js: 📲 월평 복지관 어르신 키오스크, 휴대폰 교실 봉사. 월평 갈마(wolpyeong-galma) 하차 지점 300m, 화, 목 14~17시, 하루 한 번.
   - 날마다 어르신 한 분(다섯 분 가운데, 아직 다 못 배운 분 먼저)이 하고 싶은 일 하나를 들고 온다: 카페 키오스크, 기차표, 영상통화, 사진 보내기, 문자 사기 구별.
   - 1단계: 어르신 한마디에서 걱정을 읽고 도울 방법 고르기. 걱정에 맞는 방법이어야 배움이 남는다. "대신 눌러 드리기"는 빠르지만 아무것도 남지 않는다.
   - 2단계: 순서 단추 넷(맞는 걸음 셋 + 헷갈리는 단추 하나)을 차례로 같이 누르기. 틀리면 어르신이 헤매고 실수로 센다.
   - 방법이 맞으면 배움 한 칸(실수 없으면 XP 더). 세 칸이면 그 일을 혼자 해내고 문자로 자랑한다.
   이벤트 kioskClass {who, ok, grad, first}
   API: KRPG.kioskClass = {open(), start(), help(k), pick(k), cur(), learner(), LEARNERS, state}  저장 "kaist.kioskclass.v1"  끄기 ?kioskclass=0, 시험 ?kioskany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]kioskclass=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.kioskclass.v1", ANY = /[?&]kioskany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const shuffle = (a, s) => a.map((x, i) => [mix(s + ":" + i), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  // 도울 방법. 0~4는 걱정마다 맞는 방법, 5는 대신 눌러 드리기
  const HELPS = [
    ["줄 없는 연습 화면에서 먼저 같이 해 보기", "Practice together first on a demo screen with no queue"],
    ["결제 단추 전까지는 몇 번 틀려도 돈이 안 나간다고 짚어 드리기", "Point out that nothing is charged until the final pay button"],
    ["글씨 크기부터 크게 바꿔 드리기", "Make the text size bigger first"],
    ["순서를 큰 글씨 쪽지에 같이 적기", "Write the steps together on a big-print note"],
    ["\"급하다는 문자일수록 끊고 원래 번호로 확인\" 약속 만들기", "Agree on a rule: the more urgent the text, the more you hang up and check by the usual number"],
    ["대신 눌러 드리기", "Just press it for them"]
  ];
  const LEARNERS = [
    { id: "hat", n: ["꽃무늬 모자 할머니", "Grandma in the flowered hat"], help: 0,
      want: ["카페 키오스크로 손녀가 좋아하는 딸기 우유 사기", "Buy her granddaughter's favorite strawberry milk at a cafe kiosk"],
      say: ["\"뒤에 젊은 사람들 줄 서 있으면 손이 떨려서 아무것도 못 눌러.\"", "\"When young people line up behind me my hands shake and I can't press anything.\""],
      steps: [["첫 화면에서 '먹고 가기'나 '포장' 고르기", "Choose 'eat in' or 'take out' on the first screen"], ["음료 칸에서 딸기 우유 누르고 '담기'", "Tap strawberry milk under drinks, then 'add'"], ["'결제하기' 누르고 카드 꽂기", "Tap 'pay' and insert the card"]],
      trap: ["'직원 호출' 단추부터 누르기", "Press 'call staff' first"],
      brag: ["\"오늘 혼자 딸기 우유 샀어! 뒤에 학생이 기다려 줬어.\"", "\"Bought the strawberry milk all by myself today! The student behind me waited.\""] },
    { id: "hiker", n: ["등산복 할아버지", "Grandpa in hiking gear"], help: 1,
      want: ["앱으로 부산 가는 기차표 예매하기", "Book a train ticket to Busan on the app"],
      say: ["\"잘못 눌렀다가 돈 나가면 어떡해. 그래서 아예 안 만져.\"", "\"What if I press the wrong thing and money goes out? So I never touch it.\""],
      steps: [["출발역 대전, 도착역 부산 고르기", "Pick Daejeon to Busan"], ["날짜와 시간 고르고 '조회'", "Pick date and time, then 'search'"], ["자리 고르고 결제 전 확인 화면 보기", "Pick a seat and check the confirm screen before paying"]],
      trap: ["뜬 광고 창에서 '확인' 누르기", "Tap 'OK' on the pop-up ad"],
      brag: ["\"동창 모임 기차표 내가 끊었다네. 다들 놀라더군.\"", "\"I booked the train tickets for my class reunion. Everyone was impressed.\""] },
    { id: "knit", n: ["뜨개질 할머니", "Grandma with the knitting bag"], help: 2,
      want: ["미국 사는 손주와 영상통화 하기", "Video call her grandchild who lives abroad"],
      say: ["\"단추 글씨가 개미만 해서 뭐가 뭔지 하나도 안 보여.\"", "\"The button labels are ant-sized. I can't read a thing.\""],
      steps: [["단톡방에서 손주 이름 누르기", "Tap the grandchild's name in the chat"], ["오른쪽 위 카메라 모양 누르기", "Tap the camera icon at the top right"], ["'영상통화' 고르기", "Choose 'video call'"]],
      trap: ["'음성 메모' 누르기", "Tap 'voice memo'"],
      brag: ["\"손주 얼굴 크게 봤어. 목도리 떠 준 거 하고 있더라.\"", "\"Saw my grandchild's face up close. Wearing the scarf I knitted.\""] },
    { id: "guard", n: ["경비 일 하시는 할아버지", "Grandpa who works as a security guard"], help: 3,
      want: ["딸에게 텃밭 고추 사진 보내기", "Send his daughter a photo of his pepper plants"],
      say: ["\"배울 땐 알겠는데 집에 가면 싹 까먹어. 머리가 예전 같지 않아.\"", "\"I get it while you're showing me, then it's gone by the time I'm home.\""],
      steps: [["사진첩에서 보낼 사진 누르기", "Tap the photo in the gallery"], ["공유 단추(네모에 화살표) 누르기", "Tap the share button (box with an arrow)"], ["받을 사람 고르고 '보내기'", "Pick who gets it and tap 'send'"]],
      trap: ["휴지통 모양 누르기", "Tap the trash can"],
      brag: ["\"고추 사진 보냈더니 딸이 하트를 다섯 개 보냈어. 쪽지는 지갑에 넣고 다녀.\"", "\"Sent the pepper photo and my daughter sent five hearts. I keep the note in my wallet.\""] },
    { id: "florist", n: ["꽃집 할머니", "Grandma who runs the flower shop"], help: 4,
      want: ["가짜 택배 문자, 가족 사칭 문자 구별하기", "Spot fake delivery texts and fake family texts"],
      say: ["\"문자에 '급해, 지금 바로'라고 오면 마음이 먼저 뛰어서 손이 나가.\"", "\"When a text says 'urgent, right now', my heart jumps and my hand moves first.\""],
      steps: [["모르는 번호 문자 속 주소는 누르지 않기", "Don't tap links in texts from unknown numbers"], ["가족이라면 원래 번호로 전화해 확인", "If it claims to be family, call their usual number"], ["이상하면 은행이나 112에 알리기", "If something's off, tell the bank or call 112"]],
      trap: ["문자에 적힌 번호로 바로 전화하기", "Call the number written in the text"],
      brag: ["\"오늘 아들 사칭 문자 왔길래 아들한테 전화했지. 아들은 회사에서 멀쩡하더라.\"", "\"Got a text pretending to be my son, so I called my son. He was fine, at work.\""] }
  ];
  let S = { day: -1, n: 0, lv: {}, grads: 0, run: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 2;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const isTime = () => ANY || ((wd() === 2 || wd() === 4) && h() >= 14 && h() < 17);
    const byId = id => LEARNERS.find(x => x.id === id);
    function today() {
      const left = LEARNERS.filter(x => (S.lv[x.id] || 0) < 3), pool = left.length ? left : LEARNERS;
      return pool[mix("kc" + d()) % pool.length];
    }
    function start() {
      if (S.run || S.day === d() || !near() || !isTime()) return null;
      const x = today();
      S.day = d(); S.run = { who: x.id, phase: "help", helpK: null, order: shuffle([0, 1, 2, 3], "ko" + d()), done: 0, miss: 0, opts: shuffle([x.help, 5, ...shuffle([0, 1, 2, 3, 4].filter(k => k !== x.help), "kx" + d()).slice(0, 2)], "kh" + d()) };
      save(); return S.run;
    }
    const cur = () => S.run, learner = () => S.run ? byId(S.run.who) : null;
    function help(k) {
      const r = S.run; if (!r || r.phase !== "help" || !r.opts.includes(k)) return null;
      r.helpK = k; r.phase = "steps"; save();
      return k === byId(r.who).help;
    }
    // k: 0~2 맞는 걸음, 3 헷갈리는 단추
    function pick(k) {
      const r = S.run; if (!r || r.phase !== "steps") return null;
      if (k === r.done) { r.done++; save(); if (r.done >= 3) return end(); return { ok: true }; }
      r.miss++; save(); return { ok: false, trap: k === 3 };
    }
    function end() {
      const r = S.run, x = byId(r.who); S.run = null; S.n++;
      const ok = r.helpK === x.help, first = S.n === 1, before = S.lv[x.id] || 0;
      if (ok && before < 3) S.lv[x.id] = before + 1;
      const grad = ok && before === 2;
      if (grad) S.grads++;
      S.last = { day: d(), who: x.id, ok, miss: r.miss, did: r.helpK === 5, grad }; save();
      K.clock?.advance?.(60);
      K.rpg?.addXP?.(20 + (ok ? 30 : 0) + (ok && !r.miss ? 20 : 0) + (grad ? 60 : 0), L("키오스크 교실", "Kiosk class"));
      K.life?.add?.("social", 8);
      if (grad) setTimeout(() => K.toast?.("📲 " + P(x.n) + ": " + P(x.brag)), 1500);
      K.emit("kioskClass", { who: x.id, ok, grad, first });
      return { done: true, ok, grad, miss: r.miss, did: r.helpK === 5 };
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "kioskclass"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📲 복지관 키오스크 교실", "📲 Community center kiosk class")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const dots = id => { const v = S.lv[id] || 0; return "●".repeat(v) + "○".repeat(3 - v); };
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const r = S.run;
      if (r) {
        const x = byId(r.who);
        parts.push(el("p", "sub", `${P(x.n)} ${dots(x.id)}`));
        parts.push(el("p", null, L("오늘 하고 싶은 일: ", "Today's goal: ") + P(x.want)));
        if (r.phase === "help") {
          parts.push(el("p", "letter", P(x.say)));
          parts.push(el("p", null, L("어떻게 도와 드릴까?", "How will you help?")));
          for (const k of r.opts) { const b = btn(P(HELPS[k]), () => { const ok = help(k); note = k === 5 ? L("후다닥 눌러 드렸다. 어르신이 고개를 끄덕이지만 눈은 화면을 못 따라온다.", "You tap through it fast. They nod, but their eyes can't keep up.") : ok ? L("어르신 어깨가 조금 내려간다. \"그럼 한번 해 볼까.\"", "Their shoulders relax a little. \"Well then, let's try.\"") : L("어르신이 고개를 갸웃한다. 걱정은 그대로인 얼굴이다.", "They tilt their head. The worry is still there."); open(); }); b.dataset.help = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
          return frame(parts);
        }
        parts.push(el("p", null, L(`같이 누를 차례 ${r.done + 1}/3`, `Step ${r.done + 1}/3 together`) + (r.miss ? L(`, 헤맨 번 ${r.miss}`, `, slips ${r.miss}`) : "")));
        for (const k of r.order) {
          const lab = k === 3 ? P(x.trap) : P(x.steps[k]), b = btn((k < r.done ? "✅ " : "") + lab, () => { const z = pick(k); if (!z) return; if (z.done) note = (z.did ? L("끝났다. 어르신이 \"고마워\" 하시지만, 다음엔 또 누군가를 찾으실 것 같다.", "Done. They thank you, but next time they'll need someone again.") : z.ok ? L("끝까지 해냈다! 어르신이 화면을 한참 들여다보며 웃는다.", "They made it to the end! They stare at the screen a while, smiling.") : L("끝은 냈지만 어르신 얼굴이 아직 불안하다.", "Finished, but they still look uneasy.")) + (z.grad ? L(" 이제 혼자서도 할 수 있겠다며 수첩을 덮는다.", " They close the notebook. They can do it alone now.") : ""); else if (!z.ok) note = z.trap ? L("어르신 손가락이 엉뚱한 단추로 간다. \"어머, 이건 뭐야?\" 다시 처음 화면으로.", "Their finger goes to the wrong button. \"Oh, what's this?\" Back a screen.") : L("순서가 엇갈렸다. 어르신이 \"아까 그거 먼저였나?\" 하신다.", "Out of order. \"Wait, was that one first?\""); open(); });
          b.dataset.pick = k; b.disabled = k < r.done; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b);
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`수업 ${S.n}번, 혼자 해내신 분 ${S.grads}/5`, `${S.n} classes, ${S.grads}/5 learners on their own`)));
      for (const x of LEARNERS) parts.push(el("p", null, `${dots(x.id)} ${P(x.n)}: ${P(x.want)}`));
      if (!near()) { parts.push(el("p", null, L("월평 갈마 쪽 복지관에서 화, 목 14~17시에 어르신 키오스크, 휴대폰 교실 도우미를 구해요.", "The community center near Wolpyeong-Galma needs helpers for its kiosk and phone class, Tue and Thu 14:00-17:00."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("교실은 화, 목 14~17시.", "Class runs Tue and Thu 14:00-17:00."))); return frame(parts); }
      if (S.day === d()) { parts.push(el("p", null, L("오늘 수업은 끝났어요. 어르신들이 귤을 쥐여 주셨다.", "Today's class is over. They pressed tangerines into your hands."))); return frame(parts); }
      const x = today();
      parts.push(el("p", null, L(`오늘은 ${P(x.n)} 차례.`, `Today it's ${P(x.n)}.`)));
      const go = btn(L("📲 옆자리에 앉기", "📲 Sit down beside them"), () => { start(); open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.run) return { ic: "📲", color: "#7bc4a8", t: L("키오스크 교실 중", "In kiosk class"), m: L("이어서", "Continue"), go: open, urgent: true };
      if (ANY || !near() || !isTime() || S.day === d()) return null;
      return { ic: "📲", color: "#7bc4a8", t: L("복지관 키오스크 교실", "Kiosk class"), m: L(`혼자 해내신 분 ${S.grads}/5`, `${S.grads}/5 on their own`), go: open, later: true };
    });
    K.kioskClass = { open, start, help, pick, cur, learner, LEARNERS, get state() { return S; } };
  });
})();