/* main.js: 부팅 순서. campus.json 받기 → 세계 세우기(world.js) → 고리(onBuilt) 실행 → 그리기 시작. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id), L = (a, b) => I18N.L(a, b);
  const scriptURL = new URL(document.currentScript.src);
  const cityId = new URLSearchParams(location.search).get("city");
  const prog = (v, m) => { $("loadbar").style.width = v + "%"; if (m) $("loadmsg").textContent = m; try { window.KaistLoading?.progress(v,m); } catch (e) { console.warn(e); } };
  prog(10, L("지도 펴는 중", "Unfolding the map"));
  const json = r => { if (!r.ok) throw Error(r.status); return r.json(); };
  Promise.all([fetch("campus.json").then(json), fetch("content/districts/map.json"+new URL(document.currentScript.src).search).then(json).catch(e=>{
    console.warn("District map unavailable", e); return null;
  })]).then(([base,town])=>window.KaistDistrictMap(base,town)).then(D => {
    prog(55, L("건물 세우는 중", "Raising buildings"));
    return new Promise(r => requestAnimationFrame(() => setTimeout(() => r(D), 0)));
  }).then(D => {
    const K = KRPG.buildWorld(D, $("view"));
    if (cityId && cityId !== "off") {
      K.player.setCityEntryPending(true);
      const moduleURL = new URL("daejeon-city-play.mjs", scriptURL);
      moduleURL.search = scriptURL.search;
      import(moduleURL.href).then(module => module.enter(K, cityId)).catch(error => {
        K.player.setCityEntryPending(false);
        K.toast(L("도시 지도를 열 수 없어 캠퍼스에 머물러요.", "The city map could not be opened. You are on campus."));
        console.warn("Daejeon entry", error);
      });
    }
    prog(100);
    const enter = () => { $("loading")?.remove(); $("hud").hidden = false; K.start(); window.__g = K; window.EtaversePhoto?.install({school:"kaist",world:()=>K,ready:()=>window.__g===K&&!$("hud").hidden,place:"KAIST 캠퍼스"}); };
    try { if(window.KaistLoading) window.KaistLoading.finish(enter); else enter(); } catch(e) { console.warn(e); enter(); }
  }).catch(e => { console.error(e); $("loadmsg").textContent = L("지도를 불러오지 못했어요: ", "Could not load the map: ") + e.message; window.KaistLoading?.fail(); });
})();
