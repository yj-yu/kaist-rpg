/* campus-place-title.js: 미니맵 제목("캠퍼스")을 지금 있는 곳 이름으로 바꾼다.
   - 교내 번호 건물 안이나 벽에서 30m 안이면 "E14 본관", 아니면 이름 있는 운동장, 연못, 공원 면 이름,
     캠퍼스 경계 안이면 "KAIST 캠퍼스", 밖이면 가까운 동네(어은동, 궁동, 500m 안) 또는 "대전".
   - 0.5초마다 한 번, 바뀔 때만 글자를 고친다. 긴 이름은 말줄임, 전체 이름은 title로.
   ?placetitle=0 으로 끈다. API: KRPG.placeTitle = { now() } */
(function () {
  "use strict";
  const K = window.KRPG;
  if (!K) return;
  const L = (ko, en) => (window.I18N && I18N.L ? I18N.L(ko, en) : ko);
  const en = () => window.I18N && I18N.lang === "en";
  const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const edge = (x, z, p) => { let d = Infinity; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[j], b = p[i], ex = b[0] - a[0], ez = b[1] - a[1], l = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / l)); d = Math.min(d, Math.hypot(x - a[0] - t * ex, z - a[1] - t * ez)); } return d; };
  const strip = s => (s || "").replace(/\s*\([^)]*\)\s*$/, "");
  const PLACES = new Set(["park", "pitch", "water", "pond", "garden", "recreation_ground", "track", "sports_centre", "village_green"]);

  K.onBuilt(() => {
    if (new URLSearchParams(location.search).get("placetitle") === "0") return;
    const D = K.D || {};
    const campus = (D.campus || []).filter(p => p && p.length > 2);
    const coded = (K.buildings || []).filter(B => B.b && B.b.in && B.b.d && B.p && B.p.length > 2 && B.box);
    const areas = (D.a || []).filter(a => a.n && a.p && a.p.length > 2 && PLACES.has(a.t));
    const towns = [["eoeun", "어은동", "Eoeun-dong"], ["gung", "궁동", "Gung-dong"]].map(([id, ko, e]) => ({ at: (D.districtStarts || {})[id], ko, e })).filter(t => t.at);

    function now() {
      const P = K.player && K.player.pos; if (!P) return "";
      const x = P.x, z = P.z;
      let best = null, bd = 30;
      for (const B of coded) {
        const b = B.box; if (x < b[0] - bd || x > b[2] + bd || z < b[1] - bd || z > b[3] + bd) continue;
        const d = inPoly(x, z, B.p) ? 0 : edge(x, z, B.p);
        if (d < bd) { bd = d; best = B; }
      }
      if (best) return best.b.d + " " + strip(en() && best.b.en ? best.b.en : best.b.n);
      for (const a of areas) if (inPoly(x, z, a.p)) return strip(en() && a.en ? a.en : a.n);
      if (campus.some(p => inPoly(x, z, p))) return L("KAIST 캠퍼스", "KAIST campus");
      for (const t of towns) if (Math.hypot(t.at.x - x, t.at.z - z) < 500) return L(t.ko, t.e);
      return L("대전", "Daejeon");
    }

    let el = null, last = "", acc = .5;
    K.onFrame(dt => {
      acc += dt; if (acc < .5) return; acc = 0;
      if (!el || !el.isConnected) {
        el = document.querySelector("#gk-mini-panel .gk-mini-head strong");
        if (!el) return;
        Object.assign(el.style, { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: K.mobile ? "7.5em" : "11em", display: "inline-block", verticalAlign: "middle" });
        last = "";
      }
      const t = now();
      if (t && t !== last) { last = t; el.textContent = t; el.title = t; }
    });
    K.placeTitle = { now };
  });
})();
