/* campus-haircut.js: 💇 유성 동네 미용실 단골 되기. 원하는 머리를 말로 전하는 놀이.
   - 화~일 10~20시, 유성 하차 지점 300m, 13,000원. 머리는 자라야 하니 12일에 한 번.
   - 오늘 원하는 머리(길이, 앞머리, 옆머리, 마무리 넷)가 떠오른다. 부위마다 할 말을 고른다.
     또렷한 말("다듬기만", "귀 보이게")은 늘 그대로 통하지만, 부위마다 또렷한 말이 없는 값이 하나씩 있다.
     그땐 "조금만", "적당히" 같은 흐릿한 말을 써야 하는데, 원장님이 그 말을 어떻게 알아듣는지는 원장님 버릇(정해진 값)에 달렸다.
     한 번 써 본 흐릿한 말은 단골 수첩에 "이 말 = 이렇게"로 적혀 다음부터 보인다. 사진 보여 주기는 한 번에 한 부위만.
   - 맞은 부위 수(0~4)로 거울 앞 결과. 며칠 동안 친구가 알아본다(remarks). 세 번째부터 원장님이 이름을 기억하고 수다(우정 아닌 단골 정).
   이벤트 haircut {score, visit, photo}
   API: KRPG.haircut = {open(), wish(), cut(picks, photoPart), heard(part, phrase), PARTS, state}  저장 "kaist.haircut.v1"  끄기 ?haircut=0, 시험 ?haircutany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]haircut=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.haircut.v1", ANY = /[?&]haircutany=1\b/.test(location.search), PLACE = "yuseong-center", FEE = 13000, GAP = 12;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 부위: [이름, 값 셋, 말 목록]. 말: [글, 뜻] 뜻이 숫자면 또렷한 말(그 값), "v"면 흐릿한 말(원장님 버릇으로 정해짐).
  const PARTS = {
    len: [["길이", "Length"], [["1cm만 다듬기", "Just a 1cm trim"], ["어깨 위로 조금", "A bit above the shoulders"], ["확 짧게", "Really short"]],
      [[["끝만 다듬어 주세요", "Just tidy the ends"], 0], [["확 짧게 쳐 주세요", "Cut it really short"], 2], [["조금만 잘라 주세요", "Just cut a little"], "v"], [["적당히 해 주세요", "Whatever's reasonable"], "v"]]],
    bang: [["앞머리", "Bangs"], [["그대로 두기", "Leave as is"], ["눈썹에 닿게", "Brushing the eyebrows"], ["올려서 이마 보이게", "Swept up, forehead showing"]],
      [[["앞머리는 건드리지 말아 주세요", "Please don't touch the bangs"], 0], [["앞머리 정리 좀 해 주세요", "Tidy up the bangs a bit"], "v"], [["앞머리 가볍게요", "Lighter bangs"], "v"], [["이마 시원하게 올려 주세요", "Sweep them up off my forehead"], 2]]],
    side: [["옆머리", "Sides"], [["귀 덮게", "Covering the ears"], ["귀 반쯤", "Half over the ears"], ["귀 보이게", "Ears showing"]],
      [[["옆은 귀 덮게 남겨 주세요", "Leave the sides over my ears"], 0], [["귀 보이게 쳐 주세요", "Cut so my ears show"], 2], [["옆은 깔끔하게요", "Neat on the sides"], "v"], [["옆은 자연스럽게요", "Natural on the sides"], "v"]]],
    fin: [["마무리", "Finish"], [["자연스럽게 말리기", "Just air-dried look"], ["숱 쳐서 가볍게", "Thinned out, light"], ["드라이로 볼륨", "Blow-dried with volume"]],
      [[["드라이 없이 그냥 말려 주세요", "No styling, just dry it"], 0], [["숱 좀 쳐 주세요", "Thin it out a bit"], 1], [["알아서 예쁘게요", "Make it nice, your call"], "v"], [["좀 살려 주세요", "Give it some life"], "v"]]]
  };
  const PK = Object.keys(PARTS);
  // 원장님 버릇: 흐릿한 말이 어떤 값으로 들리는지. 저장 씨앗으로 고정, 단 부위마다 또렷한 말이 없는 값은 흐릿한 말 둘 가운데 하나가 반드시 그 값.
  const missing = p => [0, 1, 2].find(v => !PARTS[p][2].some(x => x[1] === v));
  let S = { seed: 0, n: 0, last: null, day: -99, heard: {}, best: 0, sum: 0, wish: null, wishDay: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, heard: o.heard || {} }; } catch (e) {}
  if (!S.seed) S.seed = 1 + (mix("salon:" + Date.now() + Math.random()) % 99991);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  function habit(p, i) {
    const vs = PARTS[p][2].map((x, k) => [x, k]).filter(([x]) => x[1] === "v").map(([, k]) => k), m = missing(p);
    const hit = vs[mix(S.seed + ":" + p) % vs.length]; // 이 흐릿한 말은 비어 있는 값으로 들림
    if (i === hit) return m;
    const others = [0, 1, 2].filter(v => v !== m);
    return others[mix(S.seed + ":" + p + ":" + i) % others.length];
  }

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 3;
    const nearPlace = () => {
      if (ANY) return true;
      const p = K.player?.pos; if (!p) return false;
      const q = (K.transit?.places?.() || []).find(x => x.id === PLACE);
      return !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300;
    };
    const isOpen = () => ANY || (wd() !== 1 && h() >= 10 && h() < 20);
    const ready = () => d() - S.day >= GAP;
    function wish() {
      if (S.wishDay !== d() || !S.wish) { S.wishDay = d(); S.wish = PK.map((p, i) => mix("wish:" + d() + ":" + S.n + ":" + p + i) % 3); save(); }
      return S.wish;
    }
    const means = (p, i) => { const x = PARTS[p][2][i]; return x[1] === "v" ? habit(p, i) : x[1]; };
    const heard = (p, i) => S.heard[p + i];
    function cut(picks, photo) {
      if (!ready() || !isOpen()) return null;
      if (K.wallet && !K.wallet.spend(FEE, L("미용실", "Hair salon"))) return { broke: true };
      const w = wish(), got = PK.map((p, k) => (photo === k ? w[k] : means(p, picks[k])));
      PK.forEach((p, k) => { if (photo !== k && PARTS[p][2][picks[k]][1] === "v") S.heard[p + picks[k]] = got[k] + 1; });
      const score = got.filter((v, k) => v === w[k]).length;
      S.n++; S.day = d(); S.sum += score; S.best = Math.max(S.best, score); S.last = { day: d(), score, got, want: w.slice() }; S.wish = null; save();
      K.clock?.advance?.(40);
      K.rpg?.addXP?.(10 + score * 5, L("미용실", "Hair salon"));
      K.life?.add?.("fun", 2 + score);
      K.emit("haircut", { score, visit: S.n, photo: photo != null });
      return { score, got, want: w };
    }

    let dialog = null, note = null, picks = [null, null, null, null], photo = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "haircut"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("나가기", "Leave"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("💇 유성 동네 미용실", "💇 Neighborhood salon, Yuseong")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const greet = () => S.n >= 2 ? L(`"어, 왔어요? 지난번 머리 잘 버텼네. 오늘은 어떻게 해 줄까?" (단골 ${S.n + 1}번째)`, `"Oh, you're back! Last cut held up nicely. What are we doing today?" (visit ${S.n + 1})`)
      : S.n === 1 ? L(`"한 번 왔던 학생이죠? 앉아요."`, `"You've been here before, right? Have a seat."`) : L(`"어서 와요. 어떻게 잘라 줄까요?"`, `"Welcome. How would you like it?"`);
    function mirror(r) {
      const lines = { 4: L("거울을 보니 머릿속 그림 그대로다. 원장님이 뿌듯하게 고개를 끄덕인다.", "The mirror shows exactly the picture in your head. The owner nods, pleased."),
        3: L("거의 생각한 대로다. 한 군데만 살짝 다르지만 이 정도면 대성공.", "Almost exactly right. One small difference, but a big win."),
        2: L("반쯤 맞았다. 말이란 게 참 어렵다.", "Half right. Words are hard."),
        1: L("거울 속 사람이 낯설다. 말을 너무 믿었나 보다. 그래도 두 주면 자란다.", "A stranger in the mirror. You trusted words too much. It grows back in two weeks."),
        0: L("거울 속 사람이 많이 낯설다. 원장님도 같이 고개를 갸웃한다. 모자가 있었나...", "A total stranger in the mirror. The owner tilts their head too. Did you own a hat...") }[r.score];
      const diff = PK.map((p, k) => r.got[k] !== r.want[k] ? L(`${PARTS[p][0][0]}: ${PARTS[p][1][r.got[k]][0]} (생각한 건 ${PARTS[p][1][r.want[k]][0]})`, `${PARTS[p][0][1]}: ${PARTS[p][1][r.got[k]][1]} (wanted ${PARTS[p][1][r.want[k]][1]})`) : null).filter(Boolean);
      return lines + (diff.length ? " " + diff.join(", ") : "");
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (!nearPlace()) { parts.push(el("p", null, L("유성 정류장 근처 골목에 오래된 동네 미용실이 있어요. 화~일 10~20시.", "There's an old neighborhood salon in an alley near the Yuseong stop. Tue-Sun 10:00-20:00."))); return frame(parts); }
      if (!isOpen()) { parts.push(el("p", null, L("문에 '월요일은 쉽니다, 영업 10~20시' 쪽지.", "A note on the door: 'Closed Mondays, open 10:00-20:00'."))); return frame(parts); }
      if (!ready()) { parts.push(el("p", null, L(`머리 자른 지 ${d() - S.day}일. 원장님이 "아직 자를 게 없어요" 하고 웃는다. (${GAP}일마다)`, `${d() - S.day} days since your last cut. The owner laughs: "Nothing to cut yet." (every ${GAP} days)`))); return frame(parts); }
      const w = wish();
      parts.push(el("p", "say", greet()));
      parts.push(el("p", "sub", L("오늘 머릿속 그림: ", "Today's picture in your head: ") + PK.map((p, k) => P(PARTS[p][1][w[k]])).join(", ") + L(`. 13,000원.`, `. 13,000 won.`)));
      PK.forEach((p, k) => {
        parts.push(el("p", null, `${P(PARTS[p][0])}` + (photo === k ? L(" (사진 보여 줌)", " (showing a photo)") : "")));
        const row = el("div");
        PARTS[p][2].forEach((x, i) => {
          const hv = heard(p, i), tag = hv ? L(` = ${PARTS[p][1][hv - 1][0]}`, ` = ${PARTS[p][1][hv - 1][1]}`) : x[1] === "v" ? " ?" : "";
          const b = btn((picks[k] === i ? "✅ " : "") + `"${P(x[0])}"` + tag, () => { picks[k] = i; if (photo === k) photo = null; open(); });
          b.dataset.part = p; b.dataset.say = i; b.style.cssText += ";display:inline-block;margin:3px;white-space:normal"; row.append(b);
        });
        const ph = btn((photo === k ? "✅ " : "") + L("📱 사진 보여 주기", "📱 Show a photo"), () => { photo = photo === k ? null : k; picks[k] = picks[k] ?? 0; open(); });
        ph.dataset.photo = k; ph.style.cssText += ";display:inline-block;margin:3px"; row.append(ph);
        parts.push(row);
      });
      parts.push(el("p", "sub", L("또렷한 말은 그대로 통해요. '?' 붙은 말은 원장님이 어떻게 알아들을지 몰라요. 한 번 써 보면 수첩에 적혀요. 사진은 한 부위만.", "Clear phrases work as said. Phrases marked '?' depend on how the owner hears them; once you try one, it's noted. A photo covers only one part.")));
      if (picks.every(x => x != null)) {
        const go = btn(L("✂️ 이렇게 해 주세요", "✂️ Like that, please"), () => {
          const r = cut(picks, photo); picks = [null, null, null, null]; photo = null;
          note = r?.broke ? L("지갑이 모자라요.", "Not enough money.") : r ? mirror(r) : null; open();
        });
        go.dataset.cut = "1"; parts.push(go);
      }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (ANY || !nearPlace() || !isOpen() || !ready() || !S.n) return null;
      return { ic: "💇", color: "#c9a0dc", t: L("단골 미용실", "Your salon"), m: L(`머리 자른 지 ${d() - S.day}일`, `${d() - S.day} days since a cut`), go: open, later: true };
    });
    K.haircut = { open, wish, cut, heard, means, PARTS, get state() { return S; } };
  });
})();
