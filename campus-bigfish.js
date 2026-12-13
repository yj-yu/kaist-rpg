/* campus-bigfish.js: 🎣 갑천 큰 놈. '연못 낚시 선배'(angler)와 친한 사이(우정 2단계)가 되고 열다섯 날이 지나면, 선배가 "다음엔 큰 놈 같이 잡자"던 약속대로 갑천 대물 잉어를 잡으러 가자고 문자를 보낸다.
   - 도안 갑천 둑, 새벽 5~8시나 저녁 18~22시. 하루 한 번 도전.
   - 선배가 대를 잡고 나는 옆에서 찌와 줄을 읽는다. 네 번의 신호(찌가 살짝 까딱, 찌가 쑥 잠김, 줄이 옆으로 달림, 줄이 축 늘어짐)마다 맞는 말을 해 준다.
     까딱은 기다리기, 쑥은 챔질, 달리면 줄 풀어 주기, 늘어지면 감기. 두 번 틀리면 줄이 끊겨 다음 날 다시(선배 우정 +1).
   - 네 번을 넘기면 뜰채로 건져 크기를 잰다(70~95cm). 사진 찍고 놓아준다: 선배 우정 +5, 가방에 사진 한 장(선물 가능). 한 번만.
   이벤트 bigFish {step: ask|snap|land, size, miss}  why "bigfish"
   API: KRPG.bigfish = {open(), offer(), play(answers), signs(), state}  저장 "kaist.bigfish.v1"  끄기 ?bigfish=0, 시험 ?bigfishany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bigfish=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.bigfish.v1", ANY = /[?&]bigfishany=1\b/.test(location.search), WHO = "angler", PLACE = "doan-gwanjeo";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 대답: 0 기다리기, 1 챔질, 2 줄 풀어 주기, 3 감기
  const ANS = [["⏳", ["조금 더 기다려요", "Wait a little more"]], ["⚡", ["지금 채요!", "Strike now!"]], ["🧵", ["줄 풀어 줘요", "Give it line"]], ["🌀", ["지금 감아요", "Reel in now"]]];
  // 신호: 아이콘, 모습, 맞는 대답, 맞혔을 때 선배 말, 틀렸을 때 선배 말
  const SIGNS = [
    ["🎐", ["찌가 살짝 까딱, 까딱.", "The float bobs, just slightly."], 0, ["\"그래, 아직 간 보는 중이야. 참자.\"", "\"Right, it's still tasting. Patience.\""], ["\"어, 너무 빨랐다. 놀랐겠네.\"", "\"Oops, too early. We spooked it.\""]],
    ["⬇️", ["찌가 쑥 잠겼다!", "The float sinks clean under!"], 1, ["\"걸렸다! 묵직해!\"", "\"Hooked! It's heavy!\""], ["\"아, 지금이었는데!\"", "\"Ah, that was the moment!\""]],
    ["➡️", ["줄이 옆으로 쭉 달려 나간다.", "The line tears off sideways."], 2, ["\"그렇지, 힘 빠질 때까지 놀게 둬.\"", "\"That's it, let it run till it tires.\""], ["\"줄이 비명을 지른다, 위험해!\"", "\"The line's screaming, careful!\""]],
    ["〰️", ["줄이 축 늘어졌다.", "The line goes slack."], 3, ["\"지쳤다, 감아, 감아!\"", "\"It's tired, reel, reel!\""], ["\"놈이 숨 돌렸어. 다시 버틴다.\"", "\"It caught its breath. It's fighting again.\""]]
  ];
  let S = { at: -1, done: false, tries: 0, day: -1, size: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("연못 낚시 선배", "the pond angler"), emo = () => K.specials?.info?.(WHO)?.emoji || "🎣";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const pname = () => K.transit?.nameOf?.(PLACE) || L("도안", "Doan");
    const openNow = () => ANY || (h() >= 5 && h() < 8) || (h() >= 18 && h() < 22);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    // 오늘 신호 순서: 쑥(챔질)은 늘 두 번째 이후, 첫 신호는 까딱
    const signs = () => { const r = [1, 2, 3].sort((a, b) => mix(d() + ":bf:" + a) - mix(d() + ":bf:" + b)); const i1 = r.indexOf(1); if (i1 > 0) { r.splice(i1, 1); r.unshift(1); } return [0, ...r]; };
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.walkphoto_bigfish) I.walkphoto_bigfish = { ic: "🐟", n: [`갑천 잉어 ${S.size}cm 사진`, `Photo: ${S.size}cm Gapcheon carp`], price: 0, buff: 10, d: ["낚시 선배와 둘이 겨우 들어 올린 대물. 찍고 바로 놓아줬다. 보고 있으면 10분 동안 XP +10%.", "The big one you and the angler barely lifted together. Photo taken, then released. Looking at it gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    const active = () => S.at >= 0 && !S.done;
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("갑천에 큰 놈이 산다는 소문 들었어. 약속했잖아, 같이 잡자. 새벽이나 저녁에 도안 둑으로 와.", "Heard there's a big one in the Gapcheon. We promised, let's catch it together. Come to the Doan bank at dawn or evening."));
      K.emit("bigFish", { step: "ask" });
      return true;
    }
    // answers: 신호 네 개에 대한 대답 번호. 두 번 틀리면 끊김
    function play(answers) {
      if (!active() || S.day === d() || !ready() || !openNow() || !near() || !Array.isArray(answers) || answers.length !== 4) return null;
      const sg = signs(); let miss = 0, k = 0;
      for (; k < 4; k++) { if (answers[k] !== SIGNS[sg[k]][2]) miss++; if (miss >= 2) break; }
      S.day = d(); S.tries++;
      K.clock?.advance?.(60); K.life?.add?.("energy", -10);
      if (miss >= 2) {
        save(); K.bonds?.add?.(WHO, 1, "bigfish");
        K.emit("bigFish", { step: "snap", miss, at: k });
        return { ok: false, miss, at: k };
      }
      S.done = true; S.size = 70 + mix(d() + ":bfsize:" + S.tries) % 26; save();
      reg(); K.bag?.add?.("walkphoto_bigfish", 1);
      K.bonds?.add?.(WHO, 5, "bigfish");
      K.rpg?.addXP?.(60, L("갑천 큰 놈", "The big one of Gapcheon"));
      K.life?.add?.("fun", 15);
      K.emit("bigFish", { step: "land", size: S.size, miss, tries: S.tries });
      return { ok: true, size: S.size, miss };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 15 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active() || S.day === d()) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🐟", color: "#386641", t: L("갑천 큰 놈 잡기", "Catch the big one"), m: L(`${pname()} 갑천 둑, 새벽 5~8시나 저녁 18~22시`, `Gapcheon bank in ${pname()}, 5:00-8:00 or 18:00-22:00`), x: q?.x, z: q?.z, place: pname(), go: near() && openNow() ? () => open() : undefined, later: !openNow() };
    });
    let dialog = null, ans = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bigfish"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎣 갑천 큰 놈", "🎣 The big one of Gapcheon"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { ans = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`${S.size}cm 잉어를 같이 건져 올리고 놓아줬어요. 사진은 가방에.`, `You landed a ${S.size}cm carp together and let it go. The photo is in your bag.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("낚시 선배와 더 친해지면 같이 갈 곳이 생길지도 몰라요.", "Get closer to the angler and there may be somewhere to go together."))); return fin(); }
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 물이 잠잠해졌어요. 내일 다시 와요.", "The water's gone quiet today. Come back tomorrow."))); return fin(); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`${pname()} 갑천 둑으로, 새벽 5~8시나 저녁 18~22시에 와요.`, `Come to the Gapcheon bank in ${pname()}, 5:00-8:00 or 18:00-22:00.`))); return fin(); }
      if (!ans) {
        parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"나는 대를 잡을게. 너는 찌랑 줄만 봐 줘. 언제 채고 언제 감을지 네가 말해.\"", "\"I'll hold the rod. You watch the float and line. You call when to strike and when to reel.\"")}`));
        if (S.tries) parts.push(el("p", "sub", L(`지난번엔 줄이 끊겼어요. 도전 ${S.tries + 1}번째.`, `Last time the line snapped. Try #${S.tries + 1}.`)));
        const b = btn(L("🎣 찌 던지기", "🎣 Cast"), () => { ans = []; open(); }); b.id = "bigfish-cast"; parts.push(b);
        return fin();
      }
      const sg = signs(), k = ans.length, miss = ans.filter((a, i) => a !== SIGNS[sg[i]][2]).length;
      if (k > 0) { const prev = SIGNS[sg[k - 1]]; parts.push(el("p", "say", `${emo()} ${nm()}: ${P(ans[k - 1] === prev[2] ? prev[3] : prev[4])}`)); }
      if (k < 4 && miss < 2) {
        const s = SIGNS[sg[k]];
        parts.push(el("p", "sub", L(`신호 ${k + 1}/4`, `Sign ${k + 1}/4`) + (miss ? L(", 줄이 한 번 위태로웠어요", ", the line nearly went once") : "")), el("p", null, `${s[0]} ${P(s[1])}`));
        const order = [0, 1, 2, 3].sort((a, b) => mix(d() + ":bfo:" + k + a) - mix(d() + ":bfo:" + k + b));
        for (const i of order) { const b = btn(`${ANS[i][0]} ${P(ANS[i][1])}`, () => { ans = [...ans, i]; open(); }); b.dataset.a = i; parts.push(b); }
        return fin();
      }
      const full = ans.concat([0, 0, 0, 0]).slice(0, 4); ans = null;
      const r = play(full); if (!r) return open();
      const p = el("div"); p.id = r.ok ? "bigfish-done" : "bigfish-snap";
      if (r.ok) p.append(el("p", null, L(`뜰채에 겨우 담았다. 재 보니 ${r.size}cm.`, `Barely fit in the net. ${r.size}cm.`)), el("p", "say", `${emo()} ${nm()}: ${L("\"찌만 볼 땐 몰랐는데, 옆에서 같이 소리 지르니까 훨씬 좋다. 찍고 보내 주자.\"", "\"Watching the float alone, I never knew. Yelling together is way better. Photo, then let it go.\"")}`), el("p", "sub", L("사진 한 장이 가방에 들어갔어요.", "A photo went into your bag.")));
      else p.append(el("p", null, L("팅, 줄이 끊어졌다.", "Ping. The line snapped.")), el("p", "say", `${emo()} ${nm()}: ${L("\"괜찮아, 놈 얼굴은 봤잖아. 내일 또 오자.\"", "\"It's fine, we saw its face. Let's come again tomorrow.\"")}`));
      open(p);
    }
    K.bigfish = { open, offer, play, signs, ANSWER: i => SIGNS[i][2], get state() { return S; } };
  });
})();
