/* campus-lastbus.js: 🌙 막차 놓친 밤. 시내 동네(260m 안)에서 막차가 끊긴 뒤 버스를 타려 하면(busMissed) 고를 길을 보여 준다.
   - 🚕 택시(campus-taxi 창), ♨️ 찜질방에서 첫차 기다리기(9천 원, 5:30까지 자고 기운 +70, 밤 손님 이야기 하나),
     🏠 이사 간 친구 집에서 하룻밤(campus-moving 마지막 이사가 이 동네일 때, 우정 +5, 아침밥), 🚶 첫차까지 걷기 구경(캠퍼스까지 걷진 않고 동네 밤 풍경, 재미 +, 기운 -).
   - 찜질방 이야기는 다섯 가지 중 하나(날짜로). 하룻밤 한 번.
   이벤트 lastBus {how, place}
   API: KRPG.lastBus = {open(place), pick(how), state}  저장 "kaist.lastbus.v1"  끄기 ?lastbus=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lastbus=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.lastbus.v1", FEE = 9000;
  let S = { n: 0, sauna: 0, crash: 0, walk: 0, taxi: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const SAUNA = [
    ["옆자리 아저씨가 계란을 두 개 까서 하나를 건넨다. \"막차 놓쳤지? 나도 삼십 년째 놓쳐.\"", "The man next to you peels two eggs and hands you one. \"Missed the last bus? Me too, for thirty years.\""],
    ["수면실 TV에서 옛날 사극이 나온다. 아무도 안 보는데 아무도 안 끈다.", "An old period drama plays in the sleep room. Nobody watches, nobody turns it off."],
    ["식혜 한 캔을 마시고 양머리 수건을 접었다. 거울 속 내가 꽤 그럴듯하다.", "A can of sweet rice drink and a towel folded into sheep ears. You look pretty legit in the mirror."],
    ["같은 학교 잠바를 입은 사람이 구석에서 노트북을 켠다. 눈이 마주치자 둘 다 못 본 척했다.", "Someone in a KAIST jacket opens a laptop in the corner. You lock eyes and both pretend you didn't."],
    ["새벽 네 시, 매점 아주머니가 라면 물을 올린다. 냄새에 진 사람이 여섯 명이다.", "4 a.m., the snack-bar lady puts on ramen water. Six people give in to the smell."]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 0, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const here = () => { const p = K.player?.pos; if (!p) return null; let best = null, bd = 260; for (const q of K.transit?.places?.() || []) { const dd = Math.hypot(q.x - p.x, q.z - p.z); if (dd < bd) { bd = dd; best = q; } } return best; };
    const crashMate = place => { const m = K.moving?.state?.last; return m && place && m.dest === place.id ? m.id : null; };
    let cur = null, dialog = null;
    const toFirst = () => { const x = h(); return Math.max(10, Math.round(((5.5 - x + 24) % 24) * 60)); };
    function pick(how) {
      if (!cur) return null;
      const place = cur; let r = { how };
      if (how === "taxi") { S.taxi++; cur = null; save(); dialog?.close(); K.taxi?.open?.(); K.emit("lastBus", { how, place: place.id }); return r; }
      if (how === "sauna") {
        if (K.wallet && !K.wallet.spend?.(FEE, L("찜질방", "Jjimjilbang"))) return { poor: true };
        K.clock?.advance?.(toFirst()); K.life?.add?.("energy", 70); K.life?.add?.("clean", 40); S.sauna++;
        r.story = SAUNA[(d() + S.sauna) % SAUNA.length];
      } else if (how === "crash") {
        const id = crashMate(place); if (!id) return null;
        K.clock?.advance?.(toFirst() + 90); K.life?.add?.("energy", 80); K.life?.add?.("hunger", 40); K.bonds?.add?.(id, 5, "lastBus"); S.crash++; r.id = id;
      } else if (how === "walk") {
        K.clock?.advance?.(60); K.life?.add?.("fun", 15); K.life?.add?.("energy", -15); S.walk++;
      } else return null;
      S.n++; cur = null; save();
      K.rpg?.addXP?.(15, L("막차 놓친 밤", "Missed the last bus"));
      K.emit("lastBus", { how, place: place.id, id: r.id || null });
      return r;
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lastbus"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🌙 막차가 끊겼다", "🌙 The last bus is gone"));
    function result(r) {
      const parts = [title()], h3 = el("h3", null, ""); h3.id = "lastbus-done";
      if (r.how === "sauna") { h3.textContent = L("♨️ 찜질방의 밤", "♨️ A night at the jjimjilbang"); parts.push(h3, el("p", null, P(r.story)), el("p", "sub", L("첫차 시간에 눈을 떴다. 기운 +70", "You wake in time for the first bus. Energy +70"))); }
      else if (r.how === "crash") { h3.textContent = L("🏠 친구 집에서 하룻밤", "🏠 A night at a friend's"); parts.push(h3, el("p", null, L(`${nm(r.id)}: "이불 하나 더 있어. 이사 도와준 값이야." 아침엔 계란 프라이까지 얻어먹었다.`, `${nm(r.id)}: "I've got a spare blanket. Payback for the move." You even get fried eggs in the morning.`)), el("p", "sub", L("우정 +5, 기운 +80", "+5 friendship, energy +80"))); }
      else { h3.textContent = L("🚶 새벽 동네 산책", "🚶 A pre-dawn stroll"); parts.push(h3, el("p", null, L("문 닫은 가게 간판들이 하나씩 꺼진다. 편의점 불빛만 남은 골목을 한 바퀴 돌았다. 생각보다 나쁘지 않은 밤이다.", "Shop signs blink off one by one. You circle an alley lit only by a convenience store. Not a bad night, actually.")), el("p", "sub", L("재미 +15, 첫차까지 좀 더 기다려야 한다", "Fun +15, still a wait for the first bus"))); }
      frame(parts);
    }
    function open(place) {
      cur = place || here(); if (!cur) return null;
      const parts = [title(), el("p", null, L(`${K.transit?.nameOf?.(cur.id) || cur.id}. 첫차는 5시 30분. 어떻게 할까?`, `${K.transit?.nameOf?.(cur.id) || cur.id}. First bus at 5:30. What now?`))];
      const add = (how, text) => { const b = btn(text, () => { const r = pick(how); if (!r) return; if (r.poor) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); if (how !== "taxi") result(r); }); b.dataset.how = how; b.style.cssText += ";display:block;width:100%;text-align:left;margin:4px 0"; parts.push(b); };
      if (K.taxi) add("taxi", L("🚕 택시 부르기", "🚕 Call a taxi"));
      add("sauna", L(`♨️ 찜질방에서 첫차 기다리기 (${FEE.toLocaleString()}원)`, `♨️ Wait for the first bus at a jjimjilbang (₩${FEE.toLocaleString()})`));
      const m = crashMate(cur); if (m) add("crash", L(`🏠 이사 간 ${nm(m)}에게 연락해 보기`, `🏠 Text ${nm(m)}, who just moved here`));
      add("walk", L("🚶 동네 한 바퀴 걷기", "🚶 Walk around the neighborhood"));
      frame(parts); return cur;
    }
    K.on("busMissed", () => { setTimeout(() => { if (!here()) return; document.querySelectorAll("dialog[open]").forEach(x => x.close()); open(); }, 500); });
    K.lastBus = { open, pick, get state() { return S; } };
  });
})();
