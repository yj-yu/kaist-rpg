/* campus-outfit.js: 👗 친구 옷 골라 주기. 열흘쯤마다 친구(우정 1+)가 "이번에 ○○ 가는데 옷 좀 같이 골라 줘"라고 한다.
   - 원도심 지하상가와 옷 가게 거리(대흥 은행 선화 동네, 260m), 11~20시, 사흘 안에. 자리(면접, 공연 보러, 등산, 결혼식 하객, 첫 동아리 모임) 하나.
   - 윗옷, 아래옷, 신발을 셋 가운데 하나씩 고른다. 자리에 맞는 것마다 1점. 친구가 값을 낸다.
   - 우정 +2 + 점수, 다음 날 친구가 그날 어땠는지 알려 준다(3점이면 칭찬받은 이야기). 3점 세 번이면 칭호.
   이벤트 outfitAsk {id, occ}, outfitHelp {id, ids, occ, score, n}
   API: KRPG.outfit = {open(), ask(id, occ), pick(picks), OCC, state}  저장 "kaist.outfit.v1"  끄기 ?outfit=0, 시험 ?outfitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]outfit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.outfit.v1", ANY = /[?&]outfitany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa", WIN = 3;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 자리: 이름, 고를 것 [윗옷 셋, 아래옷 셋, 신발 셋] (0번이 맞음), 다음 날 소식 [잘됨, 그럭저럭]
  const OCC = {
    interview: [["💼", "인턴 면접", "an internship interview"], [[["흰 셔츠", "White shirt"], ["형광 후드티", "Neon hoodie"], ["밴드 티셔츠", "Band T-shirt"]], [["짙은 면바지", "Dark chinos"], ["찢어진 청바지", "Ripped jeans"], ["체육복 바지", "Track pants"]], [["깔끔한 구두", "Clean dress shoes"], ["삼선 슬리퍼", "Slides"], ["등산화", "Hiking boots"]]],
      [["면접관이 \"첫인상이 단정하네요\" 했대. 결과 기다리는 중!", "The interviewer said \"What a neat first impression.\" Waiting on results!"], ["면접은 봤어. 옷보다 말이 더 떨렸지만.", "Did the interview. My voice was shakier than my outfit."]]],
    concert: [["🎸", "록 공연", "a rock concert"], [[["밴드 티셔츠", "Band T-shirt"], ["정장 재킷", "Suit jacket"], ["두꺼운 패딩", "Puffy parka"]], [["검정 청바지", "Black jeans"], ["정장 바지", "Dress pants"], ["정장 치마", "Pencil skirt"]], [["튼튼한 운동화", "Sturdy sneakers"], ["구두", "Dress shoes"], ["슬리퍼", "Slippers"]]],
      [["앞줄에서 뛰다가 밴드랑 눈 마주쳤대! 운동화 신길 잘했다고.", "They jumped in the front row and locked eyes with the band! Glad about the sneakers."], ["공연은 최고였는데 발이 좀 아팠대.", "Great show, but their feet hurt a bit."]]],
    hike: [["⛰️", "계족산 등산", "a hike up Gyejoksan"], [[["땀 잘 마르는 긴팔", "Quick-dry long sleeve"], ["니트 스웨터", "Knit sweater"], ["셔츠", "Dress shirt"]], [["등산 바지", "Hiking pants"], ["청치마", "Denim skirt"], ["정장 바지", "Dress pants"]], [["등산화", "Hiking boots"], ["구두", "Dress shoes"], ["샌들", "Sandals"]]],
      [["정상까지 한 번도 안 미끄러졌대. 하산길 맨발 황톳길도 걸었고.", "Made it to the summit without slipping once, and walked the barefoot red-clay trail on the way down."], ["올라가긴 했는데 다음엔 더 편하게 입을 거래.", "They made it up, but next time they'll dress comfier."]]],
    wedding: [["💐", "사촌 결혼식 하객", "a cousin's wedding"], [[["단정한 블라우스나 셔츠", "Neat blouse or shirt"], ["하얀 원피스", "White dress"], ["트레이닝 상의", "Track jacket"]], [["슬랙스나 단정한 치마", "Slacks or a neat skirt"], ["반바지", "Shorts"], ["츄리닝 바지", "Sweatpants"]], [["로퍼", "Loafers"], ["슬리퍼", "Slippers"], ["축구화", "Soccer cleats"]]],
      [["친척들이 \"우리 조카 다 컸네\" 했대. 사진도 잘 나왔대.", "Relatives said \"Look how grown up you are.\" The photos came out great too."], ["무사히 다녀왔대. 뷔페가 제일 기억난다고.", "Made it through fine. The buffet was the main memory."]]],
    club: [["🎪", "첫 동아리 모임", "their first club meeting"], [[["편한 맨투맨", "Comfy sweatshirt"], ["턱시도", "Tuxedo"], ["우비", "Raincoat"]], [["편한 청바지", "Comfy jeans"], ["드레스 바지", "Formal trousers"], ["수영복", "Swim trunks"]], [["깨끗한 운동화", "Clean sneakers"], ["구두", "Dress shoes"], ["장화", "Rain boots"]]],
      [["너무 꾸미지도 안 꾸미지도 않아서 딱이었대. 벌써 단톡방 들어감.", "Not too dressed up, not too sloppy. Already added to the group chat."], ["모임은 좋았는데 조금 어색했대.", "The meeting was nice, just a bit awkward."]]]
  };
  const SLOT = [["윗옷", "Top"], ["아래옷", "Bottom"], ["신발", "Shoes"]];
  let S = { cur: null, n: 0, perfect: 0, last: -99, news: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (h() >= 11 && h() < 20);
    function ask(id, occ) {
      if (S.cur || !friends().includes(id) || !OCC[occ]) return false;
      S.cur = { id, occ, day: d() }; S.last = d(); save();
      K.emit("outfitAsk", { id, occ });
      K.toast?.(`👗 ${emo(id)} ` + L(`${nm(id)}: "나 ${OCC[occ][0][1]} 가는데 옷 좀 같이 골라 줄래? 원도심 지하상가에서 보자!"`, `${nm(id)}: "I'm going to ${OCC[occ][0][2]}. Help me pick an outfit? Meet me at the old-town underground mall!"`), true);
      return true;
    }
    function pick(picks) {
      const c = S.cur; if (!c || !openNow() || !near() || !Array.isArray(picks) || picks.length !== 3) return null;
      const score = picks.filter(p => p === 0).length;
      S.cur = null; S.n++; if (score === 3) S.perfect++; S.news = { id: c.id, occ: c.occ, good: score >= 2, day: d() }; save();
      K.bonds?.add?.(c.id, 2 + score, "outfit");
      K.rpg?.addXP?.(20 + score * 10, L("옷 골라 주기", "Outfit help"));
      K.life?.add?.("social", 12); K.life?.add?.("fun", 8); K.clock?.advance?.(60);
      K.emit("outfitHelp", { id: c.id, ids: [c.id], occ: c.occ, score, n: S.n });
      return { score };
    }
    let acc = 0;
    K.onFrame?.(dt => {
      if ((acc += dt || 0.016) < 3) return; acc = 0;
      if (S.cur && !ANY && d() - S.cur.day > WIN) { const id = S.cur.id; S.cur = null; save(); K.toast?.(`👗 ${emo(id)} ` + L(`${nm(id)}: "바빴구나! 혼자 골라 입고 갔어."`, `${nm(id)}: "You were busy! I picked something myself."`)); }
      if (S.news && d() > S.news.day && h() >= 9) {
        const n = S.news, o = OCC[n.occ]; S.news = null; save();
        K.toast?.(`${o[0][0]} ${emo(n.id)} ` + L(`${nm(n.id)}: "${o[2][n.good ? 0 : 1][0]}"`, `${nm(n.id)}: "${o[2][n.good ? 0 : 1][1]}"`), true);
      }
      if (!S.cur && !ANY && d() - S.last >= 10 && h() >= 9 && h() < 20 && mix(d() + ":outfit") % 3 === 0) {
        const fs = friends(); if (fs.length) { const ks = Object.keys(OCC); ask(fs[mix(d() + ":ofw") % fs.length], ks[mix(d() + ":ofo") % ks.length]); } else S.last = d();
      }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), here = near() && openNow();
      return { ic: "👗", color: "#e5989b", t: L(`${nm(c.id)}의 옷 골라 주기`, `Help ${nm(c.id)} pick an outfit`), m: L(`${OCC[c.occ][0][1]}. ${pname()} 11~20시`, `For ${OCC[c.occ][0][2]}. ${pname()}, 11:00-20:00`), x: q?.x, z: q?.z, place: pname(), go: here ? () => open() : undefined };
    });
    let dialog = null, picks = [];
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "outfit"; document.body.append(dialog); }
      const parts = [el("h2", null, L("👗 친구 옷 골라 주기", "👗 Pick a friend's outfit"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => { picks = []; dialog.close(); })); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      const c = S.cur;
      if (!c) { parts.push(el("p", null, L(`도와준 옷 고르기 ${S.n}번, 딱 맞은 날 ${S.perfect}번. 친구가 부탁하면 원도심 지하상가에서.`, `Outfits helped: ${S.n}, perfect: ${S.perfect}. When a friend asks, meet at the old-town underground mall.`))); return fin(); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`${pname()} 원도심 지하상가, 11~20시에 만나요.`, `Meet at the old-town underground mall in ${pname()}, 11:00-20:00.`))); return fin(); }
      const o = OCC[c.occ], slot = picks.length;
      parts.push(el("p", "say", L(`${emo(c.id)} ${nm(c.id)}: "${o[0][1]} 가는 거야. 어때?"`, `${emo(c.id)} ${nm(c.id)}: "It's for ${o[0][2]}. What do you think?"`)));
      parts.push(el("p", "sub", `${o[0][0]} ${P(SLOT[slot])} (${slot + 1}/3)`));
      const sh = mix(c.id + c.occ + ":" + slot) % 3;
      for (let j = 0; j < 3; j++) { const k = (j + sh) % 3; const b = btn(P(o[1][slot][k]), () => {
        picks = [...picks, k]; if (picks.length < 3) return open();
        const ps = picks; picks = []; const r = pick(ps); if (!r) return open();
        const p = el("div"); p.id = "outfit-done";
        p.append(el("p", "say", r.score === 3 ? L(`${nm(c.id)}, 거울 앞에서 한 바퀴 돌더니 "완벽해" 한다.`, `${nm(c.id)} spins in front of the mirror: "Perfect."`) : r.score === 2 ? L(`${nm(c.id)}: "괜찮은데? 하나만 좀 애매하다."`, `${nm(c.id)}: "Not bad! Just one piece is iffy."`) : L(`${nm(c.id)}, 거울을 보고 한참 웃었다. "이거... 진심이야?"`, `${nm(c.id)} laughs at the mirror for a while. "Are you... serious?"`)));
        open(p);
      }); b.dataset.pick = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      fin();
    }
    K.outfit = { open, ask, pick, OCC, get state() { return S; } };
  });
})();
