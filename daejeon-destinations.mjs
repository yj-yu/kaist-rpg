// List only starts that can be reached with the tiles in this build.
export function publishedPlaces(manifest, places = []) {
  const bounds = manifest.regions.flatMap(region => region.chunks.map(tile => tile.bounds));
  const entries = new Map();
  for (const place of [...places, ...(manifest.preview || [])]) {
    if (!place || typeof place.id !== "string" || !place.label || !place.en ||
        !Number.isFinite(place.x) || !Number.isFinite(place.z)) continue;
    if (bounds.some(([west,north,east,south]) =>
      west <= place.x && place.x < east && north <= place.z && place.z < south)) {
      entries.set(place.id, place);
    }
  }
  return Array.from(entries.values());
}

export async function loadPlaces(manifest, url) {
  const response = await fetch(url,{cache:"no-cache"});
  if (response.status === 404) return publishedPlaces(manifest);
  if (!response.ok) throw Error("City destinations HTTP " + response.status);
  const data = await response.json();
  if (data.schema !== 1 || !Array.isArray(data.places)) throw Error("Invalid city destinations");
  return publishedPlaces(manifest, data.places);
}

export function cityURL(id, current) {
  const url = new URL("./", current);
  const params = new URL(current).searchParams;
  for (const key of ["lang","gfx"]) {
    if (params.has(key)) url.searchParams.set(key, params.get(key));
  }
  url.searchParams.set("city",id);
  url.searchParams.set("server","off");
  return url;
}
