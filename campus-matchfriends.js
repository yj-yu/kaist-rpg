/* campus-matchfriends.js: 🔗 친구 이어 주기. 휴대폰 친구 탭. 서로 모르는 내 친구 둘(둘 다 우정 2단계 이상, 인맥 관계망에 줄이 없는 사이)을 한자리에 불러 소개한다.
   - 한 주에 한 번. 만날 곳(카페, 학식, 산책) 하나와 처음 꺼낼 이야기(둘의 좋아하는 것에서 나온 셋) 하나를 고른다.
   - 이야기가 둘 다 좋아하는 것이면 +2, 한 사람만이면 +1. 만날 곳이 둘 중 누구든 좋아하는 것과 맞으면 +1(카페=커피, 학식=도시락이나 과자, 산책=꽃이나 책).
   - 2점 넘으면 둘이 친구가 된다(이 모듈의 links에 저장, 둘 다 정 +1 why "matchfriends"). 1점 이하면 어색한 인사로 끝(다음 주에 다시).
   - 이어진 친구는 대화에서 서로 이야기를 꺼낸다(remarkHooks).
   이벤트 matchFriends {a, b, score, linked}
   API: KRPG.matchFriends = {open(), pairs(), meet(a, b, venue, topic), topics(a, b), linked(a, b), state}  저장 "kaist.matchfriends.v1"  끄기 ?matchfriends=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]matchfriends=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.matchfriends.v1";
  const TOPIC = { coffee: ["☕", ["요즘 맛있는 커피", "Good coffee lately"]], snack: ["🍪", ["편의점 신상 과자", "New convenience store snacks"]], meal: ["🍱", ["숨은 학식 메뉴", "Hidden cafeteria dishes"]], book: ["📕", ["최근 읽은 책", "Books we read lately"]], flower: ["🌷", ["캠퍼스 꽃길", "Flower paths on campus"]], gadget: ["🔋", ["새로 나온 기계", "New gadgets"]] };
  const VENUE = { cafe: ["☕", ["학교 앞 카페", "A cafe by campus"], ["coffee"]], hall: ["🍽️", ["학생식당", "The cafeteria"], ["meal", "snack"]], walk: ["🌳", ["오리연못 산책", "A walk by the duck pond"], ["flower", "book"]] };
  let S = { links: {}, week: -1, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, links: o.links || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const key = (a, b) => [a, b].sort().join("|");

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, week = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const likes = id => K.bonds?.likes?.(id) || [];
    const edgeOf = (a, b) => (K.bonds?.edges?.() || []).some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
    const linked = (a, b) => !!S.links[key(a, b)];
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    function pairs() {
      const f = friends(), out = [];
      for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) if (!edgeOf(f[i], f[j]) && !linked(f[i], f[j])) out.push([f[i], f[j]]);
      return out.sort((x, y) => mix("mp:" + week() + x.join()) - mix("mp:" + week() + y.join()));
    }
    function topics(a, b) {
      const u = [...new Set([...likes(a), ...likes(b)])].filter(k => TOPIC[k]);
      const other = Object.keys(TOPIC).filter(k => !u.includes(k)).sort((x, y) => mix("mt:" + a + b + x) - mix("mt:" + a + b + y));
      return [...u.slice(0, 2), ...other].slice(0, 3).sort((x, y) => mix("mo:" + a + b + x) - mix("mo:" + a + b + y));
    }
    const canMeet = () => S.week !== week();
    function meet(a, b, venue, topic) {
      if (!canMeet() || a === b || !VENUE[venue] || !TOPIC[topic] || !pairs().some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a))) return null;
      if (!topics(a, b).includes(topic)) return null;
      const la = likes(a), lb = likes(b);
      let score = (la.includes(topic) ? 1 : 0) + (lb.includes(topic) ? 1 : 0);
      if (VENUE[venue][2].some(k => la.includes(k) || lb.includes(k))) score++;
      const ok = score >= 2;
      S.week = week(); S.n++;
      if (ok) { S.links[key(a, b)] = { day: d(), topic }; K.bonds?.add?.(a, 1, "matchfriends"); K.bonds?.add?.(b, 1, "matchfriends"); }
      save();
      K.rpg?.addXP?.(ok ? 40 : 10, L("친구 이어 주기", "Introducing friends"));
      if (ok) K.life?.add?.("social", 15);
      K.emit("matchFriends", { a, b, score, linked: ok });
      return { score, linked: ok };
    }
    // 이어진 친구는 서로 이야기를 꺼낸다
    (K.remarkHooks = K.remarkHooks || []).push(id => {
      const ks = Object.keys(S.links).filter(k => k.split("|").includes(id)); if (!ks.length) return null;
      const k = ks[mix("mr:" + d() + id) % ks.length], other = k.split("|").find(x => x !== id), t = S.links[k];
      if (d() - t.day > 30 || mix("mrc:" + d() + id) % 3) return null;
      return L(`어제 ${jo(nm(other), "이랑", "랑")} ${P(TOPIC[t.topic][1])} 이야기 또 했어. 소개해 줘서 고마워.`, `${nm(other)} and I talked about ${P(TOPIC[t.topic][1]).toLowerCase()} again yesterday. Thanks for introducing us.`);
    });

    let dialog = null, sel = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "matchfriends"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔗 친구 이어 주기", "🔗 Introduce your friends")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, data, fn) => { const b = btn(label, fn); b.dataset[data[0]] = data[1]; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal;max-width:100%"; parts.push(b); };
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "matchfriends-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      const lk = Object.keys(S.links);
      if (lk.length) parts.push(el("p", "sub", L("내가 이어 준 친구: ", "Friends I've introduced: ") + lk.map(k => k.split("|").map(nm).join(" + ")).join(", ")));
      if (!canMeet()) { if (!msg) parts.push(el("p", null, L("이번 주엔 이미 자리를 만들었어요. 다음 주에 또 해요.", "You already set something up this week. Try again next week."))); sel = null; return frame(parts); }
      const ps = pairs();
      if (!sel) {
        if (!ps.length) { parts.push(el("p", null, L("서로 모르는 친한 친구 둘이 있으면 소개해 줄 수 있어요(둘 다 우정 2단계 이상).", "When two close friends don't know each other yet, you can introduce them (both bond level 2+)."))); return frame(parts); }
        parts.push(el("p", null, L("누구와 누구를 이어 줄까요? 좋아하는 게 겹치면 금방 친해져요.", "Who should meet whom? Shared likes make it click.")));
        for (const [a, b] of ps.slice(0, 6)) opt(parts, `${nm(a)} + ${nm(b)}`, ["pair", a + "|" + b], () => { sel = { a, b }; open(); });
        return frame(parts);
      }
      const { a, b } = sel;
      if (!sel.venue) {
        parts.push(el("p", null, L(`${nm(a)}, ${nm(b)}. 어디서 만나게 할까요?`, `${nm(a)} and ${nm(b)}. Where should they meet?`)));
        for (const v of Object.keys(VENUE)) opt(parts, `${VENUE[v][0]} ${P(VENUE[v][1])}`, ["venue", v], () => { sel.venue = v; open(); });
        opt(parts, L("↩ 다른 둘 고르기", "↩ Pick another pair"), ["back", "1"], () => { sel = null; open(); });
        return frame(parts);
      }
      parts.push(el("p", null, L(`${P(VENUE[sel.venue][1])}. 어색한 첫 몇 초, 무슨 이야기로 시작할까요?`, `${P(VENUE[sel.venue][1])}. Those awkward first seconds: what do you bring up?`)));
      for (const t of topics(a, b)) opt(parts, `${TOPIC[t][0]} ${P(TOPIC[t][1])}`, ["topic", t], () => {
        const r = meet(a, b, sel.venue, t); sel = null; if (!r) return open();
        open(r.linked ? [L(`이야기가 끊이지 않는다. 나는 어느새 듣기만 하고 있다.`, `The conversation doesn't stop. At some point you're just listening.`), L(`${nm(a)}: "왜 이제야 소개해 줬어?" ${nm(b)}: "다음엔 우리 둘이 먼저 보자!"`, `${nm(a)}: "Why didn't you introduce us sooner?" ${nm(b)}: "Next time, let's meet up ourselves!"`)] : L("인사는 했는데 대화가 자꾸 끊긴다. 둘 다 휴대폰을 만지작거린다. 다음 주에 다른 자리를 만들어 보자.", "They said hi, but the conversation keeps stalling. Both fiddle with their phones. Try another setup next week."));
      });
      frame(parts);
    }
    K.matchFriends = { open: m => { sel = null; open(m); }, pairs, meet, topics, linked, TOPIC, VENUE, get state() { return S; } };
  });
})();
