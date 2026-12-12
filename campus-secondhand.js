/* campus-secondhand.js: 🥕 중고 직거래. 가방(K.bag)에 남는 물건을 중고 장터에 올리고, 연락 온 사람을 약속 장소에서 만나 판다.
   - 올리기: 가방 물건 하나와 값(정가의 50, 70, 90%)을 고른다. 물건은 거래가 끝나거나 취소될 때까지 맡겨 둔다(가방에서 빠짐).
   - 게임 시각 1시간(50%) ~ 3시간(90%) 뒤 사는 사람이 연락한다. 약속 장소는 캠퍼스 정문 또는 시내 동네, 약속은 연락 뒤 5시간 안.
   - 약속 장소(정문 30m, 시내 260m)에 가면 목표판 줄로 거래. 사는 사람 셋 중 하나(쿨거래, 흥정꾼, 수다쟁이)와 대답 하나를 고른다.
   - 매너 온도 36.5도에서 시작, 좋은 거래 +0.2~0.5, 약속을 어기면 -1.0(물건은 돌아옴).
   이벤트 secondhand {item, price, temp}, secondhandMiss
   API: KRPG.secondhand = {open(), list(id, pct), deal(i), state}  저장 "kaist.secondhand.v1"  끄기 ?secondhand=0  시험 ?shnow=1(바로 연락, 정문) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]secondhand=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.secondhand.v1", GATE = { x: 253, z: 435 }, PCT = [50, 70, 90], WAIT = { 50: 60, 70: 120, 90: 180 };
  const fast = /[?&]shnow=1\b/.test(location.search);
  let S = { post: null, sold: 0, earned: 0, temp: 36.5, miss: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const now = () => (K.clock?.day ?? 0) * 1440 + Math.round((K.clock?.hour ?? 12) * 60);
  const BUYERS = [
    ["😎", ["쿨거래 직장인", "No-fuss office worker"], ["\"물건 확인했어요. 바로 보낼게요.\"", "\"Looks good. Sending the money now.\""],
      [[["감사합니다, 잘 쓰세요", "Thanks, enjoy it"], 0, 0.4], [["덤으로 사탕 하나 드릴게요", "Here's a candy as a bonus"], 0, 0.5], [["혹시 조금 더 주실 수 있나요?", "Could you pay a little more?"], 0.1, -0.2]]],
    ["🧐", ["흥정꾼 대학원생", "Bargain-hunting grad student"], ["\"여기 살짝 긁힌 것 같은데... 조금만 깎아 주시면 안 될까요?\"", "\"There's a tiny scratch... could you knock a bit off?\""],
      [[["그럼 10% 깎아 드릴게요", "Okay, ten percent off"], -0.1, 0.4], [["원래 값이 이미 싸요. 그대로 가요", "It's already cheap. Price stands"], 0, 0.1], [["대신 커피 한 잔 사 주세요", "Buy me a coffee instead"], -0.05, 0.5]]],
    ["😄", ["수다쟁이 이웃", "Chatty neighbor"], ["\"어머, 학생이에요? 우리 애도 내년에 수험생인데...\"", "\"Oh, are you a student? My kid takes the entrance exam next year...\""],
      [[["공부 팁 몇 개 알려 드린다", "Share a few study tips"], 0, 0.5], [["웃으며 맞장구친다", "Nod and smile along"], 0, 0.3], [["죄송한데 바빠서요", "Sorry, I'm in a hurry"], 0, -0.1]]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
  const t1 = v => (Math.round(v * 10) / 10).toFixed(1);

  K.onBuilt(() => {
    const B = () => K.bag, item = id => B()?.ITEMS?.[id];
    const spare = id => B()?.state?.inv?.[id] || 0; // 장착한 장비는 가방 inv에서 빠져 있다
    const sellable = () => Object.keys(B()?.state?.inv || {}).filter(id => item(id) && spare(id) > 0);
    const placeOf = p => p.where === "gate" ? GATE : (K.transit?.places?.() || []).find(q => q.id === p.where);
    const whereName = p => p.where === "gate" ? L("캠퍼스 정문", "the campus main gate") : (K.transit?.nameOf?.(p.where) || p.where);
    const near = p => { const q = placeOf(p), me = K.player?.pos; return !!(q && me && Math.hypot(q.x - me.x, q.z - me.z) < (p.where === "gate" ? 30 : 260)); };
    // 가방 수 바꾸기: bag.add는 장비를 안 받으므로 직접 고치고 같은 열쇠로 저장
    function inv(id, n) { const v = B().state.inv; v[id] = (v[id] || 0) + n; if (v[id] <= 0) delete v[id]; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(B().state)); } catch (e) {} }
    function list(id, pct) {
      if (S.post || !item(id) || spare(id) <= 0 || !PCT.includes(pct)) return false;
      inv(id, -1);
      const price = Math.max(500, Math.round(item(id).price * pct / 100 / 100) * 100);
      S.post = { id, price, at: now() + (fast ? 0 : WAIT[pct]), buyer: null }; save(); return true;
    }
    function giveBack() { const p = S.post; if (!p) return; inv(p.id, 1); S.post = null; save(); }
    function contact() {
      const p = S.post; if (!p || p.buyer != null || now() < p.at) return;
      const pl = (K.transit?.places?.() || []).filter(q => q.id !== "kaist");
      p.buyer = Math.floor(Math.random() * BUYERS.length);
      p.where = fast || !pl.length || Math.random() < 0.4 ? "gate" : pl[Math.floor(Math.random() * pl.length)].id;
      p.until = now() + 300; save();
      K.toast?.("🥕 " + L(`중고 장터: ${P(item(p.id).n)} 사고 싶대요! ${whereName(p)}에서 5시간 안에 만나요.`, `Marketplace: someone wants your ${P(item(p.id).n)}! Meet at ${whereName(p)} within 5 hours.`), true);
    }
    function deal(i) {
      const p = S.post; if (!p || p.buyer == null || !near(p)) return null;
      const b = BUYERS[p.buyer], a = b[3][i]; if (!a) return null;
      const price = Math.max(0, Math.round(p.price * (1 + a[1]) / 100) * 100);
      K.wallet?.earn?.(price, L("중고 거래", "Secondhand sale"));
      S.temp = Math.max(30, Math.min(60, S.temp + a[2])); S.sold++; S.earned += price; S.post = null; save();
      K.rpg?.addXP?.(25, L("중고 직거래", "Secondhand deal"));
      K.skills?.gain?.("cha", 2);
      K.emit("secondhand", { item: p.id, price, temp: S.temp });
      return { price, dt: a[2] };
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#secondhand .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#secondhand .say{background:#2b1e12;border:1px solid #b5763a;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#secondhand .opts{display:flex;flex-direction:column;gap:6px}#secondhand .opts button{text-align:left}#secondhand button{color:#eef2ff!important}#secondhand .pick.on{outline:2px solid #f2cc8f}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "secondhand"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      contact();
      const parts = [el("h2", null, L("🥕 중고 장터", "🥕 Secondhand Market")), el("p", "sub", L(`매너 온도 ${t1(S.temp)}도, 거래 ${S.sold}번, 번 돈 ${S.earned.toLocaleString()}원`, `Manner score ${t1(S.temp)}°, ${S.sold} sales, ₩${S.earned.toLocaleString()} earned`))];
      const p = S.post;
      if (p) {
        const it = item(p.id);
        parts.push(el("p", null, `${it.ic} ${P(it.n)}, ${p.price.toLocaleString()}${L("원", " won")}`));
        if (p.buyer == null) {
          parts.push(el("p", null, L(`아직 연락이 없어요. 약 ${Math.max(1, Math.ceil((p.at - now()) / 60))}시간 뒤쯤 연락이 올 거예요(게임 시각).`, `No messages yet. Expect one in about ${Math.max(1, Math.ceil((p.at - now()) / 60))} game hours.`)));
          const r = el("div", "row"); r.append(btn(L("글 내리기", "Take it down"), () => { giveBack(); open(); })); parts.push(r);
          return frame(parts);
        }
        const b = BUYERS[p.buyer];
        if (!near(p)) {
          parts.push(el("p", null, L(`${b[0]} ${P(b[1])}님과 ${whereName(p)}에서 만나기로 했어요. 남은 시간 ${Math.max(0, Math.ceil((p.until - now()) / 60))}시간.`, `Meeting ${P(b[1])} at ${whereName(p)}. ${Math.max(0, Math.ceil((p.until - now()) / 60))} hours left.`)));
          const r = el("div", "row"); r.append(btn(p.where === "gate" ? L("🧭 길 안내", "🧭 Guide me") : L("🚌 버스, 지하철", "🚌 Bus, subway"), () => { dialog.close(); if (p.where === "gate") K.gwanakUI?.guideToStop?.({ x: GATE.x, z: GATE.z, name: "정문", en: "Main Gate" }); else K.transit?.open?.(); })); parts.push(r);
          return frame(parts);
        }
        parts.push(el("div", "say", `${b[0]} ${P(b[1])}: ${P(b[2])}`));
        const box = el("div", "opts");
        b[3].forEach((a, i) => { const x = btn(P(a[0]), () => { const r = deal(i); if (!r) return; frame([el("h2", null, L("🥕 거래 완료!", "🥕 Deal done!")), el("p", null, L(`${r.price.toLocaleString()}원을 받았어요. XP +25`, `Received ₩${r.price.toLocaleString()}. +25 XP`)), el("p", "sub", L(`매너 온도 ${r.dt >= 0 ? "+" : ""}${t1(r.dt)}도, 지금 ${t1(S.temp)}도`, `Manner ${r.dt >= 0 ? "+" : ""}${t1(r.dt)}°, now ${t1(S.temp)}°`))]); }); x.dataset.opt = i; box.append(x); });
        parts.push(box); return frame(parts);
      }
      const ids = sellable();
      if (!ids.length) { parts.push(el("p", null, L("팔 수 있는 물건이 없어요. 가방에 남는 물건이 생기면 올려 봐요(장착한 장비는 빼고).", "Nothing to sell. List spare bag items here (equipped gear stays)."))); return frame(parts); }
      parts.push(el("p", "sub", L("팔 물건", "Item to sell")));
      let pick = ids[0], pct = 70;
      const box = el("div", "opts");
      for (const id of ids.slice(0, 8)) { const it = item(id), x = btn(`${it.ic} ${P(it.n)} x${spare(id)} (${L("정가", "list")} ${it.price.toLocaleString()})`, () => { pick = id; box.querySelectorAll(".pick").forEach(y => y.classList.toggle("on", y.dataset.item === pick)); }); x.className = "pick" + (id === pick ? " on" : ""); x.dataset.item = id; box.append(x); }
      parts.push(box, el("p", "sub", L("값(쌀수록 연락이 빨리 와요)", "Price (cheaper sells faster)")));
      const pr = el("div", "opts");
      for (const v of PCT) { const x = btn(L(`정가의 ${v}%`, `${v}% of list`), () => { pct = v; pr.querySelectorAll(".pick").forEach(y => y.classList.toggle("on", +y.dataset.pct === pct)); }); x.className = "pick" + (v === pct ? " on" : ""); x.dataset.pct = v; pr.append(x); }
      parts.push(pr);
      const r = el("div", "row"), go = btn(L("올리기", "List it"), () => { if (list(pick, pct)) open(); }); go.id = "sh-go"; r.append(go); parts.push(r);
      frame(parts);
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt || 0.016; if (tick < 2) return; tick = 0;
      const p = S.post; if (!p) return;
      if (p.buyer == null) contact();
      else if (now() > p.until) { S.temp = Math.max(30, S.temp - 1); S.miss++; giveBack(); K.toast?.("🥕 " + L("약속 시간이 지나 거래가 취소됐어요. 매너 온도 -1.0도", "You missed the meetup. Deal cancelled, manner -1.0°")); K.emit("secondhandMiss", {}); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const p = S.post; if (!p || p.buyer == null) return null;
      return { ic: "🥕", color: "#e07b39", t: L("중고 직거래", "Secondhand meetup"), m: near(p) ? L("사는 사람이 와 있어요!", "The buyer is here!") : whereName(p), go: () => open() };
    });
    K.secondhand = { open, list, deal, state: null };
    Object.defineProperty(K.secondhand, "state", { get: () => S });
  });
})();
