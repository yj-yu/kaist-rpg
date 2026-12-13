/* campus-sickday.js: 🤒 아픈 친구 병문안. 열흘쯤마다 우정 2단계 이상 친구 한 명이 감기에 걸렸다고 연락한다.
   - 이틀 안에 아무 기숙사 카드에서 '병문안'으로 먹을 것을 가져간다. 가방의 직접 만든 요리(campus-cooking dish_*), 빵(campus-bakery bread_*), 편의점 먹을거리, 또는 감기약(4천 원).
   - 속 편한 요리(김치찌개, 토마토 달걀볶음, 오믈렛, 달걀 라면)는 우정 +10, 다른 요리 +8, 매운 요리는 "아픈데 매운 건..." +3, 빵 +6, 편의점 것 +4, 감기약 +5.
   - 다음 날 다 나은 친구가 고맙다는 연락. 기한을 넘기면 "혼자 잘 버텼어" 하고 끝(벌 없음).
   이벤트 sickAsk {id}, sickVisit {id, item, n}
   API: KRPG.sickDay = {cur, ask(id), visit(item), foods(), state}  저장 "kaist.sickday.v1"  끄기 ?sickday=0, 시험 ?sicknow=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sickday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.sickday.v1", NOW = /[?&]sicknow=1\b/.test(location.search), MED = 4000;
  let S = { cur: null, next: 4, n: 0, thank: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const SOFT = ["dish_kimchistew", "dish_tomatoegg", "dish_omelet", "dish_eggramen"], SPICY = ["dish_tteokbokki", "dish_rabokki", "dish_budae"];
  const STORE = ["milk", "ramen", "choco"];
  const hash = s => { let h = 5; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const cands = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const inv = () => K.bag?.state?.inv || {};
    const foods = () => Object.keys(inv()).filter(k => inv()[k] > 0 && (k.startsWith("dish_") || k.startsWith("bread_") || STORE.includes(k)));
    const worth = k => SOFT.includes(k) ? 10 : SPICY.includes(k) ? 3 : k.startsWith("dish_") ? 8 : k.startsWith("bread_") ? 6 : k === "med" ? 5 : 4;
    function ask(id) {
      if (S.cur || !id) return null;
      S.cur = { id, day: d() }; save();
      K.toast?.(`🤒 ${emo(id)} ${nm(id)}: ` + L("\"나 감기 걸렸나 봐... 오늘 수업 다 못 가. 기숙사에서 누워 있어.\"", "\"I think I caught a cold... Skipping all my classes. Lying in bed at the dorm.\""), true);
      K.emit("sickAsk", { id });
      return S.cur;
    }
    const take = k => { const v = inv(); if (!(v[k] > 0)) return false; v[k]--; if (!v[k]) delete v[k]; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {} return true; };
    function visit(item) {
      const c = S.cur; if (!c) return null;
      if (item === "med") { if (K.wallet && !K.wallet.spend?.(MED, L("감기약", "Cold medicine"))) return { poor: true }; }
      else if (!take(item)) return null;
      const n = worth(item);
      S.cur = null; S.n++; S.thank = { id: c.id, day: d() + 1 }; S.next = d() + 8 + hash("sk" + d()) % 5; save();
      K.bonds?.add?.(c.id, n, "sickVisit"); K.rpg?.addXP?.(25, L("병문안", "Sick visit"));
      K.emit("sickVisit", { id: c.id, item, n });
      return { id: c.id, item, n };
    }
    const itemName = k => k === "med" ? L("💊 감기약", "💊 Cold medicine") : (it => it ? `${it.ic} ${P(it.n)}` : k)(K.bag?.ITEMS?.[k]);
    function reaction(r) {
      if (SOFT.includes(r.item)) return L("\"속이 다 풀린다... 이거 직접 만든 거야? 나 울 것 같아.\"", "\"That settles my stomach... You made this yourself? I might cry.\"");
      if (SPICY.includes(r.item)) return L("\"고마운데... 아픈데 매운 건 좀. 나으면 꼭 먹을게.\"", "\"Thanks, but... spicy when I'm sick? I'll eat it when I'm better.\"");
      if (r.item.startsWith("dish_")) return L("\"직접 만들어 왔다고? 감기 걸린 보람이 있네.\"", "\"You cooked for me? Worth catching a cold for.\"");
      if (r.item.startsWith("bread_")) return L("\"그 빵집 줄 길잖아. 나 때문에 서 준 거야?\"", "\"That bakery line is so long. You waited for me?\"");
      if (r.item === "med") return L("\"약까지 사 왔어? 엄마보다 낫다.\"", "\"You even brought medicine? Better than my mom.\"");
      return L("\"오, 딱 먹고 싶던 거야. 고마워.\"", "\"Oh, just what I wanted. Thanks.\"");
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sickday"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const c = S.cur; const parts = [el("h2", null, L("🤒 병문안", "🤒 Sick visit"))];
      if (!c) { parts.push(el("p", null, L("지금 아픈 친구는 없어요.", "No one's sick right now."))); return frame(parts); }
      parts.push(el("p", null, L(`${emo(c.id)} ${nm(c.id)}, 이불을 턱까지 덮고 코를 훌쩍인다. 뭘 건넬까?`, `${emo(c.id)} ${nm(c.id)} is under the covers up to the chin, sniffling. What do you bring?`)));
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:4px";
      for (const k of [...foods(), "med"]) { const b = btn(itemName(k) + (k === "med" ? ` (${MED.toLocaleString()}${L("원", " won")})` : ` x${inv()[k]}`), () => { const r = visit(k); if (!r) return; if (r.poor) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); const ps = [el("h2", null, L("🤒 병문안", "🤒 Sick visit")), el("h3", null, itemName(r.item)), el("p", null, `${nm(r.id)}: ${reaction(r)}`), el("p", "sub", L(`우정 +${r.n}`, `+${r.n} friendship`))]; ps[1].id = "sick-done"; frame(ps); }); b.dataset.item = k; b.style.textAlign = "left"; box.append(b); }
      if (!foods().length) parts.push(el("p", "sub", L("가방에 먹을 게 없다. 기숙사 주방에서 요리하거나 빵을 사 오면 더 좋아한다.", "Nothing to eat in your bag. Cooking in the dorm kitchen or bringing bread would mean more.")));
      parts.push(box); frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !S.cur) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#sick-card")?.remove();
      const box = el("div", "fact"); box.id = "sick-card";
      const b = btn(L(`🤒 ${nm(S.cur.id)} 병문안 가기`, `🤒 Visit ${nm(S.cur.id)}`), () => { K.closeCard?.(); open(); }); b.id = "sick-open"; b.style.color = ""; box.append(b); row.before(box);
    });
    let acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 4000) return; acc = now;
      const h = K.clock?.hour ?? 12;
      if (S.cur && d() - S.cur.day >= 2) { const c = S.cur; S.cur = null; S.next = d() + 8; save(); K.toast?.(`🙂 ${nm(c.id)}: ` + L("\"감기 다 나았어. 혼자 잘 버텼다!\"", "\"Over my cold. Toughed it out alone!\"")); }
      if (S.thank && d() >= S.thank.day && h >= 9) { const t = S.thank; S.thank = null; save(); K.toast?.(`💌 ${nm(t.id)}: ` + L("\"다 나았어! 어제 진짜 고마웠어. 이번 주 밥은 내가 산다.\"", "\"All better! Thanks so much for yesterday. Dinner's on me this week.\""), true); }
      if (S.cur || (!(NOW && !S.n) && (d() < S.next || h < 8 || h >= 20 || Math.random() > 0.1))) return;
      const cs = cands(); if (!cs.length) return;
      ask(cs[hash("sick" + d()) % cs.length]);
    });
    (K.goalHooks = K.goalHooks || []).push(() => S.cur ? { ic: "🤒", color: "#7aa0c8", t: L(`${nm(S.cur.id)} 병문안`, `Visit ${nm(S.cur.id)}`), m: L("기숙사 카드에서, 먹을 것을 챙겨서", "From a dorm card, bring food"), go: () => open() } : null);
    K.sickDay = { ask, visit, foods, open, get cur() { return S.cur; }, get state() { return S; } };
  });
})();
