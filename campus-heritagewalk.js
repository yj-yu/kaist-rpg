/* campus-heritagewalk.js: 🏛️ 원도심 근대 건축 산책. 은행동, 선화동(대흥 은행 선화 동네)과 대전역 뒤(대전역 중앙시장 동네)의 오래된 건물 다섯을 찾아 도장을 찍는다.
   - 옛 충남도청사, 중앙로 옛 은행 건물, 소제동 철도 관사촌, 테미오래(옛 도지사 관사), 대흥동 성당. 공개된 안내 자료 수준의 사실만 쓴다.
   - 9~18시, 그 동네(260m)에서 열어 건물마다 "원래 무엇이었을까" 셋 가운데 고른다. 틀려도 도장은 찍히고 안내판 글을 읽는다(맞히면 XP 더).
   - 다섯 다 찍으면 원도심 산책 지도(가방)와 칭호. 친구 하나와 같이 걸으면 도장마다 +1.
   이벤트 heritageStamp {id, ok, n, mate}, heritageDone {right}
   API: KRPG.heritageWalk = {open(), stamp(id, pick, mate), spots(), state}  저장 "kaist.heritage.v1"  끄기 ?heritage=0, 시험 ?heritageany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]heritage=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.heritage.v1", ANY = /[?&]heritageany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // id, 아이콘, 이름, 동네, 질문, 고를 것 셋(0이 정답), 안내판
  const SPOTS = [
    ["dochung", "🏛️", ["옛 충남도청사", "Former South Chungcheong Provincial Office"], "daeheung-eunhaeng-seonhwa", ["중앙로 끝, 1932년에 지은 이 큰 건물은 원래 무엇이었을까?", "At the end of Jungang-ro, built in 1932. What was this big building originally?"], [["충청남도 도청", "The provincial government office"], ["기차역", "A train station"], ["대학교", "A university"]], ["안내판: 도청이 공주에서 대전으로 옮겨 오며 지은 건물. 도청이 내포로 옮긴 뒤 시민을 위한 전시 공간이 됐다.", "Sign: Built when the provincial office moved from Gongju to Daejeon. After the office moved to Naepo, it became an exhibition space for citizens."]],
    ["bank", "🏦", ["중앙로 옛 은행 건물", "Old bank building on Jungang-ro"], "daeheung-eunhaeng-seonhwa", ["돌기둥이 늘어선 이 묵직한 건물은 원래?", "This heavy building with stone columns was originally a...?"], [["은행", "Bank"], ["극장", "Theater"], ["우체국", "Post office"]], ["안내판: 일제강점기에 은행 지점으로 지어졌고, 등록문화유산으로 남아 있다.", "Sign: Built as a bank branch during the Japanese colonial period, now a registered cultural heritage site."]],
    ["sojae", "🏘️", ["소제동 철도 관사촌", "Sojae-dong railway housing"], "station-market", ["대전역 뒤 골목의 낮은 집들, 누가 살던 곳일까?", "The low houses in the alleys behind Daejeon Station. Who lived here?"], [["철도에서 일하던 사람들", "Railway workers"], ["군인들", "Soldiers"], ["시장 상인들", "Market vendors"]], ["안내판: 철도와 함께 커 온 대전의 흔적. 지금은 골목마다 작은 카페와 가게가 들어섰다.", "Sign: A trace of how Daejeon grew with the railway. Small cafes and shops now fill the alleys."]],
    ["temi", "🏡", ["테미오래", "Temi-ore"], "daeheung-eunhaeng-seonhwa", ["언덕 위 정원 딸린 옛집들, 원래 누가 쓰던 집일까?", "Old houses with gardens on the hill. Who used them originally?"], [["도지사와 관리들의 관사", "Residences for the governor and officials"], ["외국 공사관", "A foreign legation"], ["여관", "An inn"]], ["안내판: 옛 도지사 공관과 관사들을 고쳐 시민에게 연 문화 공간이다.", "Sign: The former governor's residence and official houses, renovated and opened to the public as a cultural space."]],
    ["church", "⛪", ["대흥동 성당", "Daeheung-dong Cathedral"], "daeheung-eunhaeng-seonhwa", ["높은 종탑이 하늘을 찌르는 이 건물은?", "The building with the tall bell tower piercing the sky is a...?"], [["성당", "Catholic church"], ["시청", "City hall"], ["박물관", "Museum"]], ["안내판: 원도심의 이정표 같은 성당. 종탑은 멀리서도 보여 길 찾을 때 쓰였다.", "Sign: A landmark church downtown. Its bell tower was visible from afar and helped people find their way."]]
  ];
  let S = { got: {}, right: 0, done: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 12;
    const openNow = () => ANY || (h() >= 9 && h() < 18);
    const near = hood => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === hood), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const n = () => Object.keys(S.got).length;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.heritage_map) K.bag.ITEMS.heritage_map = { ic: "🗺️", n: ["원도심 산책 지도", "Old downtown walking map"], price: 0, buff: 10, d: ["도장 다섯이 다 찍힌 지도. 보면 10분 동안 XP +10%.", "A map with all five stamps. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function stamp(id, pick, mate) {
      const s = SPOTS.find(x => x[0] === id); if (!s || S.got[id] || !openNow() || !near(s[3]) || !s[5][pick]) return null;
      const ok = pick === 0; mate = friends().includes(mate) ? mate : null;
      S.got[id] = ok ? 2 : 1; if (ok) S.right++; save();
      if (mate) K.bonds?.add?.(mate, 1, "heritage");
      K.rpg?.addXP?.(ok ? 25 : 12, L("근대 건축 산책", "Heritage walk")); K.clock?.advance?.(20);
      K.emit("heritageStamp", { id, ok, n: n(), mate });
      let fin = false;
      if (n() === SPOTS.length && !S.done) { S.done = 1; fin = true; save(); reg(); K.bag?.add?.("heritage_map", 1); K.rpg?.addXP?.(60, L("원도심 산책 완주", "Heritage walk complete")); K.emit("heritageDone", { right: S.right }); }
      return { ok, n: n(), fin };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || !n()) return null; // 하나 찍은 뒤부터 이어 가기 안내
      const left = SPOTS.filter(s => !S.got[s[0]]), s = left[0]; if (!s) return null; const q = (K.transit?.places?.() || []).find(p => p.id === s[3]);
      return { ic: "🏛️", color: "#bc6c25", t: L(`원도심 근대 건축 산책 ${n()}/5`, `Heritage walk ${n()}/5`), m: `${s[1]} ${P(s[2])}`, x: q?.x, z: q?.z, place: K.transit?.nameOf?.(s[3]) || s[3], later: true };
    });
    let dialog = null, mateSel = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "heritage"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🏛️ 원도심 근대 건축 산책", "🏛️ Old downtown heritage walk"))];
      parts.push(el("p", "sub", SPOTS.map(s => S.got[s[0]] ? s[1] : "◻️").join(" ") + L(`  도장 ${n()}/5`, `  Stamps ${n()}/5`)));
      if (last) parts.push(last);
      else if (S.done) parts.push(el("p", null, L("다섯 건물을 다 둘러봤어요. 원도심이 조금 다르게 보인다.", "You've seen all five buildings. Downtown looks a little different now.")));
      else if (!openNow()) parts.push(el("p", null, L("9~18시에 걸어요. 안내판이 잘 보일 때.", "Walk between 9:00 and 18:00, while the signs are easy to read.")));
      else {
        const here = SPOTS.filter(s => !S.got[s[0]] && near(s[3]));
        if (!here.length) parts.push(el("p", null, L("은행동, 선화동이나 대전역 뒤 동네에서 열어요.", "Open this around Eunhaeng-dong, Seonhwa-dong, or behind Daejeon Station.")));
        else {
          const fs = friends().slice(0, 6);
          if (fs.length) { const w = el("div"); w.style.cssText = "display:flex;flex-wrap:wrap;gap:4px"; for (const id of fs) { const b = btn(`${mateSel === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { mateSel = mateSel === id ? null : id; open(); }); b.dataset.mate = id; w.append(b); } parts.push(el("p", "sub", L("같이 걷는 친구(없어도 돼요)", "Walking with (optional)")), w); }
          const s = here[0];
          parts.push(el("p", "say", `${s[1]} ` + L("이 건물은?", "What is this building?")), el("p", null, P(s[4])));
          const sh = mix("her:" + s[0]) % 3;
          for (let j = 0; j < 3; j++) { const k = (j + sh) % 3; const b = btn(P(s[5][k]), () => { const r = stamp(s[0], k, mateSel); if (!r) return; const p = el("div"); p.id = r.fin ? "heritage-done" : "heritage-step"; p.append(el("p", "say", `${s[1]} ${P(s[2])}`), el("p", r.ok ? "say" : "sub", r.ok ? L("맞았다!", "Correct!") : L(`아쉽다. 정답은 ${P(s[5][0])}.`, `Close. It was: ${P(s[5][0])}.`)), el("p", "sub", P(s[6]))); if (r.fin) p.append(el("p", "say", L("🗺️ 도장 다섯을 다 찍었다. 원도심 산책 지도를 받았다.", "🗺️ All five stamps! You got the old downtown walking map."))); open(p); }); b.dataset.pick = k; b.dataset.spot = s[0]; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        }
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.heritageWalk = { open, stamp, spots: () => SPOTS.map(s => s[0]), get state() { return S; } };
  });
})();
