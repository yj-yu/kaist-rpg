/* campus-goosetalk.js: 🪿 거위말 첫걸음. '거위 통역사'(goose)와 친한 사이(우정 2단계)가 되고 열아흐레가 지나면, 통역사가 거위말 단어 넷과 규칙 하나를 가르쳐 준다. 한 번만.
   - 낮 8~17시 캠퍼스. 단어장: 꽉(먹이), 꾹(괜찮아), 끼룩(너), 꽥(저리 가). 같은 말을 두 번 하면 '없다, 아니다'.
   - 상황 넷에 맞는 거위말을 셋 중 고른다. 마지막엔 거위들이 나를 부르는 말을 직접 풀어 본다(친구 스토리의 '꽉꽉 꾹').
   - 우정 +4(셋 이상 +1, 넷 +1 더), 가방에 거위말 단어장.
   이벤트 gooseTalk {step: ask|done, hits}  why "goosetalk"
   API: KRPG.gooseTalk = {open(), offer(), solve(picks), SCENES, state}  저장 "kaist.goosetalk.v1"  끄기 ?goosetalk=0, 시험 ?goosetalkany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]goosetalk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.goosetalk.v1", ANY = /[?&]goosetalkany=1\b/.test(location.search), WHO = "goose";
  const DICT = [["꽉", ["먹이", "food"]], ["꾹", ["괜찮아", "okay"]], ["끼룩", ["너", "you"]], ["꽥", ["저리 가", "go away"]]];
  const EN = { "꽉": "Honk", "꾹": "Hoonk", "끼룩": "Kiruk", "꽥": "Quack", "꽉꽉": "Honk-honk", "꾹꾹": "Hoonk-hoonk" };
  const tr = s => L(s, s.split(" ").map((t, i) => i ? (EN[t] || t).toLowerCase() : EN[t] || t).join(" "));
  // 상황, 고를 것 셋, 정답 번호, 통역사 풀이
  const SCENES = [
    [["거위 한 마리가 다가와 내 손을 빤히 본다. 빵이 없다고 말하고 싶다.", "A goose walks up and stares at my hands. I want to say I have no bread."], ["꽉", "꽉꽉", "꽥"], 1, ["\"꽉은 먹이, 두 번이면 먹이 없음. '꽉' 하면 먹이 준다는 말이 돼서 큰일 나.\"", "\"Honk is food, twice means no food. Say it once and you've promised bread.\""]],
    [["아기 거위들이 줄지어 길을 건넌다. 천천히 가도 된다고 말해 주고 싶다.", "Goslings cross the path in a line. I want to tell them it's okay to go slow."], ["꽥", "꾹", "꾹꾹"], 1, ["\"꾹 하나면 괜찮아. 꾹꾹은 안 괜찮다는 뜻이고, 꽥은 비키라는 말이라 엄마 거위가 화내.\"", "\"One hoonk is okay. Hoonk-hoonk means not okay, and quack means move, which makes the mother angry.\""]],
    [["한 거위가 다리를 살짝 절며 걷는다. '너 괜찮아?' 하고 묻고 싶다.", "One goose limps a little. I want to ask, 'Are you okay?'"], ["끼룩 꾹", "끼룩 꽥", "꾹꾹"], 0, ["\"끼룩 꾹, 너 괜찮아. 끝을 올리면 물음이야. 끼룩 꽥이었으면 너 저리 가, 싸움 날 뻔했어.\"", "\"Kiruk hoonk, you okay. Raise the end and it's a question. Kiruk quack would be 'you, go away.' That starts a fight.\""]],
    [["거위들이 나를 보며 입을 모아 말한다. '끼룩 꽉꽉 꾹.' 무슨 뜻일까?", "The geese look at me and say together: 'Kiruk honk-honk hoonk.' What does it mean?"], [["너, 먹이 내놔", "You, hand over the food"], ["너, 먹이 없어도 괜찮아", "You, fine even without food"], ["너, 저리 가", "You, go away"]], 1, ["\"맞아. 먹이 안 줘도 괜찮은 사람. 거위 세계에선 제일 큰 칭찬이야. 내가 지어낸 거 아니라니까.\"", "\"Right. The one who's fine without bringing food. In goose society that's the highest praise. I didn't make it up, I swear.\""]]
  ];
  let S = { at: -1, done: false, hits: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
  const opt = o => (Array.isArray(o) ? P(o) : tr(o));

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("거위 통역사", "the goose interpreter"), emo = () => K.specials?.info?.(WHO)?.emoji || "🪿";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || (h() >= 8 && h() < 17));
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.goose_dict) I.goose_dict = { ic: "🪿", n: ["거위말 단어장", "A goose-speak wordbook"], price: 0, buff: 10, d: [`꽉, 꾹, 끼룩, 꽥. 통역사 글씨 옆에 내 글씨로 '꽉꽉 꾹'. 맞힌 상황 ${S.hits}개. 들고 있으면 10분 동안 XP +10%.`, `Honk, hoonk, kiruk, quack. Next to the interpreter's notes, 'honk-honk hoonk' in my handwriting. ${S.hits} scenes right. Holding it gives +10% XP for 10 min.`] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"거위들이 너한테 뭐라고 하는지 궁금하지? 낮에 캠퍼스에서 거위말 기초를 알려 줄게.\"", "\"Want to know what the geese call you? Meet me on campus in the daytime for basic goose-speak.\""));
      K.emit("gooseTalk", { step: "ask" });
      return true;
    }
    function solve(picks) {
      if (!can() || !Array.isArray(picks) || picks.length !== SCENES.length || picks.some(p => ![0, 1, 2].includes(p))) return null;
      const hits = picks.filter((p, i) => p === SCENES[i][2]).length;
      S.done = true; S.hits = hits; save();
      reg(); K.bag?.add?.("goose_dict", 1);
      K.bonds?.add?.(WHO, 4 + (hits >= 3 ? 1 : 0) + (hits === 4 ? 1 : 0), "goosetalk");
      K.rpg?.addXP?.(30 + hits * 10, L("거위말 첫걸음", "Goose-speak 101"));
      K.emit("gooseTalk", { step: "done", hits });
      return { hits };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 19 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "🪿", color: "#fdd835", t: L("거위말 첫걸음 배우기", "Learn goose-speak basics"), m: L("낮 8~17시 캠퍼스", "Daytime 8:00-17:00 on campus"), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null, picks = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "goosetalk"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🪿 거위말 첫걸음", "🪿 Goose-speak 101"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`네 상황 중 ${S.hits}개를 거위말로 풀었어요. 이제 거위들 말이 조금 들려요.`, `Got ${S.hits} of four scenes right in goose-speak. Now you can hear them a little.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("거위 통역사와 더 친해지면 거위말을 가르쳐 줄지도 몰라요.", "Get closer to the goose interpreter and they might teach you goose-speak."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("낮 8~17시에 캠퍼스에서 만나요.", "Meet on campus in the daytime, 8:00-17:00."))); return fin(); }
      picks = picks || [];
      const k = picks.length;
      if (k > 0) { const Q = SCENES[k - 1], ok = picks[k - 1] === Q[2]; parts.push(el("p", "say", `${emo()} ${nm()}: ${ok ? L("\"꾹! 잘했어.\" ", "\"Hoonk! Well done.\" ") : L("\"꾹꾹, 아니야.\" ", "\"Hoonk-hoonk, nope.\" ")}${P(Q[3])}`)); }
      if (k < SCENES.length) {
        const Q = SCENES[k];
        const dict = el("p", "sub"); dict.textContent = L("단어장: ", "Wordbook: ") + DICT.map(([w, m]) => `${tr(w)} = ${P(m)}`).join(", ") + L(". 두 번 말하면 '없다, 아니다'.", ". Say it twice for 'no, not'.");
        parts.push(el("p", "sub", L(`상황 ${k + 1}/${SCENES.length}`, `Scene ${k + 1}/${SCENES.length}`)), dict, el("p", "say", P(Q[0])));
        const sh = (k + S.at + 2) % 3;
        [0, 1, 2].map(j => (j + sh) % 3).forEach(i => { const b = btn(opt(Q[1][i]), () => { picks = [...picks, i]; open(); }); b.dataset.pick = i; parts.push(b); });
        return fin();
      }
      const ps = picks; picks = null; const r = solve(ps); if (!r) return open();
      const p = el("div"); p.id = "goosetalk-done";
      p.append(el("p", "say", `${emo()} ${nm()}: ${r.hits === 4 ? L("\"넷 다 맞혔어. 이제 내 통역 없어도 되겠다. 조금 섭섭하네. 꽉꽉 꾹.\"", "\"All four. You won't need my interpreting anymore. A little sad, honestly. Honk-honk hoonk.\"") : L("\"처음엔 다 꽥 소리로 들려. 그래도 거위들은 네가 애쓰는 거 알아.\"", "\"At first it all sounds like quacking. But the geese know you're trying.\"")}`), el("p", "sub", L("거위말 단어장을 받았어요.", "You got a goose-speak wordbook.")));
      open(p);
    }
    K.gooseTalk = { open, offer, solve, SCENES, get state() { return S; } };
  });
})();
