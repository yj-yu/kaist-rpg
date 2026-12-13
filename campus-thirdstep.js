/* campus-thirdstep.js: 🎸 세 번째 계단. '통기타 선배'(busker)와 친한 사이(우정 2단계)가 되고 스물다섯 날이 지나면, 선배가 새 곡 '세 번째 계단'을 처음 부르는 날을 알려 준다. 한 번만.
   - 알린 날부터 처음 오는 금요일 20~22시, 노천극장 카드에서 들으러 간다. 친구 둘까지 데려갈 수 있다.
   - 어느 계단에 앉을지 고른다. 친구 스토리에서 선배가 말한 '네 자리'(세 번째 계단)에 앉으면 선배가 알아본다.
   - 노래가 끝나면 반응 하나(앙코르, 조용한 박수, 가사 한 줄 따라 부르기). 선배 우정 +5, 세 번째 계단이면 +2 더, 데려간 친구마다 +2.
   - 금요일을 놓치면 선배가 녹음 파일을 보내 준다(우정 +1). why "thirdstep".
   이벤트 thirdStep {step: ask|live|missed, seat, ids, react}
   API: KRPG.thirdStep = {open(), offer(), listen(ids, seat, react), showDay(), state}  저장 "kaist.thirdstep.v1"  끄기 ?thirdstep=0, 시험 ?thirdany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]thirdstep=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.thirdstep.v1", ANY = /[?&]thirdany=1\b/.test(location.search), WHO = "busker", SPOT = "노천극장";
  const LYRICS = [["아무도 없던 저녁 계단에", "On the empty evening steps"], ["네가 앉아 끝까지 들어 준 날", "the day you sat and listened to the end"], ["그 자리는 아직 비워 둘게", "I'm keeping that seat for you"]];
  const REACTS = [["👏", ["\"앙코르!\" 외치기", "Shout \"Encore!\""]], ["🤫", ["조용히 오래 박수 치기", "Clap quietly for a long time"]], ["🎵", ["마지막 줄 따라 부르기", "Sing the last line along"]]];
  let S = { at: -1, done: false, seat: 0, react: -1, missed: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 5;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && s.id !== WHO && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    // 알린 날부터 처음 오는 금요일(알린 날이 금요일이면 다음 주 금요일)
    const showDay = () => { if (S.at < 0) return -1; const w0 = (wd() - (d() - S.at) % 7 + 7) % 7; let k = (5 - w0 + 7) % 7; if (k === 0) k = 7; return S.at + k; };
    const spot = () => (K.buildings || []).find(x => x.b?.n === SPOT)?.c || null;
    const nearSpot = () => { if (ANY) return true; const c = spot(), p = K.player?.pos; return !!(c && p && Math.hypot(c[0] - p.x, c[1] - p.z) < 70); };
    const active = () => S.at >= 0 && !S.done;
    const live = () => active() && (ANY || (d() === showDay() && h() >= 20 && h() < 22));
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save(); K.emit("thirdStep", { step: "ask" });
      return true;
    }
    function listen(ids, seat, react) {
      if (!live() || !nearSpot() || ![1, 2, 3, 4, 5].includes(seat) || !REACTS[react]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 2);
      S.done = true; S.seat = seat; S.react = react; save();
      K.bonds?.add?.(WHO, 5 + (seat === 3 ? 2 : 0), "thirdstep");
      for (const id of ids) K.bonds?.add?.(id, 2, "thirdstep");
      K.rpg?.addXP?.(50, L("세 번째 계단 첫 무대", "Third Step premiere"));
      K.life?.add?.("fun", 15); if (ids.length) K.life?.add?.("social", 10);
      K.emit("thirdStep", { step: "live", seat, ids, react });
      return { seat, ids, react };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at < 0) {
        if (!ready() || (!ANY && (d() < 25 || h() < 10 || h() >= 21)) || document.querySelector("dialog[open]")) return;
        if (offer()) open();
        return;
      }
      if (active() && !ANY && d() > showDay()) {
        S.done = true; S.missed = true; save(); K.bonds?.add?.(WHO, 1, "thirdstep"); K.emit("thirdStep", { step: "missed" });
        K.toast?.(`${emo(WHO)} ${nm(WHO)}: ${L("\"못 왔지? 괜찮아. 녹음해 뒀어. 세 번째 계단은 그날도 비워 뒀다.\"", "\"Couldn't make it? It's fine. I recorded it. The third step stayed empty for you anyway.\"")}`);
      }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      if (live()) { const c = spot(); return { ic: "🎸", color: "#bc6c25", t: L("새 곡 '세 번째 계단' 첫 무대", "Premiere of \"Third Step\""), m: L(`${SPOT}, 22시까지`, "Amphitheater, until 22:00"), x: c?.[0], z: c?.[1], place: SPOT, go: nearSpot() ? () => open() : undefined }; }
      const left = showDay() - d();
      return { ic: "🎸", color: "#bc6c25", t: L("선배의 새 곡 첫 무대", "Your senior's song premiere"), m: L(`${left}일 뒤 금요일 20~22시, ${SPOT}`, `Friday in ${left} days, 20:00-22:00, amphitheater`), later: true };
    });
    let dialog = null, st = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "thirdstep"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎸 세 번째 계단", "🎸 Third Step"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { st = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.at < 0) { parts.push(el("p", null, L("통기타 선배와 더 친해지면 들을 노래가 생길지도 몰라요.", "Get closer to the guitar senior and there may be a song to hear."))); return fin(); }
      if (S.done) { parts.push(el("p", null, S.missed ? L("녹음 파일 속 기타 소리 사이로 '세 번째 계단'이 들린다.", "Between the guitar notes in the recording, you hear \"Third Step.\"") : L("노천극장 세 번째 계단을 지날 때마다 그 노래가 떠오른다.", "Every time you pass the third step of the amphitheater, that song comes back."))); return fin(); }
      if (live() && !nearSpot()) { parts.push(el("p", null, L(`${SPOT}으로 가요. 22시까지 노래해요.`, "Head to the amphitheater. The show runs until 22:00."))); return fin(); }
      if (!live()) { parts.push(el("p", "say", `${emo(WHO)} ${nm(WHO)}: ${L(`"새 곡 다 만들었어. 제목은 '세 번째 계단'. ${showDay() - d()}일 뒤 금요일 저녁 8시, 노천극장에서 처음 불러. 와 줄 거지?"`, `"Finished the new song. It's called \\"Third Step.\\" Friday evening at 8, in ${showDay() - d()} days, at the amphitheater. You'll come, right?"`)}`)); return fin(); }
      if (!st) {
        const fs = friends(), sel = new Set();
        parts.push(el("p", null, L("노천극장 계단에 노을이 내려앉았다. 같이 들을 친구를 둘까지 데려가요.", "Sunset settles over the amphitheater steps. Bring up to two friends to listen.")));
        fs.slice(0, 8).forEach(id => { const b = btn(`⬜ ${emo(id)} ${nm(id)}`, () => { if (sel.has(id)) sel.delete(id); else if (sel.size < 2) sel.add(id); b.textContent = `${sel.has(id) ? "☑️" : "⬜"} ${emo(id)} ${nm(id)}`; }); b.dataset.mate = id; parts.push(b); });
        const go = btn(L("➡️ 계단으로", "➡️ To the steps"), () => { st = { ids: [...sel] }; open(); }); go.id = "thirdstep-go"; parts.push(go);
        return fin();
      }
      if (!st.seat) {
        parts.push(el("p", null, L("어디 앉을까? 선배가 언젠가 말한 자리가 있었던 것 같은데.", "Where to sit? You think your senior once mentioned a certain spot.")));
        const box = el("div"); box.style.cssText = "display:flex;gap:6px;flex-wrap:wrap";
        for (let i = 1; i <= 5; i++) { const b = el("button", null, L(`${i}번째 계단`, `Step ${i}`)); b.type = "button"; b.style.color = "#eef2ff"; b.dataset.seat = i; b.onclick = () => { st.seat = i; open(); }; box.append(b); }
        parts.push(box);
        return fin();
      }
      if (st.react == null) {
        parts.push(el("p", "say", st.seat === 3 ? L(`선배가 기타를 메다가 세 번째 계단을 보고 웃는다. "역시 거기 앉을 줄 알았어."`, `Strapping on the guitar, your senior sees you on the third step and grins. "Knew you'd sit there."`) : L("선배가 계단을 한 번 훑어보고 고개를 끄덕인다.", "Your senior scans the steps and nods.")));
        for (const ln of LYRICS) parts.push(el("p", "sub", `🎵 ${P(ln)}`));
        REACTS.forEach((r, i) => { const b = btn(`${r[0]} ${P(r[1])}`, () => {
          const s = st; st = null; const x = listen(s.ids, s.seat, i); if (!x) return open();
          const p = el("div"); p.id = "thirdstep-done";
          p.append(el("p", "say", i === 0 ? L("앙코르에 선배가 한 번 더 불렀다. 두 번째엔 관객이 열 명으로 늘었다.", "At the encore your senior played it again. By the second time there were ten people listening.") : i === 1 ? L("박수 소리가 계단에 오래 울렸다. 선배가 기타를 내려놓고 고개를 숙였다.", "The clapping echoed on the steps for a long time. Your senior set down the guitar and bowed.") : L("마지막 줄을 같이 불렀다. 선배 목소리가 살짝 떨렸다.", "You sang the last line together. Your senior's voice trembled a little.")));
          if (x.ids.length) p.append(el("p", "sub", L(`같이 온 ${x.ids.map(nm).join(", ")}도 그 노래를 흥얼거리며 돌아갔다.`, `${x.ids.map(nm).join(", ")} hummed it all the way back.`)));
          open(p);
        }); b.dataset.react = i; parts.push(b); });
        return fin();
      }
      fin();
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.n !== SPOT || !active()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#thirdstep-card")?.remove();
      const box = el("div", "fact"); box.id = "thirdstep-card";
      const b = el("button", null, live() ? L("🎸 '세 번째 계단' 들으러 가기", "🎸 Go hear \"Third Step\"") : L("🎸 선배 새 곡 첫 무대 날짜 보기", "🎸 When is your senior's premiere?")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); row.before(box);
    });
    K.thirdStep = { open, offer, listen, showDay, get state() { return S; } };
  });
})();
