/* campus-busphoto.js: 📷 창밖 사진첩. 시내버스나 지하철로 동네에 내릴 때 창밖 풍경이 사진첩에 한 장 남는다(동네마다 낮, 밤 두 장, 모두 스물네 장).
   - 낮은 6~18시, 밤은 18~6시. 택시, 타슈로 온 건 남지 않는다. 새 사진은 XP 15.
   - 휴대폰 📷 앱에서 모은 사진과 아직 못 찍은 칸(동네, 낮이나 밤)을 본다. 사진을 친구에게 보내면 우정 +1(하루 한 번).
   why "busphoto". 이벤트 busPhoto {hood, band, n}, busPhotoShare {id, key}
   API: KRPG.busPhoto = {open(), snap(hood, band), share(id, key), band(), SHOTS, state}  저장 "kaist.busphoto.v1"  끄기 ?busphoto=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]busphoto=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.busphoto.v1";
  // 동네마다 [낮, 밤]
  const SHOTS = {
    "yuseong-center": [["족욕장 앞 김이 버스 유리에 뿌옇게 서렸다.", "Steam from the foot bath fogs up the bus window."], ["온천 호텔 간판 불빛이 젖은 길에 번진다.", "Spa hotel signs glow and smear on the wet road."]],
    "noeun": [["시장 트럭 짐칸에 사과 상자가 높이 쌓였다.", "Apple crates stacked high on market trucks."], ["경기장 조명탑이 아직 하얗게 켜져 있다.", "The stadium floodlights are still burning white."]],
    "doryong-sinseong": [["과학관 둥근 지붕 위로 구름이 지나간다.", "Clouds drift over the science museum dome."], ["엑스포 다리 불빛이 물 위에 줄무늬를 그린다.", "The Expo bridge lights paint stripes on the water."]],
    "gwanpyeong-jeonmin": [["연구소 유리 건물에 하늘이 통째로 비친다.", "A whole sky reflected in a research lab's glass wall."], ["아파트 창마다 다른 색 불빛이 켜졌다.", "Every apartment window glows a different color."]],
    "dunsan-tanbang": [["시청 앞 넓은 길에 은행잎 같은 햇빛이 떨어진다.", "Sunlight falls like ginkgo leaves on the wide road by city hall."], ["사무실 빌딩 불이 한 층씩 꺼져 간다.", "Office floors go dark one by one."]],
    "wolpyeong-galma": [["갑천 둑길로 자전거 셋이 나란히 간다.", "Three bikes ride side by side on the Gapcheon embankment."], ["산책로 가로등이 강을 따라 점선을 이어 간다.", "Path lamps dot a line along the river."]],
    "doan-gwanjeo": [["호수공원 물 위로 오리 떼가 V자를 그린다.", "Ducks draw a V across the lake park."], ["호숫가 분수 불빛이 색을 바꾼다.", "The lakeside fountain lights change colors."]],
    "daeheung-eunhaeng-seonhwa": [["오래된 빵집 앞 줄이 모퉁이를 돌아 이어진다.", "The line at the old bakery wraps around the corner."], ["원도심 빛 거리 천장이 별처럼 반짝인다.", "The downtown light canopy twinkles like stars."]],
    "station-market": [["기차역 시계탑 아래로 캐리어들이 굴러간다.", "Suitcases roll under the station clock tower."], ["시장 골목 포장마차 비닐이 주황빛으로 부푼다.", "Market stall tarps glow orange and billow."]],
    "yongjeon-gayang": [["고속버스들이 줄지어 터미널로 들어간다.", "Express buses file into the terminal."], ["터미널 전광판에 마지막 차 시각이 깜빡인다.", "The terminal board blinks the last departure."]],
    "daedeok-songchon": [["물가 캠핑장 쪽으로 텐트 지붕이 점점이 보인다.", "Tent tops dot the way to the waterside campground."], ["종점 정류장 불빛 하나만 남았다.", "Only one light left at the last stop."]],
    "junggu-south": [["보문산 능선이 버스 창틀에 딱 맞게 걸린다.", "Bomunsan's ridge fits right in the window frame."], ["골목 반찬 가게 셔터가 반쯤 내려왔다.", "The side-dish shop shutter is halfway down."]]
  };
  const BAND = [["☀️", ["낮", "Day"]], ["🌙", ["밤", "Night"]]];
  let S = { got: {}, n: 0, shared: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const band = () => (h() >= 6 && h() < 18 ? 0 : 1);
    const key = (hood, b) => `${hood}:${b}`;
    function snap(hood, b) {
      if (!SHOTS[hood] || (b !== 0 && b !== 1) || S.got[key(hood, b)] != null) return null;
      S.got[key(hood, b)] = d(); S.n = Object.keys(S.got).length; save();
      K.rpg?.addXP?.(15, L("창밖 사진", "Window photo"));
      K.emit("busPhoto", { hood, band: b, n: S.n });
      return { hood, band: b, n: S.n };
    }
    function share(id, k) {
      if (S.got[k] == null || !friends().includes(id) || S.shared[id] === d()) return null;
      S.shared[id] = d(); save();
      K.bonds?.add?.(id, 1, "busphoto");
      K.emit("busPhotoShare", { id, key: k });
      return true;
    }
    K.on("busRide", e => {
      if (!e?.to || !(e.mode === "bus" || e.mode === "subway")) return;
      const r = snap(e.to, band()); if (!r) return;
      K.toast?.(`📷 ${L("창밖 사진첩", "Window album")} ${r.n}/24: ${pname(r.hood)} ${BAND[r.band][0]} ${P(SHOTS[r.hood][r.band])}`);
    });
    let dialog = null, pick = null;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "busphoto"; document.body.append(dialog); }
      const parts = [el("h2", null, L(`📷 창밖 사진첩 ${S.n}/24`, `📷 Window album ${S.n}/24`))];
      parts.push(el("p", "sub", L("시내버스나 지하철로 동네에 내리면 창밖 풍경이 남아요. 낮(6~18시)과 밤 두 장씩.", "Ride a city bus or the metro into a neighborhood and the window view is kept. One by day (6:00-18:00), one by night.")));
      const fs = friends();
      for (const hood of Object.keys(SHOTS)) {
        const row = el("div"); row.style.cssText = "margin:6px 0;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,.05)";
        if (S.got[key(hood, 0)] == null && S.got[key(hood, 1)] == null) {
          const t = el("div", "sub", `${pname(hood)}  ☀️ 🌙 ${L("아직 없음", "none yet")}`); t.style.opacity = ".55"; row.append(t); parts.push(row); continue;
        }
        row.append(el("div", "sub", pname(hood)));
        for (const b of [0, 1]) {
          const k = key(hood, b), has = S.got[k] != null;
          const line = el("div", null, `${BAND[b][0]} ${has ? P(SHOTS[hood][b]) : L(`${P(BAND[b][1])} 사진 아직 없음`, `No ${P(BAND[b][1]).toLowerCase()} photo yet`)}`);
          line.style.cssText = "font-size:13px;margin:2px 0;" + (has ? "" : "opacity:.5");
          if (has && fs.length) {
            const s = btn("📤", () => { pick = pick === k ? null : k; open(); }); s.dataset.share = k; s.title = L("친구에게 보내기", "Send to a friend"); s.style.cssText += ";margin-left:6px;padding:0 6px";
            line.append(s);
            if (pick === k) {
              const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin:4px 0";
              for (const id of fs.slice(0, 8)) { const f = btn(`${emo(id)} ${nm(id)}${S.shared[id] === d() ? " ✔" : ""}`, () => { const r = share(id, k); pick = null; if (r) K.toast?.(`📤 ${nm(id)}: ${L("\"와, 이 동네 이렇게 예뻤어? 다음에 같이 가자.\"", "\"Whoa, this place looks that pretty? Let's go together sometime.\"")}`); open(); }); f.dataset.to = id; box.append(f); }
              line.append(box);
            }
          }
          row.append(line);
        }
        parts.push(row);
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => { pick = null; dialog.close(); })); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.busPhoto = { open, snap, share, band, SHOTS, get state() { return S; } };
  });
})();
