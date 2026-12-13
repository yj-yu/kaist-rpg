/* campus-bikefix.js: 🔧 자전거 수리 동아리방. 기숙사 건물 카드에서 토, 일 10~18시, 하루 한 번 맡겨진 자전거 셋을 고친다.
   - 자전거마다 주인이 증상을 말한다(바람 새는 소리, 붉은 체인, 끝까지 당겨야 서는 브레이크 등). 증상에 맞는 손질 하나를 고른다(손질 여섯).
   - 맞으면 고침. 틀리면 10분이 더 들고 다시 고른다(한 대에 두 번까지, 두 번 다 틀리면 다음 주에).
   - 주인이 친구(우정 1단계 이상)면 우정 +1(why "bikefix"), 아니면 수리비 3000원.
   - 고친 자전거 수가 쌓이면 칭호. 고칠 때마다 XP 10, 셋 다 한 번에 고치면 XP 20 더.
   이벤트 bikeFix {fixed, first, ids, n, total}
   API: KRPG.bikeFix = {open(), start(), fix(i, tool), FIXES, state}  저장 "kaist.bikefix.v1"  끄기 ?bikefix=0, 시험 ?bikefixany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bikefix=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.bikefix.v1", ANY = /[?&]bikefixany=1\b/.test(location.search), PAY = 3000;
  // id, 손질(아이콘, 이름), 증상 둘(같은 고장, 다른 말)
  const FIXES = [
    ["patch", ["🩹", ["튜브 때우기", "Patch the tube"]], [["바퀴가 물렁하고 쉭 하는 소리가 나요.", "The tire's squishy and I hear a hiss."], ["아침마다 바퀴가 납작해져 있어요.", "Every morning the tire's flat again."]]],
    ["oil", ["🛢️", ["체인에 기름칠", "Oil the chain"]], [["페달 밟을 때마다 끼긱끼긱해요.", "It squeaks with every pedal stroke."], ["체인이 붉게 녹슬었어요.", "The chain's gone rusty red."]]],
    ["brake", ["🛑", ["브레이크 줄 조이기", "Tighten the brake cable"]], [["레버를 끝까지 당겨야 겨우 서요.", "I have to pull the lever all the way to stop."], ["내리막에서 잘 안 멈춰서 무서워요.", "It barely stops downhill. Scary."]]],
    ["gear", ["⚙️", ["변속기 나사 맞추기", "Adjust the derailleur"]], [["기어 바꾸면 체인이 툭툭 튀어요.", "The chain jumps when I shift gears."], ["3단에서 자꾸 2단으로 넘어가요.", "It keeps slipping from third to second."]]],
    ["seat", ["🔩", ["안장 볼트 조이기", "Tighten the seat bolt"]], [["앉으면 안장이 빙글 돌아가요.", "The saddle swivels when I sit."], ["타다 보면 안장이 점점 내려가요.", "The saddle slowly sinks as I ride."]]],
    ["true", ["🎡", ["바퀴살 맞추기", "True the wheel"]], [["바퀴가 좌우로 흔들려요.", "The wheel wobbles side to side."], ["바퀴가 브레이크에 스쳐요, 한 바퀴에 한 번씩.", "The rim rubs the brake once every turn."]]]
  ];
  const OWNERS = [["🧑‍🎓", ["새내기", "A freshman"]], ["👩‍🔬", ["대학원생", "A grad student"]], ["🧑‍💻", ["밤샘 코더", "An all-night coder"]], ["🧑‍🍳", ["학식 아르바이트생", "A cafeteria part-timer"]]];
  let S = { day: -1, n: 0, total: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:2px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const wd = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const openNow = () => ANY || ((wd() === 0 || wd() === 6) && h() >= 10 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function start() {
      if (S.day === d() || S.cur || !openNow()) return null;
      const fs = friends().sort((a, b) => mix(d() + a) - mix(d() + b)), bikes = [];
      const kinds = FIXES.map((f, i) => i).sort((a, b) => mix(d() + ":k" + a) - mix(d() + ":k" + b)).slice(0, 3);
      kinds.forEach((k, i) => bikes.push({ k, say: mix(d() + ":s" + i) % 2, who: i === 0 && fs[0] ? fs[0] : null, own: mix(d() + ":o" + i) % OWNERS.length, tries: 0, done: 0 }));
      S.day = d(); S.cur = { bikes, first: 0, ids: [] }; save();
      return S.cur;
    }
    function fix(i, tool) {
      const c = S.cur, b = c?.bikes[i]; if (!b || b.done || b.tries >= 2 || !FIXES.some(f => f[0] === tool)) return null;
      b.tries++;
      const ok = FIXES[b.k][0] === tool;
      if (ok) {
        b.done = 1; S.total++; if (b.tries === 1) c.first++;
        K.rpg?.addXP?.(10, L("자전거 수리", "Bike repair"));
        if (b.who) { K.bonds?.add?.(b.who, 1, "bikefix"); c.ids.push(b.who); } else K.wallet?.earn?.(PAY, L("자전거 수리비", "Bike repair fee"));
      } else { K.clock?.advance?.(10); if (b.tries >= 2) b.done = -1; }
      save();
      if (c.bikes.every(x => x.done)) finish();
      return { ok, left: 2 - b.tries };
    }
    let last = null;
    function finish() {
      const c = S.cur; S.cur = null; S.n++; save();
      const fixed = c.bikes.filter(b => b.done === 1).length;
      if (c.first === 3) K.rpg?.addXP?.(20, L("세 대 한 번에", "Three on the first try"));
      K.clock?.advance?.(60);
      K.emit("bikeFix", { fixed, first: c.first, ids: c.ids, n: S.n, total: S.total });
      last = c;
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bikefix"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🔧 자전거 수리 동아리방", "🔧 Bike repair club room")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    function render(msg) {
      const c = S.cur;
      if (!c) {
        const box = el("div"); box.id = "bikefix-done";
        if (last) {
          const fixed = last.bikes.filter(b => b.done === 1).length;
          box.append(el("p", "say", fixed === 3 ? L("세 대 다 고쳤다. 손에 기름때가 훈장처럼 묻었다.", "All three fixed. Grease on your hands like a medal.") : L(`${fixed}대 고쳤다. 나머지는 다음 주에 부품 와서.`, `Fixed ${fixed}. The rest wait for parts next week.`)));
          last.ids.forEach(id => box.append(el("p", null, L(`${emo(id)} ${nm(id)}: "와, 새 자전거 같아!" (우정 +1)`, `${emo(id)} ${nm(id)}: "Whoa, it's like new!" (bond +1)`))));
        }
        box.append(el("p", "sub", L(`지금까지 고친 자전거 ${S.total}대`, `Bikes fixed so far: ${S.total}`)));
        return frame([box]);
      }
      const parts = [];
      if (msg) parts.push(msg);
      c.bikes.forEach((b, i) => {
        const f = FIXES[b.k], box = el("div"); box.style.cssText = "border-top:1px solid #334;padding-top:6px;margin-top:6px";
        const who = b.who ? `${emo(b.who)} ${nm(b.who)}` : `${OWNERS[b.own][0]} ${P(OWNERS[b.own][1])}`;
        box.append(el("p", null, `🚲 ${i + 1}. ${who}: "${P(f[2][b.say])}"`));
        if (b.done === 1) box.append(el("p", "sub", L(`✅ ${P(f[1][1])}로 고쳤다.`, `✅ Fixed: ${P(f[1][1])}.`)));
        else if (b.done === -1) box.append(el("p", "sub", L("❌ 오늘은 못 고쳤다.", "❌ Couldn't fix it today.")));
        else {
          if (b.tries) box.append(el("p", "sub", L("그건 아닌가 보다. 한 번 더.", "Not that. One more try.")));
          const row = el("div");
          FIXES.forEach(x => { const t = btn(`${x[1][0]} ${P(x[1][1])}`, () => { const r = fix(i, x[0]); render(r && el("p", "say", r.ok ? L("딸깍. 됐다!", "Click. Done!") : L("다시 타 보니 그대로다.", "Test ride: still the same."))); }); t.dataset.bike = i; t.dataset.tool = x[0]; row.append(t); });
          box.append(row);
        }
        parts.push(box);
      });
      frame(parts);
    }
    function open() {
      if (S.cur) return render();
      const parts = [];
      if (S.day === d()) parts.push(el("p", null, L("오늘 맡겨진 자전거는 다 봤어요.", "You've seen all of today's bikes.")));
      else if (!openNow()) parts.push(el("p", null, L("동아리방은 토, 일 10~18시에 열어요.", "The club room is open Sat and Sun, 10:00-18:00.")));
      else {
        parts.push(el("p", null, L("문 앞에 자전거 세 대가 서 있다. 주인들이 증상을 적어 두고 갔다.", "Three bikes wait by the door, each with a note about what's wrong.")));
        const b = btn(L("🧰 공구함 열기", "🧰 Open the toolbox"), () => { if (start()) render(); }); b.id = "bikefix-start"; parts.push(b);
      }
      parts.push(el("p", "sub", L(`지금까지 고친 자전거 ${S.total}대`, `Bikes fixed so far: ${S.total}`)));
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !openNow()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#bikefix-card")?.remove();
      const box = el("div", "fact"); box.id = "bikefix-card";
      const b = btn(L("🔧 자전거 수리 동아리방", "🔧 Bike repair club room"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    K.bikeFix = { open, start, fix, FIXES, get state() { return S; } };
  });
})();
