/* campus-catdex.js: 🐈 캠퍼스 고양이 도감. 길고양이 급식소(campus-cat-stations.js)의 고양이를 쓰다듬은 날을 급식소마다 센다(하루 한 번).
   - 1일: 도감에 올라감(급식소 자리). 3일: 성격 별명을 알게 됨(예: 졸린 치즈). 6일: 무릎냥, 그 고양이의 버릇 한 줄. 10일: 단짝냥(XP 50).
   - 고양이 집사 대학원생(catkeeper)과 이야기하면 도감 이야기를 하고(remarkHooks), 도감 다섯 마리마다 집사 우정 +3.
   - '나의 기록'에서 도감을 연다. 그리기 호출 없음.
   이벤트 catPet {i, n}, catLevel {i, lv}
   API: KRPG.catDex = {open(), pet(i, force), level(i), state}  저장 "kaist.catdex.v1" {c:{i:{n, d}}}  끄기 ?catdex=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]catdex=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.catdex.v1";
  let S = { c: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { c: o.c || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const NAMES = [["치즈", "Cheese"], ["연탄", "Coal"], ["먼지", "Dusty"], ["삼색이", "Calico"]]; // campus-cat-stations.js와 같은 순서(i % 4)
  const ADJ = [["졸린", "Sleepy"], ["식탐", "Hungry"], ["겁쟁이", "Timid"], ["대장", "Boss"], ["수다쟁이", "Chatty"], ["철학자", "Philosopher"], ["새침한", "Aloof"], ["산책왕", "Wanderer"], ["애교쟁이", "Sweetie"], ["밤샘", "Night Owl"], ["점잖은", "Dignified"], ["장난꾸러기", "Rascal"], ["느긋한", "Laid-back"], ["경비", "Guard"]];
  const HABIT = [
    ["햇볕 드는 자리를 시계처럼 따라 옮겨 다닌다.", "Moves with the patch of sunlight like a clock hand."],
    ["밥그릇 바닥이 보이면 정확히 1초 뒤에 운다.", "Meows exactly one second after the bowl's bottom shows."],
    ["자전거 벨 소리만 나면 덤불로 숨는다. 그리고 빼꼼 본다.", "Hides in the bushes at any bike bell. Then peeks out."],
    ["다른 고양이가 오면 급식소 지붕에 올라가 내려다본다.", "Climbs onto the station roof to look down on visiting cats."],
    ["사람이 말을 걸면 꼭 한 마디씩 대답한다.", "Always answers when spoken to. One meow per sentence."],
    ["연못 쪽을 오래 바라본다. 무슨 생각인지는 아무도 모른다.", "Stares toward the pond for ages. Nobody knows what it's thinking."],
    ["쓰다듬어도 되지만 세 번까지만이다. 네 번째엔 떠난다.", "You may pet it, but only three times. On the fourth, it leaves."],
    ["아침마다 건물 세 곳을 순찰하고 돌아온다.", "Patrols three buildings every morning and returns."],
    ["가방을 내려놓으면 그 위에 앉는다.", "Sits on your bag the moment you put it down."],
    ["새벽 두 시에 연구실 창문 아래에 나타난다.", "Shows up under lab windows at 2 a.m."],
    ["밥을 먹기 전에 꼭 고개를 한 번 숙인다.", "Always bows its head once before eating."],
    ["신발 끈을 노린다. 늘.", "Goes for your shoelaces. Always."],
    ["비가 와도 서두르지 않는다.", "Never hurries, even in the rain."],
    ["급식소 앞을 지나는 사람을 한 명씩 확인한다.", "Checks every person who walks past the station."]
  ];
  const LV = [[1, ["처음 만남", "First meeting"]], [3, ["아는 사이", "Acquainted"]], [6, ["무릎냥", "Lap cat"]], [10, ["단짝냥", "Best cat"]]];
  const jong = w => { const c = (w || "").trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : -1; };
  const iga = w => w + (jong(w) > 0 ? "이" : "가"), wa = w => w + (jong(w) > 0 ? "과" : "와");
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const total = () => K.catStations?.spots?.length || 14;
    const lvOf = n => { let k = 0; LV.forEach((l, i) => { if (n >= l[0]) k = i + 1; }); return k; };
    const level = i => lvOf(S.c[i]?.n || 0);
    const nick = i => L(`${ADJ[i % ADJ.length][0]} ${NAMES[i % 4][0]}`, `${ADJ[i % ADJ.length][1]} ${NAMES[i % 4][1]}`);
    const known = () => Object.keys(S.c).length;
    function pet(i, force) {
      const c = S.c[i] || { n: 0, d: -1 };
      if (!force && c.d === day()) return null;
      const before = lvOf(c.n); c.n++; c.d = day(); S.c[i] = c; save();
      const lv = lvOf(c.n);
      K.emit("catPet", { i, n: c.n });
      if (lv > before) {
        K.emit("catLevel", { i, lv });
        const msg = lv === 1 ? L(`🐈 고양이 도감에 새 친구! (${known()}/${total()})`, `🐈 New cat in your cat log! (${known()}/${total()})`)
          : lv === 2 ? L(`🐈 이 고양이 별명은 '${nick(i)}'래요.`, `🐈 This cat's nickname is '${nick(i)}'.`)
          : lv === 3 ? L(`🐈 ${iga(nick(i))} 무릎에 올라왔어요. ${HABIT[i % HABIT.length][0]}`, `🐈 ${nick(i)} climbed onto your lap. ${HABIT[i % HABIT.length][1]}`)
          : L(`🐈 ${wa(nick(i))} 단짝이 됐어요! +50 XP`, `🐈 You and ${nick(i)} are best friends! +50 XP`);
        setTimeout(() => K.toast?.(msg, lv >= 3), 700);
        if (lv === 4) K.rpg?.addXP?.(50, L("단짝 고양이", "Best cat"));
        if (lv === 1 && known() % 5 === 0) K.bonds?.add?.("catkeeper", 3, "cats");
      }
      return { n: c.n, lv };
    }
    K.on("propAction", e => { if (e?.kind === "cat" && e.i != null) pet(e.i); });

    let dialog = null;
    const css = el("style");
    css.textContent = "#catdex .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#catdex ul{list-style:none;padding:0;margin:8px 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}#catdex li{padding:8px 10px;border-radius:10px;background:#1d2a3e;font-size:13px;line-height:1.45}#catdex li.no{opacity:.45}#catdex li b{display:block;font-size:14px}#catdex li small{color:#9fb3c8}#catdex button{color:#eef2ff!important}";
    document.head.append(css);
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "catdex"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const parts = [el("h2", null, L("🐈 캠퍼스 고양이 도감", "🐈 Campus cat log")), el("p", "sub", L(`${known()}/${total()}마리. 급식소 고양이를 쓰다듬은 날(하루 한 번)만큼 친해져요.`, `${known()}/${total()} cats. You grow closer each day you pet a station cat (once a day).`))];
      const ul = el("ul");
      for (let i = 0; i < total(); i++) {
        const c = S.c[i], lv = c ? lvOf(c.n) : 0, li = el("li", lv ? "" : "no"); li.dataset.cat = i;
        if (!lv) li.append(el("b", null, "❔ ???"), el("small", null, L(`${i + 1}번 급식소`, `Station ${i + 1}`)));
        else {
          li.append(el("b", null, `🐈 ${lv >= 2 ? nick(i) : P(NAMES[i % 4])}`), el("small", null, `${P(LV[lv - 1][1])}, ${L(`${c.n}일`, `${c.n} days`)}`));
          if (lv >= 3) li.append(el("div", null, P(HABIT[i % HABIT.length])));
        }
        ul.append(li);
      }
      parts.push(ul);
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    (K.remarkHooks = K.remarkHooks || []).push(id => {
      if (id !== "catkeeper" || !known()) return null;
      const best = Object.keys(S.c).filter(i => lvOf(S.c[i].n) >= 3).length;
      return best ? L(`무릎에 올라온 애가 ${best}마리라고? 나도 3년 걸렸는데.`, `${best} cats on your lap already? Took me three years.`) : L(`도감에 ${known()}마리째구나. 밥 시간은 아침이랑 저녁이야.`, `${known()} cats in your log. Feeding times are morning and evening.`);
    });
    K.catDex = { open, pet, level, get state() { return S; } };
  });
})();
