/* campus-sundayfc.js: ⚽ 관평 조기축구 승부차기. 일요일 6~10시 관평, 전민 동네(gwanpyeong-jeonmin, 260m), 하루 한 번.
   - 동네 조기축구회(지어낸 '관평 새벽 FC') 아저씨들과 5대5 승부차기. 차례로 내가 차고(왼, 가운데, 오른) 내가 막는다(몸 던질 쪽).
   - 아저씨 키커마다 버릇이 있다(이름 옆 귀띔). 버릇대로 찰 때가 많아서 읽으면 막는다. 골키퍼 아저씨는 막은 쪽으로 또 뛰는 버릇이 있다.
   - 친구를 한 명 데려가면 같은 편. 이기면 우정 +3. 끝나면 해장국 한 그릇(가방). 세 번 나가면 회원 조끼(장식 아님, 이야기).
   이벤트 sundayFC {win, me, them, mate, n}
   API: KRPG.sundayFC = {open(), start(mate), kick(side), keep(side), state, cur}  저장 "kaist.sundayfc.v1"  끄기 ?sundayfc=0, 시험 ?fcany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sundayfc=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.sundayfc.v1", ANY = /[?&]fcany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  let S = { day: -1, n: 0, w: 0, member: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const SIDES = { l: ["⬅️", ["왼쪽", "Left"]], c: ["⬆️", ["가운데", "Center"]], r: ["➡️", ["오른쪽", "Right"]] };
  const SK = Object.keys(SIDES);
  // 조사가 붙은 꼴: [로, 를, 였다]
  const KO = { l: ["왼쪽으로", "왼쪽을", "왼쪽이었다"], c: ["가운데로", "가운데를", "가운데였다"], r: ["오른쪽으로", "오른쪽을", "오른쪽이었다"] };
  // 키커: [이름, 귀띔, 버릇 쪽]
  const KICKERS = [
    [["총무 아저씨", "The treasurer"], ["늘 오른쪽 구석을 노린다", "Always aims bottom right"], "r"],
    [["왼발 박 사장님", "Lefty Mr. Park"], ["왼발잡이, 몸이 왼쪽으로 쏠린다", "Left-footed, leans left"], "l"],
    [["회장님", "The club president"], ["\"정면 돌파!\"가 입버릇", "His motto: \"Straight through!\""], "c"],
    [["막내 형", "The youngest"], ["유튜브에서 본 대로 왼쪽", "Copies a video: left side"], "l"],
    [["새벽 배달 아저씨", "The dawn courier"], ["바쁘면 가운데로 세게", "In a hurry, blasts it center"], "c"]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 7, wd = () => K.clock?.calendar?.weekday ?? 0;
    const wet = () => { const k = K.weather?.kind; return k === "rain" || k === "snow"; };
    const openNow = () => ANY || (wd() === 0 && h() >= 6 && h() < 10 && !wet());
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const str = () => K.skills?.statLv?.("str") || 0;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.haejang) K.bag.ITEMS.haejang = { ic: "🍲", n: ["조기축구 해장국", "Post-match hangover soup"], price: 0, hp: 50, d: ["체력 50 회복 (관평 새벽 FC 아침)", "Heals 50 HP (Gwanpyeong Dawn FC breakfast)"] }; };
    setTimeout(reg, 0);
    let G = null, dialog = null;
    const rnd = () => Math.random();
    function start(mate) {
      if (G || S.day === d() || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      G = { mate: mate || null, i: 0, me: 0, them: 0, phase: "kick", gk: SK[Math.floor(rnd() * 3)], log: [] }; S.day = d(); save(); return G;
    }
    // 내가 찬다: 골키퍼는 지난번에 막았으면 같은 쪽, 못 막았으면 다른 쪽으로 뛴다(가끔 엉뚱하게)
    function kick(side) {
      if (!G || G.phase !== "kick" || !SIDES[side]) return null;
      const dive = rnd() < .2 ? SK[Math.floor(rnd() * 3)] : G.gk;
      const miss = rnd() < Math.max(.04, .14 - str() * .02); // 힘이 붙으면 덜 빗나간다
      const goal = !miss && dive !== side;
      if (goal) G.me++;
      G.gk = dive === side ? dive : SK[(SK.indexOf(dive) + 1 + Math.floor(rnd() * 2)) % 3];
      G.phase = "save"; const r = { goal, dive, miss }; G.log.push(["k", r]); return r;
    }
    // 내가 막는다: 키커는 열에 일곱 버릇대로
    function keep(side) {
      if (!G || G.phase !== "save" || !SIDES[side]) return null;
      const kk = KICKERS[G.i], shot = rnd() < .7 ? kk[2] : SK[Math.floor(rnd() * 3)];
      const saved = shot === side || rnd() < .05;
      if (!saved) G.them++;
      G.i++; const r = { saved, shot }; G.log.push(["s", r]);
      if (G.i >= KICKERS.length) { // 동점이면 내가 마지막에 한 번 더(서든데스 대신)
        if (G.me === G.them) { G.phase = "kick"; G.sudden = true; G.i = KICKERS.length - 1; return { ...r, sudden: true }; }
        return { ...r, end: finish() };
      }
      G.phase = "kick"; return r;
    }
    function finish() {
      const g = G; G = null; const win = g.me > g.them;
      S.n++; if (win) S.w++; const member = S.n >= 3 && !S.member; if (member) S.member = 1; save(); reg();
      if (win && g.mate) K.bonds?.add?.(g.mate, 3, "sundayFC");
      K.bag?.add?.("haejang", 1);
      K.rpg?.addXP?.(win ? 50 : 30, L("조기축구", "Sunday football")); K.clock?.advance?.(90); K.life?.add?.("fun", 10);
      K.emit("sundayFC", { win, me: g.me, them: g.them, mate: g.mate, n: S.n });
      return { win, me: g.me, them: g.them, mate: g.mate, member };
    }
    // 동점 뒤 내 마지막 킥: 넣으면 이기고 못 넣으면 진다
    function suddenKick(side) {
      const r = kick(side); if (!r) return null;
      if (!r.goal) G.them++;
      G.phase = "done"; return { ...r, end: finish() };
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sundayfc"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("⚽ 관평 새벽 FC 승부차기", "⚽ Gwanpyeong Dawn FC Shootout"));
    const board = () => { const p = el("p", null, L(`우리 ${G.me} : ${G.them} 아저씨들`, `Us ${G.me} : ${G.them} Uncles`)); p.style.cssText = "font-size:22px;font-weight:700;text-align:center"; p.id = "fc-score"; return p; };
    function sideBox(fn, tag) {
      const box = el("div"); box.style.cssText = "display:flex;gap:6px;justify-content:center";
      for (const k of SK) { const b = btn(`${SIDES[k][0]} ${P(SIDES[k][1])}`, () => fn(k)); b.dataset[tag] = k; box.append(b); }
      return box;
    }
    function play(last) {
      const parts = [title(), board()];
      if (last) parts.push(el("p", "say", last));
      if (G.phase === "kick") {
        parts.push(el("p", null, G.sudden ? L("동점! 마지막 한 번은 내가 찬다. 넣으면 이긴다.", "Tied! The last kick is mine. Score and we win.") : L(`${G.i + 1}번째 키커는 나. 어디로 찰까? 골키퍼 아저씨가 장갑을 탁탁 턴다.`, `Kick ${G.i + 1}: me. Where to? The keeper claps his gloves.`)));
        parts.push(sideBox(k => { if (G.sudden) { const r = suddenKick(k); if (r) return endView(r.end, r); } const r = kick(k); if (!r) return; play(r.goal ? L(`골! 골키퍼는 ${KO[r.dive][0]} 뛰었다.`, `Goal! The keeper dove ${P(SIDES[r.dive][1]).toLowerCase()}.`) : r.miss ? L("공이 크로스바 위로 날아갔다. 아저씨들이 박수 친다.", "Over the bar. The uncles applaud anyway.") : L(`막혔다! 골키퍼가 ${KO[r.dive][1]} 읽었다.`, `Saved! The keeper read ${P(SIDES[r.dive][1]).toLowerCase()}.`)); }, "kick"));
      } else {
        const kk = KICKERS[G.i];
        parts.push(el("p", null, L(`이번엔 내가 골키퍼. 키커: ${P(kk[0])}`, `Now I'm in goal. Kicker: ${P(kk[0])}`)));
        parts.push(el("p", "sub", L(`벤치 귀띔: ${P(kk[1])}`, `Bench whisper: ${P(kk[1])}`)));
        parts.push(sideBox(k => { const r = keep(k); if (!r) return; if (r.end) return endView(r.end, r); play(r.saved ? L("막았다! 아저씨가 머리를 감싼다.", "Saved! He clutches his head.") : L(`골. ${KO[r.shot][2]}.`, `Goal. It went ${P(SIDES[r.shot][1]).toLowerCase()}.`)); }, "save"));
      }
      if (G.mate) parts.push(el("p", "sub", L(`${emo(G.mate)} ${nm(G.mate)}: 옆에서 응원 중`, `${emo(G.mate)} ${nm(G.mate)}: cheering beside you`)));
      frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, r.win ? L(`🏆 ${r.me} : ${r.them} 이겼다!`, `🏆 Won ${r.me} : ${r.them}!`) : L(`😅 ${r.me} : ${r.them} 졌다`, `😅 Lost ${r.me} : ${r.them}`)); h3.id = "fc-done";
      const parts = [title(), h3];
      parts.push(el("p", null, r.win ? L("회장님: \"학생 다음 주에도 와. 아니 매주 와.\" 해장국집으로 다 같이 간다.", "The president: \"Come next week. No, every week.\" Everyone heads to the soup place.") : L("총무 아저씨: \"젊은 사람이 져 주는 거 다 알아.\" 해장국은 아저씨들이 샀다.", "The treasurer: \"We know you let us win.\" The uncles buy the soup.")));
      if (r.mate && r.win) parts.push(el("p", "sub", L(`${nm(r.mate)}: 우정 +3`, `${nm(r.mate)}: bond +3`)));
      if (r.member) parts.push(el("p", "say", L("회장님이 등번호 없는 형광 조끼를 건넨다. \"이제 정식 회원이야. 회비는 안 받아.\"", "The president hands you a numberless neon vest. \"You're a full member now. No dues.\"")));
      parts.push(el("p", "sub", L(`가방에 해장국, XP +${r.win ? 50 : 30}`, `Soup in your bag, +${r.win ? 50 : 30} XP`)));
      frame(parts);
    }
    function open() {
      if (G) return play();
      const parts = [title()];
      if (S.day === d()) { parts.push(el("p", null, L("오늘 경기는 끝났어요. 다음 일요일 새벽에 또 와요.", "Today's match is over. Come again next Sunday at dawn."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네 학교 운동장이에요. 첫차로 가요.`, `It's at a school field in ${pname()}. Take the first bus.`))); return frame(parts); }
      if (!ANY && wet() && wd() === 0) { parts.push(el("p", null, L("회장님 단톡: \"오늘 비 와서 운동장 질척. 축구는 쉽니다. 해장국만 먹을 사람?\"", "The club chat: \"Field's muddy from the rain. No football today. Soup only, anyone?\""))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("일요일 아침 6시부터 10시까지만 공을 차요.", "They only play Sundays, 6 to 10 a.m."))); return frame(parts); }
      parts.push(el("p", null, S.n ? L("아저씨들이 손을 흔든다. \"왔다, 우리 학생!\"", "The uncles wave. \"Our student's here!\"") : L("운동장에 형광 조끼 아저씨 열 명. 회장님: \"학생, 한 명 모자란데 승부차기 한 판 할래?\"", "Ten men in neon vests on the field. The president: \"We're one short, student. Up for a shootout?\"")));
      const fs = friends(); let mate = null;
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      if (fs.length) { parts.push(el("p", "sub", L("친구 한 명을 같은 편으로 데려갈 수 있어요.", "You can bring one friend on your side."))); for (const id of fs) { const b = btn(`${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; box.querySelectorAll("button").forEach(x => x.style.outline = x.dataset.mate === mate ? "2px solid #f6c453" : ""); }); b.dataset.mate = id; box.append(b); } }
      const go = btn(L("⚽ 승부차기 시작", "⚽ Start the shootout"), () => { if (start(mate)) play(); }); go.id = "fc-go"; go.style.marginTop = "8px";
      parts.push(box, go); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => G ? { ic: "⚽", color: "#27ae60", t: L("조기축구 승부차기", "Sunday shootout"), m: `${G.me}:${G.them}`, go: () => open() } : null);
    K.sundayFC = { open, start, kick, keep, KICKERS, get state() { return S; }, get cur() { return G; } };
  });
})();
