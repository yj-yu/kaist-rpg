/* campus-shelfphoto.js: 🐾 진열장 맨 앞자리. '넙죽이 굿즈 수집가'(nupcollector)와 친한 사이(우정 2단계)가 되고 스물두 날이 지나면, 선배가 "진열장 맨 앞자리 비워 뒀어. 네 사진 넣으려고"라던 약속대로 같이 사진을 찍자고 한다. 한 번만.
   - 1단계 찍기: 캠퍼스 10~18시, 찍을 곳(셋)과 자세(셋)를 고르면 사진 한 장. 선배 우정 +2. 인화는 사흘.
   - 2단계 진열: 사흘 뒤 18~22시 캠퍼스, 선배 방 진열장에 사진을 넣는다. 액자 셋 가운데 하나, 이름표 셋 가운데 하나를 고르면 완성.
     선배 우정 +5, 가방에 같은 사진 한 장(선물 가능). 고른 곳과 자세가 선배 취향(이름에 따라 정해짐)과 맞으면 +1씩.
   이벤트 shelfPhoto {step: ask|shot|shelf, spot, pose, frame, tag, match}  why "shelfphoto"
   API: KRPG.shelfPhoto = {open(), offer(), shoot(spot,pose), shelf(frame,tag), likes(), state}  저장 "kaist.shelfphoto.v1"  끄기 ?shelfphoto=0, 시험 ?shelfphotoany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]shelfphoto=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.shelfphoto.v1", ANY = /[?&]shelfphotoany=1\b/.test(location.search), WHO = "nupcollector";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SPOTS = [["🦆", ["오리연못 돌다리 위", "On the duck pond stepping stones"]], ["🎭", ["노천극장 맨 윗계단", "Top step of the amphitheater"]], ["🏛️", ["본관 앞 잔디 시계탑 아래", "Under the clock by the main hall lawn"]]];
  const POSES = [["✌️", ["둘이 브이", "Double V-sign"]], ["🐾", ["넙죽이 따라 넙죽 엎드리기", "Lying flat like Nupzuki"]], ["🙈", ["눈 가리고 웃기", "Covering eyes, laughing"]]];
  const FRAMES = [["🪵", ["나무 액자", "Wooden frame"]], ["✨", ["반짝이 한정판 액자", "Glitter limited-edition frame"]], ["🧸", ["넙죽이 귀 달린 액자", "Frame with Nupzuki ears"]]];
  const TAGS = [["\"굿즈로는 못 사는 것\"", "\"Not for sale as merch\""], ["\"맨 앞자리 주인\"", "\"Owner of the front spot\""], ["\"그냥 와 준 사람\"", "\"The one who just showed up\""]];
  let S = { at: -1, spot: -1, pose: -1, shotAt: -1, frame: -1, tag: -1, done: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("넙죽이 굿즈 수집가", "the Nupzuki collector"), emo = () => K.specials?.info?.(WHO)?.emoji || "🐾";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const canShoot = () => active() && S.shotAt < 0 && ready() && onCampus() && (ANY || (h() >= 10 && h() < 18));
    const printed = () => S.shotAt >= 0 && (ANY || d() >= S.shotAt + 3);
    const canShelf = () => active() && printed() && ready() && onCampus() && (ANY || (h() >= 18 && h() < 22));
    // 선배 취향: 좋아하는 곳과 자세(한 번 정해지면 그대로)
    const likes = () => ({ spot: mix(WHO + ":shelf:spot") % 3, pose: mix(WHO + ":shelf:pose") % 3 });
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.walkphoto_shelf) I.walkphoto_shelf = { ic: "🖼️", n: ["진열장 맨 앞 사진", "Photo from the front of the shelf"], price: 0, buff: 10, d: [`${P(SPOTS[S.spot][1])}, ${P(POSES[S.pose][1])}. 선배 진열장 맨 앞에 같은 사진이 있다. 보고 있으면 10분 동안 XP +10%.`, `${P(SPOTS[S.spot][1])}, ${P(POSES[S.pose][1]).toLowerCase()}. The same photo sits at the front of your senior's shelf. Looking at it gives +10% XP for 10 min.`] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"진열장 맨 앞자리 기억나? 아직 비어 있어. 사진 찍으러 가자, 낮에 캠퍼스에서.\"", "\"Remember the front spot on my shelf? Still empty. Let's take that photo, on campus during the day.\""));
      K.emit("shelfPhoto", { step: "ask" });
      return true;
    }
    function shoot(sp, po) {
      if (!canShoot() || !SPOTS[sp] || !POSES[po]) return null;
      S.spot = sp; S.pose = po; S.shotAt = d(); save();
      K.bonds?.add?.(WHO, 2, "shelfphoto");
      K.life?.add?.("fun", 8); K.clock?.advance?.(30);
      K.emit("shelfPhoto", { step: "shot", spot: sp, pose: po });
      return { ready: S.shotAt + 3 };
    }
    function shelf(fr, tg) {
      if (!canShelf() || !FRAMES[fr] || !TAGS[tg]) return null;
      const lk = likes(), match = (S.spot === lk.spot ? 1 : 0) + (S.pose === lk.pose ? 1 : 0);
      S.frame = fr; S.tag = tg; S.done = true; save();
      reg(); K.bag?.add?.("walkphoto_shelf", 1);
      K.bonds?.add?.(WHO, 5 + match, "shelfphoto");
      K.rpg?.addXP?.(45, L("진열장 맨 앞자리", "Front of the shelf"));
      K.emit("shelfPhoto", { step: "shelf", spot: S.spot, pose: S.pose, frame: fr, tag: tg, match });
      return { match };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 22 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      if (S.shotAt < 0) return { ic: "🐾", color: "#0e7c66", t: L("진열장에 넣을 사진 찍기", "Take the photo for the shelf"), m: L("캠퍼스 10~18시, 곳과 자세 고르기", "On campus 10:00-18:00, pick a spot and pose"), go: canShoot() ? () => open() : undefined, later: !canShoot() };
      if (!printed()) return { ic: "🐾", color: "#0e7c66", t: L("사진 인화 기다리기", "Wait for the print"), m: L(`${S.shotAt + 3 - d()}일 뒤`, `In ${S.shotAt + 3 - d()} days`), later: true };
      return { ic: "🐾", color: "#0e7c66", t: L("진열장 맨 앞자리에 사진 넣기", "Put the photo at the front of the shelf"), m: L("캠퍼스 18~22시, 선배 방", "On campus 18:00-22:00, your senior's room"), go: canShelf() ? () => open() : undefined, later: !canShelf() };
    });
    let dialog = null, pick = -1;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "shelfphoto"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🐾 진열장 맨 앞자리", "🐾 The front of the shelf"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { pick = -1; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`${P(FRAMES[S.frame][1])} 속 사진 밑에 이름표 ${P(TAGS[S.tag])}. 한정판 굿즈들이 그 뒤로 한 줄씩 물러났어요.`, `The photo in the ${P(FRAMES[S.frame][1]).toLowerCase()}, tag below: ${P(TAGS[S.tag])}. The limited-edition merch all moved back a row.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("수집가 선배와 더 친해지면 진열장 구경을 시켜 줄지도 몰라요.", "Get closer to the collector and they might show you their shelf."))); return fin(); }
      if (S.shotAt < 0) {
        if (!canShoot()) { parts.push(el("p", null, L("캠퍼스에서 10~18시에 같이 찍어요.", "Take it together on campus, 10:00-18:00."))); return fin(); }
        if (pick < 0) {
          parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"굿즈는 다 사 봤는데 이건 못 사. 어디서 찍을까?\"", "\"I've bought every piece of merch, but not this. Where should we shoot?\"")}`), el("p", "sub", L(`선배가 자꾸 ${P(SPOTS[likes().spot][1])} 쪽을 힐끔거린다.`, `Your senior keeps glancing toward: ${P(SPOTS[likes().spot][1]).toLowerCase()}.`)));
          SPOTS.forEach((s, i) => { const b = btn(`${s[0]} ${P(s[1])}`, () => { pick = i; open(); }); b.dataset.spot = i; parts.push(b); });
          return fin();
        }
        parts.push(el("p", "sub", `${SPOTS[pick][0]} ${P(SPOTS[pick][1])}`), el("p", null, L("자세는?", "Pose?")), el("p", "sub", L(`선배 휴대폰 배경 화면 속 넙죽이 자세: ${P(POSES[likes().pose][1])}`, `Your senior's phone wallpaper is Nupzuki doing: ${P(POSES[likes().pose][1]).toLowerCase()}.`)));
        POSES.forEach((s, i) => { const b = btn(`${s[0]} ${P(s[1])}`, () => {
          const sp = pick; pick = -1; const r = shoot(sp, i); if (!r) return open();
          const p = el("div"); p.id = "shelfphoto-shot";
          p.append(el("p", null, L("찰칵. 지나가던 학생이 한 장 더 찍어 줬다.", "Click. A passing student took one more for you.")), el("p", "say", `${emo()} ${nm()}: ${L("\"인화는 제일 좋은 데 맡길게. 사흘 뒤 저녁에 내 방으로 와.\"", "\"I'll get it printed at the best place. Come to my room in three days, evening.\"")}`));
          open(p);
        }); b.dataset.pose = i; parts.push(b); });
        return fin();
      }
      if (!printed()) { parts.push(el("p", null, L(`인화 중이에요. ${S.shotAt + 3 - d()}일 뒤 저녁에.`, `Printing. In ${S.shotAt + 3 - d()} days, evening.`))); return fin(); }
      if (!canShelf()) { parts.push(el("p", null, L("사진이 나왔어요. 캠퍼스에서 18~22시에 선배 방으로.", "The print is ready. Your senior's room on campus, 18:00-22:00."))); return fin(); }
      if (pick < 0) {
        parts.push(el("p", null, L("선배 방 진열장은 넙죽이 굿즈로 꽉 찼는데, 맨 앞 한 칸만 비어 있다.", "The shelf is packed with Nupzuki merch, except for one empty spot at the very front.")), el("p", "say", `${emo()} ${nm()}: ${L("\"액자는 네가 골라.\"", "\"You pick the frame.\"")}`));
        FRAMES.forEach((f, i) => { const b = btn(`${f[0]} ${P(f[1])}`, () => { pick = i; open(); }); b.dataset.frame = i; parts.push(b); });
        return fin();
      }
      parts.push(el("p", "sub", `${FRAMES[pick][0]} ${P(FRAMES[pick][1])}`), el("p", null, L("밑에 붙일 이름표는?", "And the label underneath?")));
      TAGS.forEach((t, i) => { const b = btn(`🏷️ ${P(t)}`, () => {
        const fr = pick; pick = -1; const r = shelf(fr, i); if (!r) return open();
        const p = el("div"); p.id = "shelfphoto-done";
        p.append(el("p", "say", `${emo()} ${nm()}: ${r.match === 2 ? L("\"곳도 자세도 딱 내가 바라던 거야. 어떻게 알았어?\"", "\"Spot and pose, exactly what I wanted. How did you know?\"") : L("\"한정판보다 훨씬 귀하다. 이건 절대 안 팔아.\"", "\"Way rarer than any limited edition. Never selling this one.\"")}`), el("p", "sub", L("같은 사진 한 장을 가방에 받았어요.", "You got a copy of the photo for your bag.")));
        open(p);
      }); b.dataset.tag = i; parts.push(b); });
      fin();
    }
    K.shelfPhoto = { open, offer, shoot, shelf, likes, get state() { return S; } };
  });
})();
