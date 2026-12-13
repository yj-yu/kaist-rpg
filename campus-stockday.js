/* campus-stockday.js: 📋 창고 재고 조사. '중앙창고 지기'(warehouse)와 친한 사이(우정 2단계)가 되고 스무하루가 지나면, 선배가 일 년에 한 번 하는 재고 조사를 도와 달라고 한다. 한 번만.
   - 평일 9~17시, 중앙창고(E10) 카드 단추나 캠퍼스 안. 4x4 선반 칸에서 목록에 적힌 물건 넷을 찾는다.
     선배 목록은 칸 번호가 아니라 "옆에 뭐가 있는지"로 적혀 있다(선배식 목록). 틀리게 고르면 선배가 웃으며 다시 짚어 준다.
   - 다 찾으면 선배가 새 목록 맨 위에 내 이름을 쓰고 "절대 버리지 말 것"이라고 적는다. 창고 물건 셋 가운데 하나를 가져가도 된다(가방).
     선배 우정 +5(실수 없으면 +1).
   이벤트 stockDay {step: ask|done, miss, take}  why "stockday"
   API: KRPG.stockDay = {open(), offer(), pick(cell), take(i), grid(), want(), state}  저장 "kaist.stockday.v1"  끄기 ?stockday=0, 시험 ?stockdayany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stockday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.stockday.v1", ANY = /[?&]stockdayany=1\b/.test(location.search), WHO = "warehouse", CODE = "E10";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 창고 물건 열여섯
  const THINGS = [
    ["🪑", ["접이식 의자", "Folding chair"]], ["📽️", ["옛 환등기", "Old slide projector"]], ["🧯", ["소화기", "Fire extinguisher"]], ["🎺", ["찌그러진 트럼펫", "Dented trumpet"]],
    ["⛺", ["축제 천막", "Festival tent"]], ["🔭", ["다리 하나 빠진 망원경", "Telescope missing a leg"]], ["📦", ["이름 없는 상자", "Unlabeled box"]], ["🪜", ["사다리", "Ladder"]],
    ["🧺", ["빨래 바구니", "Laundry basket"]], ["📻", ["진공관 라디오", "Vacuum tube radio"]], ["🏆", ["1990년대 체육대회 트로피", "A 1990s sports day trophy"]], ["🪴", ["말라 버린 화분", "Dried-up flowerpot"]],
    ["🧤", ["실험용 장갑 한 상자", "A box of lab gloves"]], ["🎄", ["접힌 트리", "Folded-up Christmas tree"]], ["🛞", ["자전거 바퀴", "Bicycle wheel"]], ["🗝️", ["어느 문 건지 모를 열쇠", "A key to who-knows-which door"]]
  ];
  const TAKE = [[10, ["90년대 트로피는 아무도 안 찾으러 온대. 네 책상에 둬.", "Nobody's come for the '90s trophy. Put it on your desk."]], [9, ["진공관 라디오, 아직 소리는 나.", "The tube radio still makes sound."]], [15, ["이 열쇠가 맞는 문을 찾으면 나한테도 알려 줘.", "If you find the door this key fits, tell me too."]]];
  let S = { at: -1, done: false, found: [], miss: 0, take: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 2;
    const nm = () => K.specials?.info?.(WHO)?.name || L("중앙창고 지기", "the warehouse keeper"), emo = () => K.specials?.info?.(WHO)?.emoji || "📦";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || (wd() >= 1 && wd() <= 5 && h() >= 9 && h() < 17));
    // 선반 배치: 칸 → 물건 번호(알린 날로 섞음)
    const grid = () => THINGS.map((_, i) => i).sort((a, b) => mix(S.at + ":stk" + a) - mix(S.at + ":stk" + b));
    // 찾을 물건 넷: 받을 물건(TAKE)은 빼고 고름
    const want = () => { const g = grid(); const keep = new Set(TAKE.map(t => t[0])); return g.map((t, c) => c).filter(c => !keep.has(g[c])).sort((a, b) => mix(S.at + ":w" + a) - mix(S.at + ":w" + b)).slice(0, 4); };
    // 선배식 목록: 찾을 칸 옆(위, 아래, 왼, 오른 가운데 있는 것) 물건으로 설명
    const clue = c => {
      const g = grid(), r = Math.floor(c / 4), q = c % 4, sides = [];
      if (q > 0) sides.push([c - 1, ["오른쪽", "to the right of"]]); if (q < 3) sides.push([c + 1, ["왼쪽", "to the left of"]]);
      if (r > 0) sides.push([c - 4, ["아래", "below"]]); if (r < 3) sides.push([c + 4, ["위", "above"]]);
      const [n, dir] = sides[mix(S.at + ":c" + c) % sides.length], nb = THINGS[g[n]];
      return L(`"${nb[0]} ${nb[1][0]} ${dir[0]} 칸"`, `"The slot ${dir[1]} the ${nb[0]} ${nb[1][1].toLowerCase()}"`);
    };
    const reg = () => { const I = K.bag?.ITEMS; if (!I || !S.done || S.take < 0) return; const id = "stock_" + S.take, t = THINGS[TAKE[S.take][0]]; if (!I[id]) I[id] = { ic: t[0], n: [`창고에서 온 ${t[1][0]}`, `${t[1][1]} from the warehouse`], price: 0, buff: 10, d: ["창고 지기 선배가 \"절대 버리지 말 것\" 목록 맨 위에 내 이름을 쓰던 날 받은 물건. 들고 있으면 10분 동안 XP +10%.", "From the day the warehouse keeper wrote my name at the top of the \"never throw away\" list. Holding it gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"일 년에 한 번 재고 조사 날이야. 내 목록이 좀... 나만 알아보거든. 평일 낮에 도와줄래?\"", "\"It's my once-a-year stock check. My list is a bit... only I can read it. Help on a weekday daytime?\""));
      K.emit("stockDay", { step: "ask" });
      return true;
    }
    function pick(c) {
      if (!can() || S.found.length >= 4 || !(c >= 0 && c < 16)) return null;
      const target = want()[S.found.length];
      if (c !== target) { S.miss++; save(); return { hit: false, miss: S.miss }; }
      S.found.push(c); save();
      return { hit: true, n: S.found.length };
    }
    function take(i) {
      if (!active() || S.found.length < 4 || !TAKE[i]) return null;
      S.take = i; S.done = true; save();
      reg(); K.bag?.add?.("stock_" + i, 1);
      K.bonds?.add?.(WHO, 5 + (S.miss === 0 ? 1 : 0), "stockday");
      K.rpg?.addXP?.(45, L("창고 재고 조사", "Warehouse stock check"));
      K.life?.add?.("energy", -10); K.clock?.advance?.(90);
      K.emit("stockDay", { step: "done", miss: S.miss, take: THINGS[TAKE[i][0]][1] });
      return { miss: S.miss };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 21 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "📋", color: "#8d6e63", t: L(`창고 재고 조사 (${S.found.length}/4)`, `Warehouse stock check (${S.found.length}/4)`), m: L("평일 9~17시, 중앙창고", "Weekdays 9:00-17:00, Central Warehouse"), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stockday"; document.body.append(dialog); }
      const parts = [el("h2", null, L("📋 창고 재고 조사", "📋 Warehouse stock check"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L("선배 목록 맨 위에 내 이름, 옆에 '절대 버리지 말 것'.", "At the top of the keeper's list: my name, and beside it, \"Never throw away.\""))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("창고 지기 선배와 더 친해지면 창고 안을 구경시켜 줄지도 몰라요.", "Get closer to the warehouse keeper and they might show you inside."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("평일 9~17시에 중앙창고로 와요.", "Come to the Central Warehouse on a weekday, 9:00-17:00."))); return fin(); }
      if (S.found.length >= 4) {
        parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"다 찾았다. 새 목록 맨 위엔... 너. '절대 버리지 말 것.' 고마움의 표시로 하나 골라 가.\"", "\"All found. At the top of the new list... you. 'Never throw away.' Pick one thing as thanks.\"")}`));
        TAKE.forEach((t, i) => { const th = THINGS[t[0]]; const b = btn(`${th[0]} ${P(th[1])}`, () => {
          const r = take(i); if (!r) return open();
          const p = el("div"); p.id = "stockday-done"; p.append(el("p", "say", `${emo()} ${nm()}: ${P(t[1])}`), el("p", "sub", L("가방에 넣었어요.", "Put it in your bag.")));
          open(p);
        }); b.dataset.take = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
        return fin();
      }
      const w = want(), g = grid(), c = w[S.found.length];
      parts.push(el("p", "sub", L(`찾을 것 ${S.found.length + 1}/4`, `Item ${S.found.length + 1}/4`) + (S.miss ? L(`, 헛짚음 ${S.miss}번`, `, ${S.miss} wrong`) : "")), el("p", null, L("선배 목록엔 물건 이름 대신 이렇게만 적혀 있다:", "Instead of item names, the keeper's list only says:")), el("p", "say", `📋 ${clue(c)}`));
      const box = el("div"); box.style.cssText = "display:grid;grid-template-columns:repeat(4,52px);gap:6px;margin:8px 0";
      g.forEach((t, i) => {
        const done = S.found.includes(i), b = btn(done ? "✔️" : THINGS[t][0], () => {
          const r = pick(i); if (!r) return open();
          if (!r.hit) { const m = dialog.querySelector("#stockday-miss") || el("p", "sub"); m.id = "stockday-miss"; m.textContent = L(`선배: "아냐, 그건 ${THINGS[t][1][0]}. 옆을 다시 봐."`, `Keeper: "Nope, that's the ${THINGS[t][1][1].toLowerCase()}. Check what's beside it."`); if (!m.isConnected) box.after(m); return; }
          open();
        });
        b.dataset.cell = i; b.title = P(THINGS[t][1]); b.setAttribute("aria-label", P(THINGS[t][1])); b.style.cssText += ";font-size:24px;width:52px;height:52px;padding:0"; if (done) b.disabled = true; box.append(b);
      });
      parts.push(box);
      fin();
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !active()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#stockday-card")?.remove();
      const box = el("div", "fact"); box.id = "stockday-card";
      const b = el("button", null, L("📋 재고 조사 돕기", "📋 Help with the stock check")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); row.before(box);
    });
    K.stockDay = { open, offer, pick, take, grid, want, get state() { return S; } };
  });
})();
