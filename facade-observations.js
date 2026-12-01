/* Reviewed observations only. Keep source, license and attribution for each entry. */
window.KAIST_FACADE_OBSERVATIONS = [];
/* Reviewed cosmetic overrides only; no geometry, collision, or network changes. */
(function(root){
  "use strict";
  const entries = root.KAIST_FACADE_OBSERVATIONS || [];
  const approved = new Map();
  for (const row of entries) {
    if (!row || row.approved !== true || !/^osm:\d+$/.test(row.key) ||
        !/^https:\/\//.test(row.source || "") ||
        !["ODbL-1.0","CC0","CC-BY-4.0","CC-BY-SA-4.0","permission"].includes(row.license)) continue;
    const patch = {};
    for (const key of ["wall","roof","trim","glass"]) {
      if (/^#[0-9a-f]{6}$/i.test(row.patch?.[key] || "")) patch[key] = row.patch[key];
    }
    if (["paint","brick","stone","panel","glass","corrugated"].includes(row.patch?.finish)) patch.finish = row.patch.finish;
    approved.set(row.key,patch);
  }
  root.KaistFacadeObservation = (building, base) => {
    if (!building.in || base.custom || base.detail || base.openPassage || base.wallSections) return base;
    const patch = approved.get("osm:"+building.osm);
    return patch ? Object.assign({},base,patch) : base;
  };
})(window);
