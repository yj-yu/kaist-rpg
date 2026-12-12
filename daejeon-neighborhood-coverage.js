/* Supplement the directly linked neighborhood view with the same published shops and missing footprints. */
(() => {
  "use strict";
  const TILE = 500;
  const key = (x,z) => x+"_"+z;

  async function create(K, city, asset) {
    const root = new URL(asset("content/daejeon/index.json"));
    const read = async url => {
      const response = await fetch(url);
      if (!response.ok) throw Error("HTTP " + response.status);
      return response.json();
    };
    const index = await read(root);
    if (!index.storefronts && !index.buildingCoverage) return null;
    const allowed = new Set(index.keys), resident = new Map(), inflight = new Map();
    const perTileURL = name => new URL("tiles/"+name+".json?v="+index.version,root);
    const group = new K.T.Group();
    group.name = "daejeon-neighborhood-coverage";
    let signs, next = 0, disposed = false;
    if (index.storefronts) {
      await import(asset("daejeon-storefronts.js"));
      const font = index.storefronts.font;
      const fontURL = font ? new URL(font.file+"?v="+font.sha256.slice(0,12),root).href : null;
      signs = window.KaistDaejeonStorefronts.create(K,group,fontURL);
    }
    K.scene.add(group);

    function tilesAround(x,z,radius) {
      const tx=Math.floor(x/TILE), tz=Math.floor(z/TILE), keys=[];
      for (let dz=-radius; dz<=radius; dz++) for (let dx=-radius; dx<=radius; dx++)
        keys.push(key(tx+dx,tz+dz));
      return keys;
    }

    function load(name) {
      if (!allowed.has(name) || resident.has(name)) return Promise.resolve();
      if (inflight.has(name)) return inflight.get(name);
      const loading = read(perTileURL(name)).then(data => {
        if (disposed) return;
        const named = new Set((data.s || []).map(sign => sign.b));
        const isSupplement = b => b.id.startsWith("osm:") || b.id.startsWith("ov:");
        const hasSign = b => window.KaistDaejeonRealism?.[b.id]?.sign || window.KaistDaejeonPhotoFacades?.[b.id]?.sign;
        const visible = data.b.filter(b => (isSupplement(b) || named.has(b.id) || hasSign(b)) &&
          !city.stream.overlapsLegacyBuilding(b.p));
        const added = visible.filter(b => isSupplement(b) &&
          b.p.every(p => Number.isFinite(city.heightAt(...p))));
        const buildings = window.KaistDaejeonBuildings(K,added,city.heightAt,false);
        group.add(buildings.mesh);
        const shells = visible.filter(b => (named.has(b.id) || hasSign(b)) && Number.isFinite(city.heightAt(...b.c)))
          .map(b => {
            const review = window.KaistDaejeonFronts?.review(b);
            const grade = Math.max(...b.p.map(p=>city.heightAt(...p)));
            return {b, review, grade, top:grade+(review?.profile.height ?? b.h)};
          });
        const storefronts = signs ? window.KaistDaejeonStorefronts.attach(data.s || [],shells,city.heightAt) : [];
        resident.set(name,{buildings,storefronts});
      }).catch(e => console.warn("Daejeon neighborhood enhancement unavailable",name,e))
        .finally(() => inflight.delete(name));
      inflight.set(name,loading);
      return loading;
    }

    function clear(name,tile) {
      group.remove(tile.buildings.mesh);
      tile.buildings.mesh.traverse(obj => {
        obj.geometry?.dispose();
        if (!obj.material?.userData?.shared) obj.material?.dispose();
      });
      resident.delete(name);
    }

    return {
      ready: (x,z) => Promise.all(tilesAround(x,z,1).map(load)),
      blocked(x,z) {
        return tilesAround(x,z,1).some(name => resident.get(name)?.buildings.at(x,z));
      },
      update(pos,now) {
        if (now < next) return;
        next = now+270;
        const keys=new Set(tilesAround(pos.x,pos.z,1));
        for (const [name,tile] of resident) if (!keys.has(name)) clear(name,tile);
        for (const name of keys) void load(name);
        signs?.update(pos,resident,now);
      },
      dispose() {
        disposed = true;
        for (const [name,tile] of resident) clear(name,tile);
        group.traverse(obj => {
          obj.geometry?.dispose();
          obj.material?.map?.dispose();
          obj.material?.dispose();
        });
        K.scene.remove(group);
      }
    };
  }

  window.KaistDaejeonNeighborhoodCoverage = {create};
})();
