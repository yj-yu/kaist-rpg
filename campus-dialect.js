/* campus-dialect.js: 📗 충청 말 수첩(휴대폰 앱). 대전 동네 이웃(campus-townfolk.js)과 이야기하면 가끔 충청 말 한마디를 듣는다.
   - 들은 말은 수첩에 "?"로 적힌다. 앱에서 뜻 셋 가운데 하나를 골라 맞히면 익힌 말이 된다(틀리면 다음에 다시).
   - 익힌 말이 셋 넘으면 이웃이 알아챈다: 이웃마다 한 번, "말 배웠네유" 하며 마음 +1.
   - 말투를 놀리는 게 아니라 동네 사람들 말을 배우는 수첩이다. 뜻풀이는 널리 알려진 쓰임만.
   이벤트 dialect {k, ok}
   API: KRPG.dialect = {open(), hear(k), guess(k, i), known(), PHRASES, state}  저장 "kaist.dialect.v1"  끄기 ?dialect=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dialect=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.dialect.v1";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  // [말, 뜻(한, 영), 들은 장면(한, 영)]
  const PHRASES = {
    gwaen: ["괜찮아유", ["괜찮아요", "It's fine / No worries"], ["버스 놓쳤다는 말에 이웃이 손을 휘휘 저으며", "Waving off your missed bus"]],
    geuryeo: ["그려", ["그래, 맞아", "Yeah, right"], ["고개를 끄덕이며", "With a nod"]],
    naepdwo: ["냅둬유", ["놔둬요, 그냥 둬요", "Leave it be"], ["떨어진 귤을 주우려 하자", "When you reach for a dropped tangerine"]],
    mwoyeo: ["뭐여", ["뭐야", "What's that? / What?"], ["네 가방 고리를 보더니", "Spotting your bag charm"]],
    gyeo: ["겨?", ["그래? 정말?", "Really? Is that so?"], ["시험 끝났다는 말에", "Hearing your exams are over"]],
    yokbwa: ["욕봤어유", ["수고했어요", "Thanks for your trouble / Good work"], ["부탁 들어준 걸 알고", "After you helped out"]],
    eolleung: ["얼릉 와", ["빨리 와", "Come quick"], ["전 부치는 냄새 사이로", "Over the smell of frying pancakes"]],
    wodi: ["워디 가?", ["어디 가?", "Where you headed?"], ["정류장 쪽으로 걷는 널 보고", "Seeing you walk to the stop"]],
    gaegal: ["개갈 안 나", ["시원찮다, 영 별로다", "Not great, kind of lame"], ["오늘 날씨를 두고", "About today's weather"]],
    waegeurya: ["왜 그랴", ["왜 그래", "What's wrong?"], ["한숨 쉬는 너에게", "When you sigh"]],
    kkeum: ["많구먼유", ["많네요", "That's quite a lot"], ["장바구니를 들여다보며", "Peeking into your shopping bag"]],
    sigeum: ["천천히 혀", ["천천히 해", "Take it slow"], ["서두르는 너를 보고", "Watching you rush"]]
  };
  const ROM = {"gwaen": "gwaenchanayu", "geuryeo": "geuryeo", "naepdwo": "naepdwoyu", "mwoyeo": "mwoyeo", "gyeo": "gyeo", "yokbwa": "yokbwasseoyu", "eolleung": "eolleung wa", "wodi": "wodi ga", "gaegal": "gaegal an na", "waegeurya": "wae geurya", "kkeum": "mangumeonyu", "sigeum": "cheoncheonhi hyeo"};
  // 영어 화면에선 말 옆에 소리 나는 대로 로마자
  const say = k => L(PHRASES[k][0], `${PHRASES[k][0]} (${ROM[k]})`);
  const PK = Object.keys(PHRASES);
  let S = { heard: {}, know: {}, praised: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, heard: o.heard || {}, know: o.know || {}, praised: o.praised || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const known = () => PK.filter(k => S.know[k]);
    function hear(k) {
      if (!PHRASES[k] || S.heard[k] != null) return false;
      S.heard[k] = d(); save();
      const p = PHRASES[k];
      K.toast?.(L(`📗 ${p[2][0]} "${p[0]}". 수첩에 적어 뒀다. 무슨 뜻일까?`, `📗 ${p[2][1]}: "${say(k)}." Jotted it in your notebook. What could it mean?`));
      return true;
    }
    // 뜻 보기 셋(정답 하나): 순서는 말마다 고정
    const choices = k => { const others = PK.filter(x => x !== k).sort((a, b) => mix(k + a) - mix(k + b)).slice(0, 2); return [k, ...others].sort((a, b) => mix("o" + k + a) - mix("o" + k + b)); };
    function guess(k, pick) {
      if (S.heard[k] == null || S.know[k]) return null;
      const ok = pick === k; S.n++;
      if (ok) { S.know[k] = 1; K.rpg?.addXP?.(10, L("충청 말 배우기", "Learning local speech")); }
      save(); K.emit("dialect", { k, ok }); return { ok };
    }
    K.on("townfolk", e => {
      if (!e?.id) return;
      // 익힌 말이 셋 넘으면 이웃마다 한 번 알아챈다
      if (e.step === "chat" && known().length >= 3 && !S.praised[e.id]) {
        S.praised[e.id] = 1; save(); K.townfolk?.heartUp?.(e.id, 1);
        setTimeout(() => K.toast?.(L(`📗 "${PHRASES[known()[0]][0]}" 하고 말했더니 이웃이 웃었다. "말 배웠네유!"`, `📗 You said "${say(known()[0])}" and your neighbor laughed. "Look who's learning our talk!"`), true), 1600);
      }
      // 아직 못 들은 말 하나를 들을 수도 있다(이웃과 날에 따라 둘에 하나)
      const left = PK.filter(k => S.heard[k] == null); if (!left.length) return;
      if (e.step !== "meet" && mix(`dl:${d()}:${e.id}`) % 2) return;
      setTimeout(() => hear(left[mix(`dk:${d()}:${e.id}`) % left.length]), 900);
    });

    let dialog = null;
    function open(msg) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dialect"; document.body.append(dialog); }
      const parts = [el("h2", null, L("📗 충청 말 수첩", "📗 Local speech notebook"))];
      if (msg) parts.push(el("p", "say", msg));
      const heard = PK.filter(k => S.heard[k] != null);
      parts.push(el("p", "sub", L(`들은 말 ${heard.length}/${PK.length}, 익힌 말 ${known().length}. 동네 이웃과 이야기하면 들을 수 있어요.`, `Heard ${heard.length}/${PK.length}, learned ${known().length}. Chat with neighbors downtown to hear more.`)));
      for (const k of heard) {
        const p = PHRASES[k], box = el("div", "fact"); box.dataset.k = k;
        if (S.know[k]) { box.append(el("p", null, `✅ "${say(k)}" = ${P(p[1])}`)); }
        else {
          box.append(el("p", null, L(`❓ "${p[0]}" (${p[2][0]})`, `❓ "${say(k)}" (${p[2][1]})`)));
          const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const c of choices(k)) { const b = btn(P(PHRASES[c][1]), () => { const r = guess(k, c); open(r?.ok ? L(`맞아요! "${p[0]}"는 "${PHRASES[k][1][0]}".`, `Right! "${say(k)}" means "${PHRASES[k][1][1]}".`) : L("음, 아닌 것 같아요. 다음에 또 들어 봐요.", "Hmm, probably not. Listen again next time.")); }); b.dataset.pick = c; row.append(b); }
          box.append(row);
        }
        parts.push(box);
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.dialect = { open, hear, guess, known, choices, PHRASES, get state() { return S; } };
  });
})();
