/* campus-umbrellawalk.js: ☂️ 우산 같이 쓰기. 비 오는 날 캠퍼스에서 우산을 가진 내게 친구가 "우산이 없어서 건물 앞에 갇혔어" 하고 연락한다.
   - 조건: 비(K.weather.kind rain), 가방에 우산, 캠퍼스, 9~21시, 친한 친구(우정 1단계 이상) 하나. 하루 한 번, 사흘에 한 번까지.
   - 1) 친구가 있는 건물(지금 자리에서 80~350m) 둘레 12m 안으로 가면 2) 친구가 우산 안으로 들어오고, 가려는 건물(150~400m)까지 직접 걸어 데려다준다.
   - 같이 걷는 동안 뛰면(Shift, 세게 민 조이스틱) 친구 어깨가 젖는다. 3초 넘게 뛰면 '젖음'. 도착하면 우정 +3(안 젖으면 +1), XP 25.
   - 가는 도중 비가 그치면 그 자리에서 끝(우정 +2), 데리러 가기 전에 그치면 고맙다는 말과 우정 +1. 날이 바뀌면 사라짐.
   이벤트 umbrellaWalk {id, step: ask|join|done|stop, dry}  why "umbrellawalk"
   API: KRPG.umbrellaWalk = {offer(id), state, from(), to()}  저장 "kaist.umbrellawalk.v1"  끄기 ?umbrellawalk=0, 시험 ?umbrellawalkany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]umbrellawalk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.umbrellawalk.v1", ANY = /[?&]umbrellawalkany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  let S = { day: -1, last: -9, step: 0, who: null, from: null, to: null, run: 0, warned: 0, n: 0, dry: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const info = id => K.specials?.info?.(id) || {};
    const nm = id => info(id).name || L("친구", "Friend"), emo = id => info(id).emoji || "🙂";
    const raining = () => K.weather?.kind === "rain";
    const hasUmb = () => (K.bag?.state?.inv?.umbrella || 0) > 0;
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const bld = code => (K.buildings || []).find(B => B.b?.d === code);
    const bname = code => { const B = bld(code); return B ? L(B.b.n || code, B.b.en || code) : code; };
    const near = (code, r) => { const B = bld(code), p = K.player?.pos; if (!B || !p) return false; const b = B.box; if (!b) return Math.hypot(p.x - B.c[0], p.z - B.c[1]) < r; return Math.hypot(Math.max(b[0] - p.x, 0, p.x - b[2]), Math.max(b[1] - p.z, 0, p.z - b[3])) < r; }; // 건물 상자 둘레에서 잰다
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pickB = (x, z, lo, hi, salt) => {
      const c = (K.buildings || []).filter(B => B.b?.d && B.b.n && /lecture|lab|library|food|dorm|club|admin/.test(B.b.k || "")).map(B => [B, Math.hypot(B.c[0] - x, B.c[1] - z)]).filter(([, r]) => r >= lo && r <= hi);
      return c.length ? c[mix(salt) % c.length][0].b.d : null;
    };
    function offer(id) {
      const p = K.player?.pos; if (!p) return false;
      const list = friends(); id = id || list[mix(d() + ":umb") % (list.length || 1)]; if (!id) return false;
      const from = pickB(p.x, p.z, 80, 350, d() + ":f:" + id); if (!from) return false;
      const B = bld(from), to = pickB(B.c[0], B.c[1], 150, 400, d() + ":t:" + id); if (!to || to === from) return false;
      Object.assign(S, { day: d(), last: d(), step: 1, who: id, from, to, run: 0, warned: 0 }); save();
      K.toast?.(`☂️ ${emo(id)} ${nm(id)}: ` + L(`"우산이 없어서 ${bname(from)} 앞에 갇혔어. 너 우산 있지? ${bname(to)}까지만 같이 쓰자."`, `"No umbrella, I'm stuck in front of ${bname(from)}. You have one, right? Share it to ${bname(to)}?"`), true);
      K.emit("umbrellaWalk", { id, step: "ask" });
      return true;
    }
    function finish(kind) {
      const id = S.who, dry = S.run < 3;
      const pts = kind === "done" ? 3 + (dry ? 1 : 0) : kind === "stop2" ? 2 : 1;
      K.bonds?.add?.(id, pts, "umbrellawalk");
      if (kind === "done") { S.n++; if (dry) S.dry++; K.rpg?.addXP?.(25, L("우산 같이 쓰기", "Sharing an umbrella")); }
      S.step = 3; save();
      const line = kind === "done" ? (dry ? L("\"하나도 안 젖었어. 우산 쓰는 법 아는 사람이네. 고마워!\"", "\"Not a drop on me. You know how to share an umbrella. Thanks!\"") : L("\"어깨가 좀 젖었지만 괜찮아. 덕분에 살았다!\"", "\"My shoulder's a bit wet, but it's fine. You saved me!\""))
        : kind === "stop2" ? L("\"어, 비 그쳤다. 여기서부턴 혼자 갈게. 같이 걸어서 좋았어.\"", "\"Oh, the rain stopped. I'll go on alone from here. That was a nice walk.\"") : L("\"비 그쳤어! 마음만 받을게, 고마워.\"", "\"The rain stopped! Thanks for the thought.\"");
      K.toast?.(`☂️ ${emo(id)} ${nm(id)}: ${line}`, true);
      K.emit("umbrellaWalk", { id, step: kind === "done" ? "done" : "stop", dry: kind === "done" && dry });
    }
    let tick = 0;
    K.onFrame(dt => {
      if (S.step === 2 && K.player?.run && (K.player.speed || 0) > .5) {
        S.run += dt || .016;
        if (S.run > 1.5 && !S.warned) { S.warned = 1; K.toast?.(`☂️ ${emo(S.who)} ${nm(S.who)}: ` + L("\"천천히! 내 어깨 젖어.\"", "\"Slow down! My shoulder's getting wet.\"")); }
      }
      tick += dt; if (tick < (ANY ? .3 : 1)) return; tick = 0;
      if (S.step && S.step < 3 && S.day !== d()) { S.step = 0; save(); return; }
      if (S.step === 1) {
        if (!raining()) return finish("stop1");
        if (near(S.from, 12)) { S.step = 2; save(); K.toast?.(`☂️ ${emo(S.who)} ${nm(S.who)}: ` + L(`"살았다! ${bname(S.to)}까지 부탁해. 천천히 가자."`, `"Saved! To ${bname(S.to)}, please. Let's go slow."`)); K.emit("umbrellaWalk", { id: S.who, step: "join" }); }
        return;
      }
      if (S.step === 2) {
        if (!raining()) return finish("stop2");
        if (near(S.to, 12)) return finish("done");
        return;
      }
      if (S.day === d() || (!ANY && d() - S.last < 3) || !raining() || !hasUmb() || !onCampus() || (!ANY && (h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      S.day = d(); save(); offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.step === 1) return { urgent: true, ic: "☂️", color: "#4fc3f7", t: L(`${nm(S.who)} 데리러 가기`, `Pick up ${nm(S.who)}`), m: L(`${bname(S.from)} 앞, 우산 들고`, `In front of ${bname(S.from)}, with your umbrella`) };
      if (S.step === 2) return { ic: "🌂", color: "#4fc3f7", t: L(`${bname(S.to)}까지 같이 걷기`, `Walk together to ${bname(S.to)}`), m: L("뛰면 친구 어깨가 젖어요", "Running gets your friend wet") };
      return null;
    });
    K.umbrellaWalk = { offer, get state() { return S; }, from: () => bld(S.from), to: () => bld(S.to) };
  });
})();
