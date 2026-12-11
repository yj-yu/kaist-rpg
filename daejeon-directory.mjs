import {cityURL, loadPlaces, loadWalks} from "./daejeon-destinations.mjs";

const url = new URL(location.href);
let lang = url.searchParams.get("lang");
if (!lang) { try { lang = localStorage.getItem("kaist.lang"); } catch {} }
const english = lang === "en";
const $ = id => document.getElementById(id);
if (english) {
  document.documentElement.lang = "en";
  document.title = "Explore Daejeon | KAIST RPG";
  $("title").textContent = "Explore Daejeon";
  $("walk-heading").textContent = "Walks between districts";
  $("campus").textContent = "Return to campus";
  $("credits").textContent = "Map sources and licenses";
  $("status").textContent = "Loading available districts.";
  $("intro").textContent = "Choose where to start walking. Building footprints and road centerlines come from map data. Roof colors, facades and some heights are estimates.";
}
const campusURL = new URL("./",url);
for (const key of ["lang","gfx"]) {
  if (url.searchParams.has(key)) campusURL.searchParams.set(key,url.searchParams.get(key));
}
$("campus").href = campusURL.href;

function addLink(list, place, suffix="") {
  const item = document.createElement("li"), link = document.createElement("a");
  link.textContent = (english ? place.en : place.label) + suffix;
  link.href = cityURL(place.id,url).href;
  item.append(link); list.append(item);
}

try {
  const response = await fetch("content/daejeon/manifest.json",{cache:"no-cache"});
  if (!response.ok) throw Error(response.status);
  const manifest = await response.json();
  const places = await loadPlaces(manifest, "content/daejeon/destinations.json");
  const added = new Set();
  for (const place of places) {
    const locationKey = place.x + "," + place.z;
    if (added.has(locationKey)) continue;
    added.add(locationKey);
    addLink($("places"),place);
  }
  $("status").textContent = added.size
    ? (english ? "Available districts: " + added.size : "현재 입장 가능한 권역 " + added.size + "곳")
    : (english ? "No districts are currently available." : "현재 입장 가능한 권역이 없습니다.");
  try {
    const walks = await loadWalks(manifest,"content/daejeon/cross-area-walks.json");
    for (const walk of walks) addLink($("walks"),walk," · "+walk.route.lengthM+" m");
    $("walking-routes").hidden = walks.length === 0;
  } catch (error) {
    console.warn("Daejeon walking routes",error);
  }
} catch (error) {
  $("status").textContent = english ? "Could not load the districts. Please reload the page." : "권역을 불러오지 못했습니다. 페이지를 새로고침해 주세요.";
  console.warn("Daejeon directory",error);
}
