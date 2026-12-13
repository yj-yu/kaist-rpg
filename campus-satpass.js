/* campus-satpass.js: 🛰️ 위성 지나가는 밤. '위성 관제 인턴'(satellite)과 아는 사이면 엿새에서 아흐레마다 "오늘 밤 몇 시 몇 분에 우리 위성이 머리 위로 지나가" 하고 알려 준다.
   - 알림은 그날 17시 넘어. 지나가는 시각은 19:00~21:50 사이 하나, 앞뒤 8분 동안 캠퍼스 바깥(본원 900m 안)에서 하늘을 올려다보면 본다.
   - 보면 인턴 우정 +3, XP 20. 셋째 볼 때마다 인턴이 관제실 이야기를 하나 더 들려준다. 놓치면 "다음엔 꼭" 문자뿐(벌 없음).
   - 친구 스토리의 "위성이 지나갈 때마다 네 생각이 나"를 잇는다. why "satpass".
   이벤트 satPass {n, late}
   API: KRPG.satPass = {open(), look(), cur(), plan(day, minute), state}  저장 "kaist.satpass.v1"  끄기 ?satpass=0, 시험 ?satany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]satpass=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.satpass.v1", ANY = /[?&]satany=1\b/.test(location.search), WHO = "satellite", WIN = 8;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 셋째, 여섯째, 아홉째 볼 때 듣는 이야기
  const TALES = [
    ["\"관제실엔 창문이 없어. 그래서 위성이 지나갈 때 누가 밖에서 봐 준다는 게 이상하게 든든해.\"", "\"The control room has no windows. So knowing someone outside is watching it pass is strangely comforting.\""],
    ["\"신호가 끊길 때마다 심장이 멎는 것 같아. 그런데 다시 잡히면 다 같이 박수 쳐. 어른들이 다 같이.\"", "\"Every time the signal drops my heart stops. When it comes back, we all clap. Grown adults, all of us.\""],
    ["\"언젠가 내가 설계한 부품이 저기 올라가면, 첫 패스는 너랑 같이 볼 거야. 약속.\"", "\"Someday when a part I designed goes up there, I'll watch its first pass with you. Promise.\""]
  ];
  let S = { next: -1, cur: null, n: 0, missed: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const hm = m => (m = Math.floor(m), `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, mins = () => Math.floor(K.clock?.minutes ?? 0) % 1440;
    const nm = () => K.specials?.info?.(WHO)?.name || L("위성 관제 인턴", "the satellite ops intern"), emo = () => K.specials?.info?.(WHO)?.emoji || "🛰️";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 1 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const cur = () => (S.cur && S.cur.day === d() ? S.cur : null);
    const inWin = () => { const c = cur(); return !!c && Math.abs(mins() - c.m) <= WIN; };
    function plan(day, m) { S.cur = { day, m, told: false, seen: false }; save(); return S.cur; }
    function look() {
      const c = cur(); if (!c || c.seen || !inWin() || !onCampus()) return null;
      c.seen = true; S.n++; S.next = d() + 6 + (mix(d() + ":sat") % 4); save();
      K.bonds?.add?.(WHO, 3, "satpass");
      K.rpg?.addXP?.(20, L("위성 보기", "Satellite pass"));
      const tale = S.n % 3 === 0 ? TALES[Math.min(TALES.length - 1, S.n / 3 - 1)] : null;
      K.emit("satPass", { n: S.n, late: Math.abs(mins() - c.m) > WIN / 2 });
      return { n: S.n, tale };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 2) return; tick = 0;
      if (!ready()) return;
      if (ANY && !S.cur) { plan(d(), Math.min(1439, mins() + 3)); }
      if (S.next < 0) { S.next = d() + 2; save(); }
      // 오늘이 그날이면 지나갈 시각을 정한다
      if (!cur() && d() >= S.next && (!S.cur || S.cur.day !== d())) {
        if (S.cur && !S.cur.seen && S.cur.day < d()) { S.missed++; S.next = d() + 6 + (mix(d() + ":sat") % 4); S.cur = null; save(); K.toast?.(`${emo()} ${nm()}: ${L("\"어제 위성 못 봤지? 괜찮아, 다음 패스 때 또 알려 줄게.\"", "\"Missed the satellite yesterday? No worries, I'll tell you next pass.\"")}`); return; }
        plan(d(), 19 * 60 + (mix(d() + ":satm") % 171));
      }
      const c = cur(); if (!c) return;
      if (!c.told && (ANY || h() >= 17) && mins() < c.m) { c.told = true; save(); K.toast?.(`${emo()} ${nm()}: ${L(`"오늘 ${hm(c.m)}에 우리 위성이 캠퍼스 위로 지나가! 밖에서 올려다봐 줘."`, `"Our satellite passes over campus at ${hm(c.m)} tonight! Look up from outside."`)}`); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = cur(); if (!c || c.seen || !c.told || mins() > c.m + WIN) return null;
      if (inWin()) return { ic: "🛰️", color: "#4361ee", t: L("지금 하늘을 올려다봐요!", "Look up at the sky now!"), m: L(`${nm()}의 위성, ${hm(c.m)}`, `${nm()}'s satellite, ${hm(c.m)}`), go: onCampus() ? () => open() : undefined };
      return { ic: "🛰️", color: "#4361ee", t: L(`위성 지나가는 시각 ${hm(c.m)}`, `Satellite pass at ${hm(c.m)}`), m: L("캠퍼스 바깥에서, 앞뒤 8분", "Outdoors on campus, within 8 minutes"), later: true };
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "satpass"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🛰️ 위성 지나가는 밤", "🛰️ Satellite pass"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      const c = cur();
      if (S.n) parts.push(el("p", "sub", L(`지금까지 ${S.n}번 봤어요.`, `Seen ${S.n} times so far.`)));
      if (!c || c.seen) { parts.push(el("p", null, L(`${jo(nm(), "이", "가")} 다음 패스 시각을 알려 줄 거예요.`, `${nm()} will tell you the next pass time.`))); return fin(); }
      if (!inWin() || !onCampus()) { parts.push(el("p", null, L(`${hm(c.m)} 앞뒤 8분, 캠퍼스 바깥에서 올려다봐요.`, `Look up from outdoors on campus within 8 minutes of ${hm(c.m)}.`))); return fin(); }
      parts.push(el("p", null, L("서쪽 하늘에 별 하나가 천천히, 흔들림 없이 움직인다. 깜빡이지 않는다. 별이 아니다.", "In the western sky a single star moves slowly, without wavering. It doesn't blink. It isn't a star.")));
      const b = el("button", null, L("👋 손 흔들어 보기", "👋 Wave at it")); b.type = "button"; b.id = "satpass-look"; b.style.color = "#eef2ff";
      b.onclick = () => {
        const r = look(); if (!r) return open();
        const p = el("div"); p.id = "satpass-done";
        p.append(el("p", "say", L("빛이 동쪽 지붕 너머로 사라졌다. 곧 문자가 왔다.", "The light slips past the eastern rooftops. A text arrives soon after.")));
        p.append(el("p", "say", `${emo()} ${nm()}: ${r.tale ? L(r.tale[0], r.tale[1]) : L("\"방금 신호 잘 잡혔어. 네가 손 흔든 거 같아.\"", "\"Signal came in clean just now. I bet that was you waving.\"")}`));
        open(p);
      };
      parts.push(b);
      fin();
    }
    K.satPass = { open, look, cur, plan, get state() { return S; } };
  });
})();
