/* 이어 준 인연: 친구 모임(campus-gathering.js)에서 처음 만난 두 사람이 그 뒤로 조금씩 가까워진다.
   둘 중 한 사람과 이야기하면(하루 한 번) 다른 사람 이야기를 꺼내고, 세 번 쌓이면 둘이 친구가 됐다는 소식과 함께 둘 다 우정 +5, XP 60.
   특수 인물 수첩 아래(인맥 창)에서 내가 이어 준 쌍을 본다(휴대폰 인맥 앱이 열 때 함께 보임).
   이벤트 friendWeb {a, b}
   API: KRPG.friendWeb = {pairs(), state}  저장 localStorage "kaist.friendweb.v1" {p:{"a|b":n}, day:{id:d}, done:{"a|b":1}} */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]friendweb=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.friendweb.v1", NEED = 3;
  let S = { p: {}, day: {}, done: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { p: o.p || {}, day: o.day || {}, done: o.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const MID = [
    ["지난번 모임에서 만난 {o} 있잖아. 어제 학식 줄에서 또 마주쳤어.", "Remember {o} from the gathering? Ran into them in the cafeteria line yesterday."],
    ["{o}가 추천해 준 노래 듣는 중. 생각보다 좋아.", "I'm listening to a song {o} recommended. Better than I expected."],
    ["{o}랑 단톡방이 생겼어. 아직 이모티콘만 오가.", "{o} and I have a chat now. Just stickers so far."],
    ["{o}한테 빌린 우산 돌려줘야 하는데. 핑계 삼아 또 보려고.", "I need to return {o}'s umbrella. Good excuse to meet again."]
  ];
  const DONE = [
    ["🫂 {a}와 {b}가 이제 서로 편하게 지낸대요. 둘 다 '네 덕분'이라고 해요.", "🫂 {a} and {b} are friends now. Both say it's thanks to you."],
    ["🫂 {a}와 {b}가 같이 산책하는 걸 봤다는 소문. 모임을 연 보람이 있네요.", "🫂 Word is {a} and {b} were seen on a walk together. That gathering paid off."]
  ];
  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
    const pairsOf = id => Object.keys(K.gathering?.state?.met || {}).filter(k => !S.done[k] && k.split("|").includes(id));
    K.on("specialTalk", e => {
      const id = e?.id; if (!id || S.day[id] === day()) return;
      const ks = pairsOf(id); if (!ks.length) return;
      const k = ks[0], o = k.split("|").find(x => x !== id);
      S.day[id] = day(); S.p[k] = (S.p[k] || 0) + 1;
      if (S.p[k] >= NEED) {
        S.done[k] = 1; save();
        const [a, b] = k.split("|"), t = DONE[Object.keys(S.done).length % DONE.length];
        K.bonds?.add?.(a, 5, "friendweb"); K.bonds?.add?.(b, 5, "friendweb"); K.rpg?.addXP?.(60, L("이어 준 인연", "A friendship you started"));
        setTimeout(() => K.toast?.(L(t[0].replace("{a}", nm(a)).replace("{b}", jo(nm(b), "이", "가")), t[1].replace("{a}", nm(a)).replace("{b}", nm(b))) + " (+60 XP)", true), 1200);
        K.emit("friendWeb", { a, b });
      } else {
        save(); const t = MID[(S.p[k] + id.length) % MID.length];
        setTimeout(() => K.toast?.(`${emo(id)} ${nm(id)}: ` + L(t[0].replace("{o}", nm(o)), t[1].replace("{o}", nm(o))) + L(` (인연 ${S.p[k]}/${NEED})`, ` (bond ${S.p[k]}/${NEED})`)), 1200);
      }
    });
    // 인맥 창이 열리면 아래에 내가 이어 준 쌍
    const obs = () => {
      const dl = document.getElementById("bonds"); if (!dl?.open || dl.querySelector("#friendweb-row")) return;
      const all = Object.keys(K.gathering?.state?.met || {}); if (!all.length) return;
      const box = document.createElement("div"); box.id = "friendweb-row"; box.className = "fact";
      box.textContent = "🫂 " + L("내가 이어 준 인연: ", "Friendships I started: ") + all.map(k => { const [a, b] = k.split("|"); return `${emo(a)}${nm(a)} + ${emo(b)}${nm(b)} ${S.done[k] ? "✓" : `${S.p[k] || 0}/${NEED}`}`; }).join(", ");
      const r = dl.querySelector(".row"); if (r) r.before(box); else dl.append(box);
    };
    // 인맥 창 열기를 감싸 열릴 때 한 번 붙인다(인맥 모듈이 먼저 준비되니 조금 기다린다)
    const wrap = () => { const B = K.bonds; if (!B?.open || B.open.__fw) return; const o = B.open; B.open = (...a) => { const r = o(...a); setTimeout(obs, 60); return r; }; B.open.__fw = 1; };
    wrap(); setTimeout(wrap, 2000);
    K.friendWeb = { pairs: () => Object.keys(K.gathering?.state?.met || {}).map(k => ({ k, n: S.p[k] || 0, done: !!S.done[k] })), get state() { return S; } };
  });
})();
