/* campus-duckguard.js: 🦆 오리 가족 건널목 지킴이. 오리연못 옆 '거위들의 횡단보도'에서 오리 가족이 건너는 동안(K.waterbirds.crossing.active)
   걸어서 건널목 10m 안에 서 있으면, 다 건넜을 때 "지켜 줘서 고마워" 한마디와 XP 10. 하루 세 번까지.
   - 운전해서 양보하는 보상(campus-waterbirds.js)과 따로, 걷는 사람 몫. 처음 지키면 스크랩북, 열 번이면 칭호.
   - 거위 통역사(goose)와 아는 사이면 하루 한 번 "오리들이 너 이름 외웠대" 소식, 우정 +1.
   이벤트 duckGuard {n, today}
   API: KRPG.duckGuard = {state, check()}  저장 "kaist.duckguard.v1" {n, day, today, told}  끄기 ?duckguard=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]duckguard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.duckguard.v1", CAP = 3;
  let S = { n: 0, day: -1, today: 0, told: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    let was = false, watched = false;
    function check() {
      const C = K.waterbirds?.crossing; if (!C) return;
      const on = !!C.active, p = K.player?.pos;
      if (on && p && !K.vehicles?.active && C.center && Math.hypot(p.x - C.center.x, p.z - C.center.z) < 10) watched = true;
      if (was && !on) {
        if (watched) {
          if (S.day !== d()) { S.day = d(); S.today = 0; }
          if (S.today < CAP) {
            S.today++; S.n++; save();
            K.toast?.("🦆 " + L("오리 가족이 무사히 건넜다. 맨 뒤 새끼 오리가 한 번 돌아본다.", "The duck family made it across. The last duckling looks back once."));
            K.rpg?.addXP?.(10, L("오리 가족 건널목 지킴이", "Duck crossing guard"));
            const G = "goose";
            if (S.told !== d() && K.specials?.state?.met?.[G] && !K.abroad?.away?.(G)) {
              S.told = d(); save();
              setTimeout(() => K.toast?.(`${K.specials?.info?.(G)?.emoji || "🪿"} ${K.specials?.info?.(G)?.name || L("거위 통역사", "Goose interpreter")}: ` + L("\"오리들이 그러는데, 건널목에 서 있던 사람 이름을 외웠대.\"", "\"The ducks say they've memorized the name of the person standing at the crossing.\"")), 1500);
              K.bonds?.add?.(G, 1, "duckguard");
            }
            K.emit("duckGuard", { n: S.n, today: S.today });
          }
        }
        watched = false;
      }
      was = on;
    }
    let t = 0; K.onFrame(dt => { t += dt; if (t < .5) return; t = 0; check(); });
    K.duckGuard = { check, get state() { return S; } };
  });
})();
