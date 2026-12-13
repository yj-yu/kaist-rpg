/* campus-citysong.js: 🎧 친구의 도시 노래. 친한 친구(우정 2+, 팝업 카페, 10km 친구와 다른 사람)가 "대전 소리로 노래 한 곡을 만들고 싶다"고 한다(쉰날 뒤부터).
   1) 소리 모으기: 대중교통으로 넷을 녹음한다. 시내버스(문 열리는 소리), 도시철도(다음 역 안내), 타슈(자전거 벨), 역전시장(대전역 동네에 내리면 시장 소리). busRide의 mode와 to로 센다.
   2) 곡 짜기: 첫머리, 첫 소절, 후렴, 끝 네 자리에 소리를 하나씩. 친구 말: 조용하게 시작해서 점점 커지고, 끝은 "다음 역" 안내처럼. 맞는 순서는 벨, 버스, 시장, 지하철.
   3) 첫 공연: 곡을 짠 다음 금요일 19~22시 원도심 거리(대흥 은행 선화 동네). 친구 둘까지 데려갈 수 있다.
   - 관객 = 10 + 맞은 자리마다 10 + 데려간 친구마다 10. 우정 +6(자리 넷 다 맞으면 +3), 데려간 친구 +2, CD(가방), 칭호. 한 번 있는 이야기.
   이벤트 songAsk {id}, songSound {id, k, n}, songArrange {id, right}, songLive {id, ids, crowd, right, n}
   API: KRPG.citySong = {open(), offer(), accept(), record(k), arrange(order), live(guests), SOUNDS, RIGHT, state}  저장 "kaist.citysong.v1"  끄기 ?citysong=0, 시험 ?songany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]citysong=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.citysong.v1", ANY = /[?&]songany=1\b/.test(location.search), STAGE = "daeheung-eunhaeng-seonhwa";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SOUNDS = {
    bell: ["🚲", ["타슈 자전거 벨", "Tashu bike bell"], ["띠링, 작고 맑은 소리", "A small, clear ring"]],
    bus: ["🚌", ["버스 문 열리는 소리", "Bus doors opening"], ["치익, 하고 숨 쉬는 소리", "A pneumatic sigh"]],
    market: ["🧺", ["역전시장 소리", "Station market bustle"], ["흥정, 웃음, 칼질이 한꺼번에", "Haggling, laughter, and chopping all at once"]],
    subway: ["🚇", ["도시철도 다음 역 안내", "Subway next-stop chime"], ["딩동, 이번 역은...", "Ding-dong, the next station is..."]]
  };
  const RIGHT = ["bell", "bus", "market", "subway"];
  const SLOTS = [["첫머리", "Intro"], ["첫 소절", "Verse"], ["후렴", "Chorus"], ["끝", "Outro"]];
  let S = { id: null, step: 0, got: {}, order: null, right: 0, arrDay: -1, done: 0, crowd: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 20, wd = () => K.clock?.calendar?.weekday ?? 5;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = lv => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= lv).map(s => s.id);
    const taken = () => [K.popupCafe?.state?.id, K.friendRun?.state?.id].filter(Boolean);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const nearHood = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const liveOpen = () => ANY || (wd() === 5 && h() >= 19 && h() < 22 && d() > S.arrDay);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.citysong_cd) K.bag.ITEMS.citysong_cd = { ic: "💿", n: ["도시 노래 CD", "City song CD"], price: 0, buff: 10, d: ["친구가 대전 소리로 만든 노래. 내가 모은 소리가 들어 있다. 들으면 10분 동안 XP +10%.", "A song your friend made from Daejeon sounds you recorded. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.id || S.done) return false;
      const fs = friends(2).filter(id => !taken().includes(id)); if (!fs.length || (!ANY && d() < 50)) return false;
      S.id = fs[mix(d() + ":songwho") % fs.length]; S.step = 0; save();
      K.emit("songAsk", { id: S.id });
      K.toast?.(`🎧 ${emo(S.id)} ` + L(`${nm(S.id)}: "내 머릿속 노래 얘기, 들어 볼래?"`, `${nm(S.id)}: "Want to hear about the song in my head?"`), true);
      return true;
    }
    function accept() { if (!S.id || S.step !== 0) return false; S.step = 1; save(); return true; }
    function record(k) {
      if (S.step !== 1 || !SOUNDS[k] || S.got[k]) return false;
      S.got[k] = 1; const n = Object.keys(S.got).length;
      if (n >= 4) S.step = 2;
      save();
      K.toast?.(`🎙️ ${SOUNDS[k][0]} ` + L(`${P(SOUNDS[k][1])} 녹음 (${n}/4)`, `Recorded: ${P(SOUNDS[k][1])} (${n}/4)`));
      K.emit("songSound", { id: S.id, k, n });
      return true;
    }
    function arrange(order) {
      if (S.step !== 2 || !Array.isArray(order) || order.length !== 4 || new Set(order).size !== 4 || order.some(k => !SOUNDS[k])) return null;
      const right = order.filter((k, i) => k === RIGHT[i]).length;
      S.order = order; S.right = right; S.arrDay = d(); S.step = 3; save();
      K.bonds?.add?.(S.id, 2, "citysong");
      K.emit("songArrange", { id: S.id, right });
      return { right };
    }
    function live(guests) {
      if (S.step !== 3 || !liveOpen() || !nearHood(STAGE)) return null;
      const fs = friends(1).filter(id => id !== S.id); guests = [...new Set(guests || [])].filter(id => fs.includes(id)).slice(0, 2);
      const crowd = 10 + S.right * 10 + guests.length * 10;
      S.crowd = crowd; S.done = 1; S.step = 4; save();
      K.bonds?.add?.(S.id, 6 + (S.right === 4 ? 3 : 0), "citysong");
      for (const g of guests) K.bonds?.add?.(g, 2, "citysong");
      reg(); K.bag?.add?.("citysong_cd", 1);
      K.rpg?.addXP?.(120 + S.right * 10, L("친구의 첫 공연", "A friend's first show"));
      K.life?.add?.("social", 20); K.life?.add?.("fun", 20); K.clock?.advance?.(120);
      K.emit("songLive", { id: S.id, ids: [S.id, ...guests], crowd, right: S.right, n: 1 });
      return { crowd, right: S.right, guests };
    }
    K.on("busRide", e => {
      if (S.step !== 1 || !e) return;
      if (e.mode === "bus") record("bus");
      else if (e.mode === "subway") record("subway");
      else if (e.mode === "bike") record("bell");
      if (e.to === "station-market" && e.mode !== "taxi") record("market");
    });
    K.onFrame?.(() => { if (!S.id && !S.done && (ANY || (d() >= 50 && h() >= 10 && h() < 21 && d() % 5 === 2))) offer(); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!S.id || S.done) return null;
      const n = nm(S.id), go = () => open();
      if (S.step === 0) return { ic: "🎧", color: "#9d4edd", t: L(`${n}의 노래 이야기`, `${n}'s song idea`), m: L("눌러서 듣기", "Tap to listen"), go };
      if (S.step === 1) { const miss = Object.keys(SOUNDS).filter(k => !S.got[k]).map(k => SOUNDS[k][0]).join(" "); return { ic: "🎙️", color: "#9d4edd", t: L(`대전 소리 모으기 ${Object.keys(S.got).length}/4`, `Collect Daejeon sounds ${Object.keys(S.got).length}/4`), m: L(`남은 소리 ${miss}. 버스, 지하철, 타슈, 역전시장`, `Still need ${miss}. Bus, subway, Tashu, station market`), later: true }; }
      if (S.step === 2) return { ic: "🎼", color: "#9d4edd", t: L("노래 순서 짜기", "Arrange the song"), m: L(`곡 짜기, ${n}`, `Arrange with ${n}`), go };
      if (S.step === 3) { const q = (K.transit?.places?.() || []).find(p => p.id === STAGE); return { ic: "🎤", color: "#9d4edd", t: L(`${n}의 첫 공연`, `${n}'s first show`), m: L(`${pname(STAGE)}, 금요일 19~22시`, `${pname(STAGE)}, Friday 19:00-22:00`), x: q?.x, z: q?.z, place: pname(STAGE), go: liveOpen() && nearHood(STAGE) ? go : undefined }; }
      return null;
    });
    let dialog = null, order = [], guests = [];
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "citysong"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎧 친구의 도시 노래", "🎧 A friend's city song"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => { order = []; dialog.close(); })); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      const add = (tag, cls, txt) => parts.push(el(tag, cls, txt));
      const choice = (label, data, fn) => { const b = btn(label, fn); b.dataset.k = data; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); };
      if (last) { parts.push(last); return fin(); }
      if (!S.id) { add("p", null, L("아직 아무 이야기도 없다.", "No story yet.")); return fin(); }
      const n = nm(S.id), e = emo(S.id);
      if (S.done) { add("p", "say", L(`${e} ${n}의 도시 노래, 첫 공연 관객 ${S.crowd}명. CD는 가방에 있다.`, `${e} ${n}'s city song drew ${S.crowd} people at its first show. The CD is in your bag.`)); return fin(); }
      if (S.step === 0) {
        add("p", "say", L(`${e} ${n}: "대전 소리로 노래를 만들고 싶어. 버스 문 소리, 지하철 안내, 자전거 벨, 시장 소리. 녹음 좀 도와줄래?"`, `${e} ${n}: "I want to make a song out of Daejeon sounds. Bus doors, subway chimes, bike bells, the market. Will you help me record?"`));
        choice(L("🎙️ 좋아, 녹음기 줘", "🎙️ Sure, hand me the recorder"), "yes", () => { accept(); open(el("p", "say", L("작은 녹음기를 받았다. 이제 타는 것마다 귀를 기울이자.", "You get a tiny recorder. Time to listen closely on every ride."))); });
        return fin();
      }
      if (S.step === 1) {
        add("p", null, L("대중교통을 타면 저절로 녹음된다.", "Sounds record automatically when you ride."));
        for (const [k, s] of Object.entries(SOUNDS)) add("p", S.got[k] ? "say" : "sub", `${S.got[k] ? "✅" : "⬜"} ${s[0]} ${P(s[1])}`);
        return fin();
      }
      if (S.step === 2) {
        add("p", "say", L(`${e} ${n}: "조용하게 시작해서 점점 커지다가, 끝은 '다음 역' 안내처럼 끝내고 싶어."`, `${e} ${n}: "Start quiet, build up louder and louder, then end like a 'next station' chime."`));
        add("p", null, order.map((k, i) => `${P(SLOTS[i])}: ${SOUNDS[k][0]}`).join("  ") || L("네 자리에 소리를 하나씩 놓자.", "Place one sound in each of the four slots."));
        add("p", "sub", L(`${P(SLOTS[order.length])}에 넣을 소리는?`, `Which sound goes in the ${P(SLOTS[order.length]).toLowerCase()}?`));
        for (const k of Object.keys(SOUNDS)) if (!order.includes(k)) choice(`${SOUNDS[k][0]} ${P(SOUNDS[k][1])}: ${P(SOUNDS[k][2])}`, "snd:" + k, () => {
          order = [...order, k]; if (order.length < 4) return open();
          const o = order; order = []; const r = arrange(o); if (!r) return open();
          open(el("p", "say", r.right === 4 ? L(`${n}: "이거야! 소름 돋았어."`, `${n}: "That's it! I got chills."`) : L(`${n}: "음, 나쁘지 않아. 무대에서 부딪쳐 보자."`, `${n}: "Hmm, not bad. Let's try it on stage."`)));
        });
        return fin();
      }
      if (S.step === 3) {
        if (!liveOpen() || !nearHood(STAGE)) { add("p", null, L(`곡 완성! 첫 공연은 금요일 19~22시, ${pname(STAGE)} 원도심 거리.`, `Song done! First show: Friday 19:00-22:00 on the old-town street in ${pname(STAGE)}.`)); return fin(); }
        const fs = friends(1).filter(id => id !== S.id);
        add("p", null, L(`관객이 될 친구를 둘까지 데려가자 (${guests.length}/2)`, `Bring up to two friends to the audience (${guests.length}/2)`));
        for (const id of fs.slice(0, 8)) { const on = guests.includes(id); choice(`${on ? "☑️" : "⬜"} ${emo(id)} ${nm(id)}`, "guest:" + id, () => { guests = on ? guests.filter(x => x !== id) : guests.length < 2 ? [...guests, id] : guests; open(); }); }
        const b = btn(L("🎤 공연 시작", "🎤 Start the show"), () => {
          const r = live(guests); guests = []; if (!r) return open();
          const p = el("div"); p.id = "citysong-done";
          p.append(el("p", "say", L(`띠링, 치익, 시장 소리, 딩동. 내가 모은 소리가 노래가 됐다. 관객 ${r.crowd}명.`, `Ring, hiss, market chatter, ding-dong. The sounds you gathered became a song. ${r.crowd} people listened.`)));
          p.append(el("p", "say", L(`${e} ${n}: "이 노래 크레디트에 네 이름 넣었어. 녹음: 내 친구."`, `${e} ${n}: "I put you in the credits. Recording: my friend."`)));
          open(p);
        }); b.id = "citysong-go"; parts.push(b);
        return fin();
      }
      fin();
    }
    K.citySong = { open, offer, accept, record, arrange, live, SOUNDS, RIGHT, get state() { return S; } };
  });
})();
