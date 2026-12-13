/* campus-friendday.js: 🎉 우정 기념일. 우정 연대기(campus-friendlog) 기록 시작일에서 50, 100, 200, 365일째가 되면 친구(우정 1+)가 먼저 "우리 벌써 100일!" 하고 연락한다.
   - 그날 안에 축하하기: 같이 사진 찍기, 짧은 손글씨 쪽지, 간식 쏘기(3,000원) 가운데 하나. 친구마다 좋아하는 방법이 있어 맞으면 우정 +5, 아니면 +3.
   - 그날을 넘기면 조용히 지나간다(벌 없음). 친구 스토리에 기념일 글.
   이벤트 friendDay {id, n, way, fav}
   API: KRPG.friendDay = {open(), celebrate(way), due(), pending(), state}  저장 "kaist.friendday.v1"  끄기 ?friendday=0, 시험 ?friendday=now(기록 시작일 무시하고 50일로) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]friendday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.friendday.v1", NOW = /[?&]friendday=now\b/.test(location.search), MARKS = [50, 100, 200, 365], TREAT = 3000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const WAYS = { photo: ["📸", ["같이 사진 찍기", "Take a photo together"], ["둘이 찍은 사진이 배경 화면이 됐다.", "The photo of you two becomes a lock screen."]], note: ["📝", ["손글씨 쪽지 건네기", "Hand over a handwritten note"], ["쪽지를 읽더니 지갑에 고이 넣었다.", "They read it and tuck it carefully into their wallet."]], treat: ["🍦", ["간식 쏘기", "Treat them to a snack"], ["\"기념일엔 역시 단 거지!\" 아이스크림이 금방 사라졌다.", "\"Sweets for anniversaries!\" The ice cream vanishes fast."]] };
  let S = { cur: null, done: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const favWay = id => Object.keys(WAYS)[mix(id + ":fday") % 3];
    // 오늘 기념일인 친구 [{id, n}]
    const due = () => {
      const out = [];
      for (const id of friends()) {
        const e = K.friendLog?.entry?.(id); if (!e) continue;
        const days = NOW ? 50 : d() - e.first;
        for (const n of MARKS) if (days === n && !S.done[id + ":" + n]) out.push({ id, n });
      }
      return out;
    };
    let acc = 0;
    K.onFrame?.(dt => {
      if ((acc += dt || 0.016) < 3) return; acc = 0;
      if (S.cur && S.cur.day !== d()) { S.done[S.cur.id + ":" + S.cur.n] = 1; S.cur = null; save(); }
      if (S.cur) return;
      const x = due()[0]; if (!x) return;
      S.cur = { id: x.id, n: x.n, day: d() }; save();
      K.toast?.(`🎉 ${emo(x.id)} ` + L(`${nm(x.id)}: "우리 알고 지낸 지 벌써 ${x.n}일이래! 알고 있었어?"`, `${nm(x.id)}: "It's been ${x.n} days since we got close! Did you know?"`), true);
      K.friendFeed?.post?.(x.id, `친구랑 ${x.n}일째. 시간 진짜 빠르다`, `${x.n} days with this friend. Time flies`, "🎉");
    });
    function celebrate(way) {
      const c = S.cur; if (!c || c.day !== d() || !WAYS[way]) return null;
      if (way === "treat") { if (K.wallet && K.wallet.balance() < TREAT) return null; K.wallet?.spend?.(TREAT, L("기념일 간식", "Anniversary treat")); }
      const fav = way === favWay(c.id);
      S.done[c.id + ":" + c.n] = 1; S.cur = null; S.n++; save();
      K.bonds?.add?.(c.id, fav ? 5 : 3, "friendday");
      K.rpg?.addXP?.(20, L("우정 기념일", "Friendship anniversary"));
      K.life?.add?.("social", 10);
      K.friendNote?.learn?.(c.id, "fday", favWay(c.id));
      K.emit("friendDay", { id: c.id, ids: [c.id], n: c.n, way, fav });
      return { fav, id: c.id, n: c.n };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c || c.day !== d()) return null;
      return { ic: "🎉", color: "#ffafcc", t: L(`${nm(c.id)}, 알고 지낸 지 ${c.n}일`, `${c.n} days with ${nm(c.id)}`), m: L("오늘 안에 축하하기", "Celebrate before the day ends"), go: () => open() };
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "friendday"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎉 우정 기념일", "🎉 Friendship anniversary"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      const c = S.cur;
      if (!c) { parts.push(el("p", null, L(`챙긴 기념일 ${S.n}번. 50, 100, 200, 365일째에 친구가 먼저 알려 줘요.`, `Anniversaries celebrated: ${S.n}. Friends remind you at 50, 100, 200, and 365 days.`))); return fin(); }
      parts.push(el("p", "say", L(`${emo(c.id)} ${nm(c.id)}, 알고 지낸 지 ${c.n}일. 어떻게 축하할까?`, `${c.n} days since you and ${emo(c.id)} ${nm(c.id)} got close. How will you celebrate?`)));
      const sh = mix(c.id + ":fdo") % 3, ks = Object.keys(WAYS);
      for (let j = 0; j < 3; j++) { const k = ks[(j + sh) % 3], w = WAYS[k]; const b = btn(`${w[0]} ${P(w[1])}${k === "treat" ? ` (${TREAT.toLocaleString()}${L("원", " won")})` : ""}`, () => {
        const r = celebrate(k); if (!r) return open();
        const p = el("div"); p.id = "friendday-done"; p.append(el("p", "say", P(w[2])));
        p.append(el("p", "sub", r.fav ? L(`${nm(r.id)}: "딱 내가 좋아하는 거야!"`, `${nm(r.id)}: "Exactly what I love!"`) : L(`${nm(r.id)}: "챙겨 줘서 고마워. 사실 나는 ${WAYS[favWay(r.id)][0]} ${P(WAYS[favWay(r.id)][1])} 같은 게 제일 좋더라."`, `${nm(r.id)}: "Thanks for remembering. Honestly, my favorite is ${WAYS[favWay(r.id)][0]} ${P(WAYS[favWay(r.id)][1]).toLowerCase()}."`)));
        open(p);
      }); b.dataset.way = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      fin();
    }
    K.friendDay = { open, celebrate, due, favWay, WAYS, pending: () => S.cur, get state() { return S; } };
  });
})();
