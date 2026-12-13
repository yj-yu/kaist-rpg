/* campus-festposter.js: 🎪 포스터 속 내 이름. '축제 준비위원'(festprep)과 친한 사이(우정 2단계)가 되고 서른 날이 지나면, 선배가 "내년 포스터에 몰래 네 이름 넣을게"라던 약속을 꺼낸다. 한 번만.
   - 1단계 시안: 그림(셋 중 하나)과 바탕색(셋 중 하나)을 골라 준다. 선배 우정 +2.
   - 2단계 찾기: 이레 뒤 캠퍼스 게시판에 포스터가 붙는다(캠퍼스, 8~22시). 선배가 숨긴 자리는 여섯 곳 가운데 하나, 힌트 한 줄만 준다.
     세 번 안에 찾으면 우정 +5(한 번에 찾으면 +1 더), 가방에 포스터 한 장. 못 찾으면 선배가 웃으며 알려 주고 +3.
   이벤트 festPoster {step: ask|draft|found, tries, ok}  why "festposter"
   API: KRPG.festPoster = {open(), offer(), draft(art,color), guess(spot), spot(), state}  저장 "kaist.festposter.v1"  끄기 ?festposter=0, 시험 ?festposterany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]festposter=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.festposter.v1", ANY = /[?&]festposterany=1\b/.test(location.search), WHO = "festprep";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const ARTS = [["🦢", ["연못 위 거위 떼", "Geese on the pond"]], ["🌌", ["노천극장 위 별자리", "Constellations over the amphitheater"]], ["🎆", ["갑천 위 불꽃", "Fireworks over the Gapcheon"]]];
  const COLORS = [["🟣", ["보라 노을", "Violet sunset"]], ["🟡", ["개나리 노랑", "Forsythia yellow"]], ["🔵", ["새벽 파랑", "Dawn blue"]]];
  // 숨긴 자리 여섯: 이름, 힌트
  const SPOTS = [
    [["거위 날개 깃털 사이", "Between the goose's wing feathers"], ["\"날아갈 것 같은 데 붙였어.\"", "\"I put it somewhere that looks ready to fly.\""]],
    [["무대 조명 기둥 아래", "Under the stage light pole"], ["\"빛이 제일 먼저 닿는 데 밑이야.\"", "\"Below where the light lands first.\""]],
    [["날짜 숫자 '0' 속", "Inside the '0' of the date"], ["\"동그라미 안에 들어가 있어.\"", "\"It's sitting inside a circle.\""]],
    [["맨 아래 후원 글씨 줄", "In the sponsor line at the very bottom"], ["\"다들 절대 안 읽는 줄 알지?\"", "\"You know that line nobody ever reads?\""]],
    [["풍선 끈 끝", "At the end of a balloon string"], ["\"놓치면 날아가 버리는 거 끝에.\"", "\"At the end of something that flies off if you let go.\""]],
    [["오른쪽 위 학교 상징 옆", "Next to the school emblem, top right"], ["\"제일 높은 사람 옆자리에 몰래.\"", "\"Sneaked next to the most important one.\""]]
  ];
  let S = { at: -1, art: -1, color: -1, draftAt: -1, tries: 0, done: false, ok: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("축제 준비위원", "the festival organizer"), emo = () => K.specials?.info?.(WHO)?.emoji || "🎪";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const posted = () => S.draftAt >= 0 && (ANY || d() >= S.draftAt + 7);
    const can = () => active() && posted() && (ANY || (h() >= 8 && h() < 22)) && onCampus();
    const spot = () => mix(S.at + ":poster:" + S.art + S.color) % SPOTS.length;
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.walkphoto_poster) I.walkphoto_poster = { ic: "🎪", n: ["내 이름 숨은 축제 포스터", "Festival poster with my hidden name"], price: 0, buff: 10, d: [`${P(ARTS[S.art]?.[1] || ARTS[0][1])}, ${P(COLORS[S.color]?.[1] || COLORS[0][1])} 바탕. ${P(SPOTS[spot()][0])}에 내 이름이 깨알같이. 보고 있으면 10분 동안 XP +10%.`, `${P(ARTS[S.art]?.[1] || ARTS[0][1])} on ${P(COLORS[S.color]?.[1] || COLORS[0][1]).toLowerCase()}. My name, tiny, ${P(SPOTS[spot()][0]).toLowerCase()}. Looking at it gives +10% XP for 10 min.`] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"다음 축제 포스터 시안 잡는 중인데, 네 눈으로 한 번 골라 줄래? 약속한 것도 있고.\"", "\"I'm drafting the next festival poster. Pick with your eyes? There's that promise, too.\""));
      K.emit("festPoster", { step: "ask" });
      return true;
    }
    function draft(a, c) {
      if (!active() || S.draftAt >= 0 || !ARTS[a] || !COLORS[c]) return null;
      S.art = a; S.color = c; S.draftAt = d(); save();
      K.bonds?.add?.(WHO, 2, "festposter");
      K.emit("festPoster", { step: "draft", art: a, color: c });
      return { posted: S.draftAt + 7 };
    }
    function guess(i) {
      if (!can() || !SPOTS[i]) return null;
      S.tries++;
      const hit = i === spot();
      if (!hit && S.tries < 3) { save(); return { hit: false, tries: S.tries }; }
      S.done = true; S.ok = hit; save();
      reg(); K.bag?.add?.("walkphoto_poster", 1);
      K.bonds?.add?.(WHO, hit ? (S.tries === 1 ? 6 : 5) : 3, "festposter");
      K.rpg?.addXP?.(hit ? 50 : 25, L("포스터 속 내 이름", "My name in the poster"));
      K.emit("festPoster", { step: "found", tries: S.tries, ok: hit });
      return { hit, tries: S.tries, done: true };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 30 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      if (S.draftAt < 0) return { ic: "🎪", color: "#db2777", t: L("축제 포스터 시안 고르기", "Pick the festival poster draft"), m: L("그림과 바탕색 하나씩", "One picture, one color"), go: () => open() };
      if (!posted()) return { ic: "🎪", color: "#db2777", t: L("축제 포스터 기다리기", "Wait for the festival poster"), m: L(`${S.draftAt + 7 - d()}일 뒤 캠퍼스 게시판에`, `On campus boards in ${S.draftAt + 7 - d()} days`), later: true };
      return { ic: "🎪", color: "#db2777", t: L("포스터에서 내 이름 찾기", "Find my name in the poster"), m: L(`캠퍼스 게시판, 남은 기회 ${3 - S.tries}번`, `Campus boards, ${3 - S.tries} tries left`), go: can() ? () => open() : undefined };
    });
    let dialog = null, pickArt = -1;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "festposter"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎪 포스터 속 내 이름", "🎪 My name in the poster"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { pickArt = -1; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`포스터 ${P(SPOTS[spot()][0])}에 내 이름이 있어요. 아는 사람만 알아요.`, `My name is on the poster, ${P(SPOTS[spot()][0]).toLowerCase()}. Only those who know, know.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("축제 준비위원과 더 친해지면 같이 만들 게 생길지도 몰라요.", "Get closer to the festival organizer and there may be something to make together."))); return fin(); }
      if (S.draftAt < 0) {
        if (pickArt < 0) {
          parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"축제는 끝나면 다 치우잖아. 포스터는 남아. 그림부터 골라 줘.\"", "\"Everything gets cleaned up after a festival. The poster stays. Pick the picture first.\"")}`));
          ARTS.forEach((a, i) => { const b = btn(`${a[0]} ${P(a[1])}`, () => { pickArt = i; open(); }); b.dataset.art = i; parts.push(b); });
          return fin();
        }
        parts.push(el("p", "sub", `${ARTS[pickArt][0]} ${P(ARTS[pickArt][1])}`), el("p", null, L("바탕색은?", "Background color?")));
        COLORS.forEach((c, i) => { const b = btn(`${c[0]} ${P(c[1])}`, () => {
          const a = pickArt; pickArt = -1; const r = draft(a, i); if (!r) return open();
          const p = el("div"); p.id = "festposter-draft";
          p.append(el("p", "say", `${emo()} ${nm()}: ${L("\"좋아, 이걸로 간다. 이레 뒤에 게시판에 붙을 거야. 네 이름은... 어디 숨겼는지는 비밀.\"", "\"Great, going with this. It'll be on the boards in a week. Your name... where I hid it is a secret.\"")}`));
          open(p);
        }); b.dataset.color = i; parts.push(b); });
        return fin();
      }
      if (!posted()) { parts.push(el("p", null, L(`포스터는 ${S.draftAt + 7 - d()}일 뒤 캠퍼스 게시판에 붙어요.`, `The poster goes up on campus boards in ${S.draftAt + 7 - d()} days.`))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("캠퍼스 게시판에서 8~22시에 볼 수 있어요.", "See it on campus boards, 8:00-22:00."))); return fin(); }
      parts.push(el("p", null, L(`게시판에 ${P(ARTS[S.art][1])} 포스터가 붙었다. ${P(COLORS[S.color][1])} 바탕이 눈에 확 띈다.`, `The poster is up: ${P(ARTS[S.art][1]).toLowerCase()} on ${P(COLORS[S.color][1]).toLowerCase()}. It really pops.`)),
        el("p", "say", `${emo()} ${nm()}: ${P(SPOTS[spot()][1])}`), Object.assign(el("p", "sub", L(`남은 기회 ${3 - S.tries}번`, `${3 - S.tries} tries left`)), { id: "festposter-left" }));
      SPOTS.forEach((s, i) => { const b = btn(`🔍 ${P(s[0])}`, () => {
        const r = guess(i); if (!r) return open();
        if (!r.done) { const p = el("p", "sub", L("여기엔 없다. 다시 보자.", "Not here. Look again.")); p.id = "festposter-miss"; dialog.querySelector("#festposter-miss")?.remove(); b.disabled = true; b.after(p); const tl = dialog.querySelector("#festposter-left"); if (tl) tl.textContent = L(`남은 기회 ${3 - S.tries}번`, `${3 - S.tries} tries left`); return; }
        const p = el("div"); p.id = "festposter-done";
        p.append(el("p", null, r.hit ? L("찾았다. 깨알 같은 글씨로 내 이름이 있다.", "Found it. My name in tiny letters.") : L(`선배가 웃으며 ${jo(P(SPOTS[spot()][0]), "을", "를")} 가리킨다.`, `Your senior laughs and points: ${P(SPOTS[spot()][0]).toLowerCase()}.`)),
          el("p", "say", `${emo()} ${nm()}: ${r.hit ? L("\"역시 찾을 줄 알았어. 축제는 끝나도 이건 안 떼.\"", "\"Knew you'd find it. The festival ends, but this stays up.\"") : L("\"너무 잘 숨겼나? 그래도 거기 있는 건 진짜야.\"", "\"Hid it too well? It's still really there.\"")}`),
          el("p", "sub", L("포스터 한 장을 가방에 챙겼어요.", "You tucked a copy of the poster in your bag.")));
        open(p);
      }); b.dataset.spot = i; parts.push(b); });
      fin();
    }
    K.festPoster = { open, offer, draft, guess, spot, get state() { return S; } };
  });
})();
