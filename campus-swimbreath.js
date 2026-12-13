/* campus-swimbreath.js: 🏊 숨 참지 않아도 되는 물속. '수영장 물개 선배'(swimmer)와 친한 사이(우정 2단계)가 되고 열나흘이 지나면, 선배가 "물속에서 숨 쉬는 법 알려 줄게"라고 한다. 한 번만(잘 안 되면 다른 날 다시).
   - 14~18시 캠퍼스(스포츠 컴플렉스 N3 카드 단추도). 리듬 놀이: 팔 동작 막대가 왼쪽에서 오른쪽으로 흐르고, 초록 칸(고개를 돌릴 때)에서 "숨!"을 누른다. 여덟 번.
     맞은 박자가 여섯 이상이면 25m를 숨 막히지 않고 끝까지 간다. 아니면 선배가 "물 먹었지? 괜찮아" 하고 다음 날 다시.
   - 끝까지 가면 선배 우정 +5(여덟 다 맞으면 +1), 가방에 수모. 못 가도 우정 +1(하루 한 번).
   - 친구 스토리의 "숨을 참지 않아도 되는 물속"을 잇는다.
   이벤트 swimBreath {step: ask|try, hits, ok}  why "swimbreath"
   API: KRPG.swimBreath = {open(), offer(), result(hits), state}  저장 "kaist.swimbreath.v1"  끄기 ?swimbreath=0, 시험 ?swimbreathany=1 ?swimbeat=ms(박자 길이, 헤드리스는 느려서 3000) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]swimbreath=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.swimbreath.v1", ANY = /[?&]swimbreathany=1\b/.test(location.search), WHO = "swimmer", CODE = "N3", BEATS = 8, NEED = 6, BEAT_MS = +(location.search.match(/[?&]swimbeat=(\d+)/)?.[1] || 1100), ZONE = [0.62, 0.86];
  let S = { at: -1, day: -1, tries: 0, done: false, hits: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 15;
    const nm = () => K.specials?.info?.(WHO)?.name || L("수영장 물개 선배", "the pool seal senior"), emo = () => K.specials?.info?.(WHO)?.emoji || "🦭";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && S.day !== d() && ready() && onCampus() && (ANY || (h() >= 14 && h() < 18));
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.swim_cap) I.swim_cap = { ic: "🧢", n: ["물개 선배가 준 수모", "Swim cap from the seal senior"], price: 0, buff: 10, d: ["안쪽에 '숨은 참는 게 아니라 쉬는 것'이라고 적혀 있다. 들고 있으면 10분 동안 XP +10%.", "Written inside: 'Breathing isn't holding, it's letting go.' Holding it gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"물속에서 숨 쉬는 법 알려 줄게. 나도 너한테 물 밖에서 숨 쉬는 법 배웠으니까. 오후에 수영장.\"", "\"Let me teach you to breathe in the water. You taught me to breathe on land, after all. Pool, afternoon.\""));
      K.emit("swimBreath", { step: "ask" });
      return true;
    }
    function result(hits) {
      if (!can() || !(hits >= 0 && hits <= BEATS)) return null;
      hits = hits | 0; const ok = hits >= NEED;
      S.day = d(); S.tries++; S.hits = Math.max(S.hits, hits);
      K.life?.add?.("energy", -15); K.clock?.advance?.(40);
      if (!ok) { save(); K.bonds?.add?.(WHO, 1, "swimbreath"); K.emit("swimBreath", { step: "try", hits, ok: false }); return { ok, hits }; }
      S.done = true; save(); reg(); K.bag?.add?.("swim_cap", 1);
      K.bonds?.add?.(WHO, 5 + (hits === BEATS ? 1 : 0), "swimbreath");
      K.rpg?.addXP?.(40 + hits * 5, L("물속에서 숨 쉬기", "Breathing in the water"));
      K.emit("swimBreath", { step: "try", hits, ok: true });
      return { ok, hits };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 14 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active() || S.day === d()) return null;
      return { ic: "🏊", color: "#29b6f6", t: L("물개 선배의 숨쉬기 수업", "Breathing lesson with the seal senior"), m: L("14~18시 캠퍼스, 스포츠 컴플렉스", "14:00-18:00 on campus, Sports Complex"), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null, timer = null;
    const stop = () => { if (timer) { cancelAnimationFrame(timer); timer = null; } };
    function open(last) {
      stop();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "swimbreath"; document.body.append(dialog); dialog.addEventListener("close", stop); dialog.addEventListener("keydown", e => { if (e.code === "Space") { const b = dialog.querySelector("#swimbreath-btn"); if (b) { e.preventDefault(); b.click(); } } }); }
      const parts = [el("h2", null, L("🏊 숨 참지 않아도 되는 물속", "🏊 Water where you don't hold your breath"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L("25m를 숨 막히지 않고 끝까지 갔어요. 수모는 가방에.", "You made it 25 m without running out of breath. The cap is in your bag."))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("물개 선배와 더 친해지면 수영을 가르쳐 줄지도 몰라요.", "Get closer to the seal senior and they might teach you to swim."))); return fin(); }
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 물 많이 먹었어요. 내일 다시.", "You swallowed enough water today. Again tomorrow."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("14~18시에 캠퍼스 수영장에서 만나요.", "Meet at the campus pool, 14:00-18:00."))); return fin(); }
      parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"팔 돌리다가 고개 돌릴 때, 그때만 '숨!'. 초록 칸에서 눌러. 참지 말고 뱉고, 마시고.\"", "\"When your arm comes round and your head turns, only then: 'Breathe!' Press in the green. Don't hold it, breathe out, breathe in.\"")}`));
      const track = el("div"); track.id = "swimbreath-track"; track.style.cssText = "position:relative;height:28px;border-radius:14px;background:#0d47a1;margin:10px 0;overflow:hidden";
      const zone = el("div"); zone.style.cssText = `position:absolute;top:0;bottom:0;left:${ZONE[0] * 100}%;width:${(ZONE[1] - ZONE[0]) * 100}%;background:#2e7d32`;
      const dot = el("div"); dot.style.cssText = "position:absolute;top:4px;width:20px;height:20px;border-radius:10px;background:#fff;left:0";
      track.append(zone, dot);
      const info = el("p", "sub"); info.id = "swimbreath-info";
      let beat = 0, hits = 0, lastB = -1, t0 = 0;
      const pos = () => ((performance.now() - t0) % BEAT_MS) / BEAT_MS;
      const upd = () => { info.textContent = L(`팔 동작 ${Math.min(beat + 1, BEATS)}/${BEATS}, 숨 ${hits}`, `Stroke ${Math.min(beat + 1, BEATS)}/${BEATS}, breaths ${hits}`); };
      const end = () => {
        stop(); const r = result(hits); if (!r) return open();
        const p = el("div"); p.id = r.ok ? "swimbreath-done" : "swimbreath-again";
        p.append(el("p", "sub", L(`맞은 숨 ${r.hits}/${BEATS}`, `Breaths on beat: ${r.hits}/${BEATS}`)), el("p", "say", `${emo()} ${nm()}: ${r.ok ? L("\"봐, 25m 끝까지 왔잖아. 이제 물속도 네 편이야. 이 수모 가져.\"", "\"See, you made the full 25 m. Now the water is on your side too. Take this cap.\"") : L("\"물 먹었지? 괜찮아, 나도 처음엔 연못 반을 마셨어. 내일 또 하자.\"", "\"Swallowed some water? It's fine, I drank half a pond at first. Again tomorrow.\"")}`));
        open(p);
      };
      const loop = () => {
        const x = pos(); dot.style.left = `calc(${x * 100}% - 10px)`;
        const b = Math.floor((performance.now() - t0) / BEAT_MS);
        if (b !== beat) { beat = b; upd(); if (beat >= BEATS) return end(); }
        timer = requestAnimationFrame(loop);
      };
      const breathe = btn(L("😮‍💨 숨!", "😮‍💨 Breathe!"), () => {
        if (!t0) return; const nb = Math.floor((performance.now() - t0) / BEAT_MS); if (nb >= BEATS || nb === lastB) return; lastB = nb;
        const x = pos(); if (x >= ZONE[0] && x <= ZONE[1]) { hits++; dot.style.background = "#a5d6a7"; } else dot.style.background = "#ef9a9a";
        setTimeout(() => { dot.style.background = "#fff"; }, 200); upd();
      });
      breathe.id = "swimbreath-btn"; breathe.title = L("스페이스 키로도 돼요", "Space works too"); breathe.style.cssText += ";font-size:18px;padding:10px 18px";
      const start = btn(L("🏊 출발", "🏊 Go"), () => { start.remove(); t0 = performance.now(); beat = 0; upd(); timer = requestAnimationFrame(loop); });
      start.id = "swimbreath-start";
      upd(); parts.push(track, info, start, breathe);
      fin();
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !active()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#swimbreath-card")?.remove();
      const box = el("div", "fact"); box.id = "swimbreath-card";
      const b = el("button", null, L("🏊 물개 선배에게 숨쉬기 배우기", "🏊 Breathing lesson with the seal senior")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); row.before(box);
    });
    K.swimBreath = { open, offer, result, ZONE, BEAT_MS, get state() { return S; } };
  });
})();
