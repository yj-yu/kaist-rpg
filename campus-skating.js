/* campus-skating.js: ⛸️ 실내 빙상장. 둔산 탄방 동네(260m)에서 매일 10~20시, 하루 한 번. 입장과 스케이트 빌리기 7,000원.
   - 빙판 위에서 몸이 흔들릴 때마다 알맞은 동작을 고른다: 왼쪽으로 기울기, 오른쪽으로 기울기, 무릎 굽히기, 팔 벌리기.
     라운드 수는 4 + 지금 단계(0~3). 넘어진 횟수가 1 이하면 잘 탄 날이고 단계가 하나 오른다(벽 잡고 걷기, 혼자 서기, 한 바퀴, 뒤로 타기).
   - 친구와 손잡고 타면: 친구가 초보면 내가 잡아 준다(+3, 내가 한 바퀴 단계 이상이면 +1), 보통이면 +2, 잘 타면 첫 실수 한 번을 잡아 준다(+2).
   - 뒤로 타기 단계에 오르면 빙상장 배지(가방).
   이벤트 skate {score, falls, good, lv, up, mate, n}
   API: KRPG.skating = {open(), start(mate), act(k), skill(id), LV, WOB, state, run}  저장 "kaist.skating.v1"  끄기 ?skating=0, 시험 ?skateany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]skating=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.skating.v1", ANY = /[?&]skateany=1\b/.test(location.search), PLACE = "dunsan-tanbang", PRICE = 7000;
  const ACT = { left: ["⬅️ 왼쪽으로 기울기", "⬅️ Lean left"], right: ["➡️ 오른쪽으로 기울기", "➡️ Lean right"], knees: ["🦵 무릎 굽히기", "🦵 Bend your knees"], arms: ["👐 팔 벌리기", "👐 Spread your arms"] };
  const AK = Object.keys(ACT);
  // [상황, 맞는 동작]
  const WOB = [
    [["몸이 오른쪽으로 쏠린다.", "You're tipping to the right."], "left"],
    [["커브에서 바깥쪽 왼편으로 밀려난다.", "The curve is pushing you out to the left."], "right"],
    [["속도가 너무 붙었다. 발밑이 떨린다.", "You've picked up too much speed. Your feet are shaking."], "knees"],
    [["얼음에 홈이 파인 자리를 지난다.", "You're crossing a rutted patch of ice."], "knees"],
    [["상체가 앞뒤로 휘청인다.", "Your upper body is rocking back and forth."], "arms"],
    [["옆 사람이 스치고 지나가서 중심이 흔들린다.", "Someone brushes past and throws off your balance."], "arms"],
    [["왼발이 미끄러져 몸이 왼쪽으로 넘어가려 한다.", "Your left foot slips and you start falling to the left."], "right"],
    [["오른쪽 난간에 너무 붙어 버렸다.", "You've drifted right up against the right-hand rail."], "left"]
  ];
  const LV = [["벽 잡고 걷기", "Hugging the wall"], ["혼자 서기", "Standing on my own"], ["한 바퀴 돌기", "A full lap"], ["뒤로 타기", "Skating backward"]];
  let S = { day: -1, n: 0, lv: 0, falls: 0, good: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 14;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (h() >= 10 && h() < 20);
    const winter = () => [12, 1, 2].includes(K.clock?.calendar?.month);
    // 친구 실력: 0 초보, 1 보통, 2 잘 탐
    const skill = id => mix("skate:" + id) % 3;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.skate_pin) K.bag.ITEMS.skate_pin = { ic: "⛸️", n: ["빙상장 배지", "Ice rink pin"], price: 0, buff: 10, d: ["뒤로 타기까지 익히고 받은 배지. 보면 10분 동안 XP +10%", "Earned for learning to skate backward. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    let R = null;
    function start(mate) {
      if (R || S.day === d() || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      if (!ANY && K.wallet && !K.wallet.spend?.(PRICE * (mate ? 2 : 1), L("빙상장 입장", "Ice rink entry"))) return { broke: true };
      const n = 4 + S.lv, base = mix("rink:" + d()), rounds = [];
      for (let i = 0; i < n; i++) rounds.push((base + i * 3 + (base >>> (i + 3) & 1)) % WOB.length);
      R = { mate: mate || null, ms: mate ? skill(mate) : -1, rounds, i: 0, score: 0, falls: 0, saved: false, log: [] };
      return R;
    }
    function act(k) {
      if (!R || !ACT[k] || R.i >= R.rounds.length) return null;
      const w = WOB[R.rounds[R.i]], ok = w[1] === k;
      let caught = false;
      if (ok) R.score++;
      else if (R.ms === 2 && !R.saved) { R.saved = caught = true; }
      else R.falls++;
      R.log.push({ ok, caught, want: w[1] });
      R.i++;
      const res = { ok, caught, want: w[1] };
      if (R.i >= R.rounds.length) res.end = finish();
      return res;
    }
    function finish() {
      const r = R; R = null;
      const good = r.falls <= 1, up = good && S.lv < LV.length - 1;
      if (up) S.lv++;
      S.day = d(); S.n++; S.falls += r.falls; if (good) S.good++; save();
      let bond = 0;
      if (r.mate) { bond = r.ms === 0 ? 3 + (S.lv >= 2 ? 1 : 0) : 2; K.bonds?.add?.(r.mate, bond, "skate"); K.life?.add?.("social", 15); }
      if (up && S.lv === LV.length - 1) { reg(); K.bag?.add?.("skate_pin", 1); }
      K.clock?.advance?.(90);
      K.life?.add?.("fun", 25 + (winter() ? 5 : 0)); K.life?.add?.("energy", -10);
      K.rpg?.addXP?.(15 + r.score * 4 + (up ? 20 : 0), L("스케이트", "Ice skating"));
      const ev = { score: r.score, falls: r.falls, good, lv: S.lv, up, mate: r.mate, n: S.n, bond, ms: r.ms };
      K.emit("skate", ev);
      return ev;
    }
    // 화면
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "skating"; dialog.addEventListener("click", e => { if (e.target === dialog && !R) dialog.close(); }); document.body.append(dialog); }
      const row = el("div", "row"); if (!R) row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const head = () => el("h2", null, L("⛸️ 실내 빙상장", "⛸️ Indoor ice rink"));
    function open(last) {
      if (R) return round(last);
      const parts = [head()];
      if (last) parts.push(last);
      parts.push(el("p", "sub", L(`지금 단계: ${P(LV[S.lv])}. 지금까지 ${S.n}번, 넘어진 횟수 ${S.falls}번`, `Level: ${P(LV[S.lv])}. ${S.n} visits, ${S.falls} falls so far`)));
      if (!near()) parts.push(el("p", null, L(`${pname()} 쪽 빙상장에서 열어요. 10~20시.`, `Open this at the rink near ${pname()}. 10:00-20:00.`)));
      else if (!openNow()) parts.push(el("p", null, L("빙상장은 10~20시에 열어요.", "The rink is open 10:00-20:00.")));
      else if (S.day === d()) parts.push(el("p", null, L("오늘은 다리가 후들거려요. 내일 또 와요.", "Your legs are jelly. Come back tomorrow.")));
      else {
        parts.push(el("p", null, winter() ? L("겨울 음악이 흘러나오고 빙판 가운데 커다란 트리가 서 있다.", "Winter songs play and a big tree stands in the middle of the ice.") : L("빙판에서 찬 공기가 올라온다. 대여 창구에서 스케이트 끈을 조였다.", "Cold air rises off the ice. You lace up rental skates at the counter.")));
        parts.push(el("p", "sub", L(`입장과 스케이트 빌리기 ${K.wallet?.won?.(PRICE) || PRICE + "원"} (친구 몫도 낸다). 흔들릴 때 알맞은 동작을 골라요.`, `Entry and skate rental ${K.wallet?.won?.(PRICE) || PRICE} each (you pay for your friend too). Pick the right move when you wobble.`)));
        let pick = null;
        const fs = friends();
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        const paint = () => fb.querySelectorAll("button").forEach(b => b.style.outline = b.dataset.mate === pick ? "2px solid #f2cc8f" : "");
        for (const id of fs.slice(0, 8)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { pick = pick === id ? null : id; paint(); }); b.dataset.mate = id; fb.append(b); }
        if (fs.length) parts.push(el("p", "sub", L("손잡고 탈 친구(골라도 되고 안 골라도 돼요)", "Skate hand in hand with (optional)")), fb);
        const go = btn(L("⛸️ 빙판으로", "⛸️ Onto the ice"), () => { const r = start(pick); if (r?.broke) return K.toast?.(L("지갑이 비었어요...", "Your wallet is empty..."), true); if (r) round(); });
        go.id = "skate-go"; go.style.marginTop = "8px"; parts.push(go);
      }
      frame(parts);
    }
    function round(last) {
      if (!R) return open(last);
      const parts = [head()];
      if (last) parts.push(last);
      if (R.mate) parts.push(el("p", "sub", R.ms === 0 ? L(`${nm(R.mate)}의 손이 덜덜 떨린다. 내가 잡아 줘야 한다.`, `${nm(R.mate)}'s hand is trembling. You'll have to hold them up.`) : R.ms === 2 ? L(`${nm(R.mate)}의 손이 든든하다. 한 번쯤은 잡아 줄 것 같다.`, `${nm(R.mate)} has a steady grip. They'll catch you at least once.`) : L(`${nm(R.mate)}의 옆에서 나란히 탄다.`, `You skate side by side with ${nm(R.mate)}.`)));
      parts.push(el("p", "sub", L(`${R.i + 1}/${R.rounds.length}, 넘어짐 ${R.falls}`, `${R.i + 1}/${R.rounds.length}, falls ${R.falls}`)));
      const q = el("p", "say", P(WOB[R.rounds[R.i]][0])); q.id = "skate-q"; parts.push(q);
      const box = el("div"); box.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px";
      const order = AK.slice(), m = mix(d() + ":skate:" + R.i);
      for (let i = order.length - 1; i > 0; i--) { const j = (m >>> i) % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
      for (const k of order) { const b = btn(P(ACT[k]), () => { const r = act(k); if (!r) return; if (r.end) return done(r); const p = el("p", null, r.ok ? L("👍 버텼다!", "👍 Held it!") : r.caught ? L(`🤝 ${nm(R.mate)}의 손이 팔을 붙잡았다. 휴.`, `🤝 ${nm(R.mate)} grabbed your arm. Phew.`) : L(`💥 꽈당! (${P(ACT[r.want])}였어야 했다)`, `💥 Thud! (should have been: ${P(ACT[r.want])})`)); round(p); }); b.dataset.act = k; box.append(b); }
      parts.push(box);
      frame(parts);
    }
    function done(r) {
      const e = r.end, p = el("div");
      p.append(el("p", null, e.good ? L(`잘 탔다! 버틴 ${e.score}번, 넘어진 ${e.falls}번.`, `Great session! Held ${e.score} times, fell ${e.falls}.`) : L(`엉덩이가 얼얼하다. 버틴 ${e.score}번, 넘어진 ${e.falls}번.`, `Your backside is sore. Held ${e.score} times, fell ${e.falls}.`)));
      if (e.up) p.append(el("p", "sub", L(`단계가 올랐다: ${P(LV[e.lv])}`, `Level up: ${P(LV[e.lv])}`) + (e.lv === LV.length - 1 ? L(" ⛸️ 빙상장 배지를 받았다!", " ⛸️ You got the ice rink pin!") : "")));
      if (e.mate) p.append(el("p", "say", e.ms === 0 ? L(`${nm(e.mate)}: "너 아니었으면 열 번은 넘어졌어. 핫초코는 내가 살게."`, `${nm(e.mate)}: "I'd have fallen ten times without you. Hot chocolate's on me."`) : e.ms === 2 ? L(`${nm(e.mate)}: "다음엔 뒤로 타는 거 알려 줄게."`, `${nm(e.mate)}: "Next time I'll teach you to skate backward."`) : L(`${nm(e.mate)}: "둘이 같이 넘어진 거 영상 찍혔으면 대박이었는데."`, `${nm(e.mate)}: "If someone filmed us falling together, it'd go viral."`)), el("p", "sub", L(`우정 +${e.bond}`, `+${e.bond} friendship`)));
      p.id = "skate-done";
      open(p);
    }
    K.skating = { open, start, act, skill, LV, WOB, get state() { return S; }, get run() { return R; } };
  });
})();
