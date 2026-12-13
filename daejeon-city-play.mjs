// Load the measured city only when the player follows a published district link.
const moduleURL = new URL(import.meta.url);
function asset(path) {
  const url = new URL(path, moduleURL);
  url.search = moduleURL.search;
  return url.href;
}

function showDistrict(label, licenseURL) {
  const L = window.I18N.L;
  const panel = document.createElement("aside");
  panel.id = "city-district";
  const title = document.createElement("strong");
  title.textContent = label;
  const attribution = document.createElement("a");
  attribution.textContent = L("지도 출처", "Map credits");
  attribution.href = licenseURL;
  attribution.target = "_blank";
  attribution.rel = "noopener";
  const back = document.createElement("a");
  back.textContent = L("캠퍼스로 돌아가기", "Return to campus");
  const campus = new URL(location.href);
  campus.searchParams.delete("city");
  back.href = campus.href;
  const districts = document.createElement("a");
  districts.textContent = L("다른 권역 둘러보기", "Explore another district");
  const directory = new URL("daejeon.html", location.href);
  directory.search = campus.search;
  districts.href = directory.href;
  panel.append(title, attribution, districts, back);
  document.getElementById("hud").append(panel);
  document.body.classList.add("city-exploring");
}

export async function enter(K, id) {
  const L = window.I18N.L;
  let stream, coverage;
  try {
    await Promise.all([
      import(asset("daejeon-city-mask.js")),
      import(asset("daejeon-city-stream.js")),
      import(asset("daejeon-city-paint.js")),
      import(asset("daejeon-city-facades.js")),
      import(asset("daejeon-terrain.js"))
    ]);
    const terrain = await window.KaistCityTerrain.load();
    const heightAt = terrain.bind(K);
    const manifestURL = asset("content/daejeon/manifest.json");
    stream = await window.KaistCityStream.create(K, {
      manifestURL, terrain, heightAt, facades: window.KaistCityFacades, mask: window.KaistCityMask
    });
    let spawn = stream.manifest.preview?.find(place => place.id === id);
    if (!spawn) {
      const {loadPlaces,loadWalks} = await import(asset("daejeon-destinations.mjs"));
      const places = id.includes("--")
        ? await loadWalks(stream.manifest,asset("content/daejeon/cross-area-walks.json"))
        : await loadPlaces(stream.manifest,asset("content/daejeon/destinations.json"));
      spawn = places.find(place => place.id === id);
    }
    if (!spawn || !Number.isFinite(spawn.x) || !Number.isFinite(spawn.z)) {
      throw Error("No published entry for this district");
    }
    stream.update(spawn.x, spawn.z);
    await stream.whenIdle();
    const city = {
      stream, heightAt: stream.walkHeightAt,
      readyAt: (x,z) => stream.readyAt(x,z) && Number.isFinite(terrain.elevation(x,z)),
      blocked: (x,z) => Boolean(stream.buildingAt(x,z) || coverage?.blocked(x,z))
    };
    try {
      await import(asset("daejeon-neighborhood-coverage.js"));
      coverage = await window.KaistDaejeonNeighborhoodCoverage.create(K,city,asset);
      await coverage?.ready(spawn.x,spawn.z);
    } catch (error) {
      console.warn("Daejeon neighborhood coverage unavailable",error);
    }
    K.cityWalk = city;
    if (!K.player.enterCity(spawn.x, spawn.z)) throw Error("District entry is unavailable");
    if((spawn.endpoints || spawn.kind === "local-walk") && spawn.route?.points.length>1){
      const [nextX,nextZ]=spawn.route.points[1];
      K.player.cam.yaw=Math.atan2(spawn.x-nextX,spawn.z-nextZ);
    }
    K.vehicles.parkCityCar?.(spawn);
    K.onFrame((_,now) => {
      stream.update(K.player.pos.x,K.player.pos.z);
      coverage?.update(K.player.pos,now);
    });
    showDistrict(L(spawn.label, spawn.en), new URL(stream.manifest.licenseFile, manifestURL));
    return true;
  } catch (error) {
    coverage?.dispose();
    stream?.dispose();
    delete K.cityWalk;
    K.player.setCityEntryPending(false);
    K.toast(L("도시 지도를 열 수 없어 캠퍼스에 머물러요.", "The city map could not be opened. You are on campus."));
    console.warn("Daejeon entry", error);
    return false;
  }
}
