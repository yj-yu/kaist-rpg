/* campus-dreamafter.js: 🌱 꿈 이야기 그 뒤. 친구 꿈 이야기(팝업 카페, 10km, 도시 노래)를 끝내고 두 이레(14일)가 지나면 뒷이야기가 온다.
   - 팝업 카페: 친구가 그 자리에 진짜 작은 카페를 연다. 그 동네(260m)에서 10~20시, 하루 한 번 들르면 친구가 한 잔 내준다(기운 +10, 우정 +1).
   - 10km: 친구가 하프 마라톤에 신청했다는 소식(친구 스토리)과 고맙다는 알림.
   - 도시 노래: 그 뒤 버스를 타면 버스 라디오에서 그 노래가 흘러나온다(한 번, 우정 +2).
   이벤트 dreamAfter {k, id}, friendCafe {id, n}
   API: KRPG.dreamAfter = {visit(), cafeOpen(), state}  저장 "kaist.dreamafter.v1"  끄기 ?dreamafter=0, 시험 ?afterany=1(14일 기다림 없음) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dreamafter=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.dreamafter.v1", ANY = /[?&]afterany=1\b/.test(location.search), WAIT = 14;
  let S = { seen: {}, ep: {}, cafeDay: -1, cafeN: 0, radio: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = id => K.transit?.nameOf?.(id) || id;
    const SRC = { popup: () => K.popupCafe?.state, run: () => K.friendRun?.state, song: () => K.citySong?.state };
    const nearHood = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const cafeOpen = () => !!S.ep.popup && (ANY || (h() >= 10 && h() < 20));
    function epilogue(k, id) {
      S.ep[k] = 1; save();
      if (k === "popup") {
        K.toast?.(`☕ ${emo(id)} ` + L(`${nm(id)}: "나 그 자리에 진짜 가게 열었어! 너는 평생 공짜야."`, `${nm(id)}: "I opened a real shop at that spot! Your drinks are free for life."`), true);
        K.friendFeed?.post?.(id, "그날 팝업이 진짜 가게가 됐다. 오늘 문 열었어요", "That pop-up became a real shop. Opened today", "☕");
      } else if (k === "run") {
        K.toast?.(`🏅 ${emo(id)} ` + L(`${nm(id)}: "나 하프 마라톤 신청했다! 그날 네 응원 없었으면 시작도 못 했을 거야."`, `${nm(id)}: "I signed up for a half marathon! Couldn't have started without your cheering."`), true);
        K.friendFeed?.post?.(id, "하프 마라톤 신청 완료. 10km 때 같이 뛰어 준 친구 덕분에 용기 냄", "Signed up for a half marathon. Found the courage thanks to the friend who ran my 10K with me", "🏅");
      } else if (k === "song") {
        K.friendFeed?.post?.(id, "내 노래가 동네 라디오에 나온대! 버스 타면 들릴지도", "My song's going on local radio! You might hear it on the bus", "🎧");
      }
      K.emit("dreamAfter", { k, id });
    }
    let acc = 0;
    K.onFrame?.(dt => {
      if ((acc += dt || 0.016) < 2) return; acc = 0;
      for (const [k, f] of Object.entries(SRC)) {
        const st = f(); if (!st?.done || !st.id || S.ep[k]) continue;
        if (S.seen[k] == null) { S.seen[k] = d(); save(); }
        if (ANY || d() - S.seen[k] >= WAIT) epilogue(k, st.id);
      }
    });
    K.on("busRide", e => {
      if (!S.ep.song || S.radio || e?.mode !== "bus") return;
      const id = K.citySong?.state?.id; if (!id) return;
      S.radio = 1; save();
      K.bonds?.add?.(id, 2, "citysong");
      setTimeout(() => K.toast?.(`📻 ` + L(`버스 라디오에서 그 노래가 나온다. 띠링, 치익, 딩동. 기사님이 볼륨을 올렸다. ${nm(id)}에게 바로 문자했다.`, `That song comes on the bus radio. Ring, hiss, ding-dong. The driver turns it up. You text ${nm(id)} right away.`), true), 1200);
    });
    function visit() {
      const st = K.popupCafe?.state; if (!cafeOpen() || !st?.spot || S.cafeDay === d() || !nearHood(st.spot)) return null;
      S.cafeDay = d(); S.cafeN++; save();
      K.life?.add?.("energy", 10); K.life?.add?.("fun", 5);
      K.bonds?.add?.(st.id, 1, "popup");
      K.emit("friendCafe", { id: st.id, n: S.cafeN });
      K.toast?.(`☕ ${emo(st.id)} ` + L(`${nm(st.id)}: "왔어? 늘 먹던 걸로." 따뜻한 한 잔. 기운 +10`, `${nm(st.id)}: "Hey, the usual?" A warm cup. Energy +10`), true);
      return { n: S.cafeN };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const st = K.popupCafe?.state; if (!cafeOpen() || !st?.spot || S.cafeDay === d() || !nearHood(st.spot)) return null;
      return { ic: "☕", color: "#c08552", t: L(`${nm(st.id)}의 카페`, `${nm(st.id)}'s cafe`), m: L("들러서 한 잔", "Stop by for a cup"), go: () => visit(), later: true };
    });
    K.dreamAfter = { visit, cafeOpen, spot: () => K.popupCafe?.state?.spot, get state() { return S; } };
  });
})();
