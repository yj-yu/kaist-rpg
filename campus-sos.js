/* 친구의 SOS: 친한 사이(우정 1단계) 특수 인물이 가끔 시내에서 곤란한 일을 겪고 문자로 도움을 청한다.
   나흘에 한 번쯤(게임 시각 9~19시) 토스트와 목표판에 "○○가 △△에서 SOS". 게임 3시간 안에 그 동네(하차 지점 90m 안)에 가면 도와준다.
   사정 6가지: 지갑, 휴대폰 배터리, 우산, 짐 나르기, 길 잃음, 빈 속. 돈이 드는 일은 지갑에서 쓰고 다음 날 갚아 준다.
   도우면 우정 +10, XP 80. 늦으면 "괜찮아, 해결했어" 문자와 우정 -2.
   이벤트 sos {id, to}, sosDone {id, to}
   API: KRPG.sos = {cur(), start(id?, to?), help(), state}  저장 localStorage "kaist.sos.v1" {cur:{id,to,k,until,d}, next, total, owe:[{id,n,d}]}
   ?sos=1 이면 곧바로 하나 일으킨다(시험용). 시내 정류장 자료가 아직 없으면(버스를 한 번도 안 열었으면) 일어나지 않는다. */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sos=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.sos.v1";
  let S = { cur: null, next: -1, total: 0, owe: [] };
  try { S = { ...S, ...(JSON.parse(localStorage.getItem(KEY) || "null") || {}) }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const mins = () => day() * 1440 + (K.clock?.hour ?? 12) * 60;
  // [부탁 문자, 도착해서 한 일, 드는 돈]
  const CASE = [
    [["지갑을 집에 두고 나왔어. 버스비가 없어서 {p}에 갇혔어 ㅠ", "Left my wallet at home. Stuck in {p} without bus fare."], ["교통비를 빌려줬다. '내일 꼭 갚을게!'", "You lend bus fare. 'I'll pay you back tomorrow!'"], 3000],
    [["휴대폰 배터리 3%. {p}인데 보조 배터리 있어?", "Phone at 3%. I'm in {p}. Got a power bank?"], ["보조 배터리를 건넸다. 화면이 켜지자 둘 다 박수를 쳤다.", "You hand over a power bank. The screen lights up and you both clap."], 0],
    [["{p}에 왔는데 갑자기 비가 와. 우산 좀...", "I'm in {p} and it suddenly started pouring. Umbrella...?"], ["편의점 우산을 하나 사서 같이 썼다.", "You buy a convenience-store umbrella and share it."], 5000],
    [["{p}에서 동아리 짐을 혼자 옮기는 중. 손 하나만 빌려줘!", "Moving club gear alone in {p}. Lend me a hand!"], ["상자 여섯 개를 같이 날랐다. 팔이 조금 떨린다.", "You carry six boxes together. Your arms tremble a bit."], 0],
    [["{p}에서 길을 잃었어. 지도 앱이 나를 빙글빙글 돌려.", "Lost in {p}. The map app keeps spinning me around."], ["정류장까지 같이 걸어 줬다. '역시 너밖에 없다.'", "You walk them to the stop. 'You're the only one I can count on.'"], 0],
    [["{p}에서 하루 종일 굶었어. 같이 밥 먹어 줄 사람...", "Haven't eaten all day in {p}. Anyone to eat with...?"], ["국밥 두 그릇을 시켰다. 오늘 밥값은 내가 냈다.", "Two bowls of gukbap. You cover the meal today."], 8000]
  ];
  K.onBuilt(() => {
    const info = id => K.specials?.info?.(id), nm = id => info(id)?.name || id, emo = id => info(id)?.emoji || "🙂";
    const places = () => K.transit?.places?.() || [];
    const place = id => places().find(p => p.id === id);
    const pname = p => p ? L(p.label, p.en || p.label) : "";
    const friends = () => (K.specials?.list?.() || []).filter(x => x.met && !K.abroad?.away?.(x.id) && (K.bonds?.level?.(x.id) || 0) >= 1).map(x => x.id);
    function start(id, to) {
      if (S.cur) return false;
      const fr = friends(); id = id || fr[Math.floor(Math.random() * fr.length)]; if (!id) return false;
      const ps = places(); if (!ps.length) return false; // 시내 자료는 버스를 처음 열 때 받는다(첫 화면에서 받지 않기)
      const p = (to && place(to)) || ps[Math.floor(Math.random() * ps.length)];
      const k = Math.floor(Math.random() * CASE.length);
      S.cur = { id, to: p.id, k, until: mins() + 180, d: day() }; S.next = day() + 3 + Math.floor(Math.random() * 3); save();
      const t = CASE[k][0];
      K.toast?.(`🆘 ${emo(id)} ${nm(id)}: ` + L(t[0], t[1]).replace("{p}", pname(p)), true);
      K.emit("sos", { id, to: p.id }); K.refreshGoals?.(); return true;
    }
    function help() {
      const c = S.cur; if (!c) return false;
      const C = CASE[c.k], cost = C[2];
      if (cost && !K.wallet?.spend?.(cost, L("친구 SOS", "Friend SOS"))) { K.toast?.(L("💸 지갑이 비었어요. 그래도 같이 있어 줬어요.", "💸 Your wallet is empty, but you stayed with them.")); }
      else if (cost) S.owe.push({ id: c.id, n: cost, d: day() + 1 });
      S.cur = null; S.total++; save();
      K.bonds?.add?.(c.id, 10, "sos"); K.rpg?.addXP?.(80, L("친구 SOS", "Friend SOS"));
      K.toast?.(`🆘 ${emo(c.id)} ` + L(C[1][0], C[1][1]) + L(" 우정 +10, +80 XP", " Friendship +10, +80 XP"), true);
      K.emit("sosDone", { id: c.id, to: c.to }); K.refreshGoals?.(); return true;
    }
    let acc = 0;
    K.onFrame(dt => {
      if ((acc += dt) < 1.5) return; acc = 0;
      const c = S.cur, h = K.clock?.hour ?? 12;
      // 갚을 돈
      if (S.owe.length) { const due = S.owe.filter(o => o.d <= day()); if (due.length) { S.owe = S.owe.filter(o => o.d > day()); save(); for (const o of due) { K.wallet?.earn?.(o.n, L("친구가 갚은 돈", "Friend paid back")); K.toast?.(`💸 ${emo(o.id)} ${nm(o.id)}: ` + L(`어제 고마웠어! ${o.n.toLocaleString()}원 보냈어.`, `Thanks for yesterday! Sent you ₩${o.n.toLocaleString()}.`)); } } }
      if (c) {
        if (mins() > c.until) { S.cur = null; save(); K.bonds?.add?.(c.id, -2, "sos"); K.toast?.(`📱 ${emo(c.id)} ${nm(c.id)}: ` + L("괜찮아, 어떻게든 해결했어. 다음엔 와 줘.", "It's fine, I sorted it out. Come next time.")); K.refreshGoals?.(); return; }
        const p = place(c.to), q = K.player?.pos;
        if (p && q && !K.vehicles?.active && Math.hypot(p.x - q.x, p.z - q.z) < 90) help();
        return;
      }
      if (/[?&]sos=1\b/.test(location.search) && !S.total && friends().length) { start(); return; }
      if (day() >= S.next && h >= 9 && h < 19 && friends().length && Math.random() < .02) start();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null; const p = place(c.to), left = Math.max(0, Math.ceil(c.until - mins()));
      return { ic: "🆘", color: "#e05d5d", t: L(`${nm(c.id)} SOS: ${pname(p)}`, `${nm(c.id)} SOS: ${pname(p)}`), m: L(`게임 시간 ${left}분 안에 가요 (🚌, 🚕)`, `Get there within ${left} game min (🚌, 🚕)`), ...(p ? { x: p.x, z: p.z, place: pname(p) } : {}) };
    });
    K.sos = { cur: () => S.cur, start, help, get state() { return S; } };
  });
})();
