/* campus-film.js: 🎞️ 서른 해 묵은 필름. 레벨 2부터 도룡 동네(doryong-sinseong, 260m)에 9~18시에 가면 벤치의 할머니가 말을 건다.
   돌아가신 할아버지(옛 연구단지 기술자)가 남긴 현상 안 한 필름 한 통. 이야기 네 걸음:
   1) 유성 동네 사진관에서 현상(8천 원)  2) 사진 석 장의 단서로 찍은 곳 맞히기(틀려도 다시)
   3) 맞힌 곳에 가서 같은 자리에서 다시 찍기(캠퍼스 오리연못 40m, 대전역 동네, 둔산 동네 260m)  4) 도룡 동네로 돌아가 '그때와 지금' 앨범 드리기(친구와 가면 우정 +5)
   끝나면 XP 150, 가방에 옛 사진 한 장, 앨범. 그 뒤로 도룡 동네에서 할머니가 가끔 손 흔든다.
   이벤트 filmStep {step, i}, filmDone {mate}
   API: KRPG.film = {open(), start(), develop(), guess(i, ans), snap(i), finish(mate), PHOTOS, state}  저장 "kaist.film.v1"  끄기 ?film=0, 시험 ?filmany=1(자리, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]film=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.film.v1", ANY = /[?&]filmany=1\b/.test(location.search), HOME = "doryong-sinseong", LAB = "yuseong-center", FEE = 8000;
  // step: 0 아직, 1 현상 전, 2 사진 맞히기와 다시 찍기, 3 앨범 드리기, 4 끝
  let S = { step: 0, got: [0, 0, 0], snap: [0, 0, 0], tries: 0, done: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 사진: [아이콘, 그때 장면, 답(동네 id 또는 "pond"), 다시 찍은 장면]
  const PHOTOS = [
    ["🦆", ["물가에 오리 여섯 마리. 뒤로 지금보다 훨씬 낮은 건물 몇 채. 뒷면에 '본원 이사 온 해 봄'.", "Six ducks by the water, a few low buildings behind. On the back: 'Spring, the year the main campus moved.'"], "pond", ["오리는 여전히 여섯 마리쯤. 뒤의 건물은 세 배로 높아졌다.", "Still about six ducks. The buildings behind are three times taller."]],
    ["🚉", ["커다란 역 광장, 기차 시간표 앞에서 웃는 젊은 사람. 뒷면에 '서울 출장 가는 날'.", "A wide station plaza, a young person grinning at the train board. On the back: 'Off to Seoul for work.'"], "station-market", ["광장은 그대로인데 시간표는 전광판이 됐다. 지나가던 역무원이 사진을 신기하게 본다.", "Same plaza, but the board is an LED screen now. A station worker peers at the old photo, fascinated."]],
    ["🏢", ["허허벌판에 크레인 두 대와 공사 가림막. 뒷면에 '새 시청 짓는다더라'.", "Open fields, two cranes and construction hoarding. On the back: 'They say the new city hall goes here.'"], "dunsan-tanbang", ["벌판 자리에 빌딩 숲이 섰다. 같은 각도를 찾느라 한참 걸었다.", "A forest of towers now. You walk a long way to find the same angle."]]
  ];
  const OPTS = ["pond", "station-market", "dunsan-tanbang", "noeun", "yongjeon-gayang"];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 12, lv = () => K.rpg?.level?.() ?? 1;
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const pname = id => id === "pond" ? L("캠퍼스 오리연못", "the campus duck pond") : (K.transit?.nameOf?.(id) || id);
    const spot = id => id === "pond" ? { x: 140, z: 218, r: 40 } : (q => q ? { x: q.x, z: q.z, r: 260 } : null)(place(id));
    const near = id => { if (ANY) return true; const q = spot(id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < q.r); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.oldphoto) K.bag.ITEMS.oldphoto = { ic: "🖼️", n: ["그때와 지금 사진", "Then-and-now photo"], price: 0, buff: 20, d: ["보고 있으면 힘이 난다. 20분 동안 XP +10%", "Looking at it lifts you up. +10% XP for 20 min"] }; };
    setTimeout(reg, 0);
    const step = (s, i) => { K.emit("filmStep", { step: s, i }); };
    function start() { if (S.step > 0) return false; S.step = 1; save(); step(0); return true; }
    function develop() {
      if (S.step !== 1 || !near(LAB)) return null;
      if (!ANY && K.wallet && !K.wallet.spend?.(FEE, L("필름 현상", "Film developing"))) return { poor: true };
      S.step = 2; save(); step(1); K.rpg?.addXP?.(20, L("필름 현상", "Film developed"));
      return { ok: true };
    }
    function guess(i, ans) {
      if (S.step !== 2 || !PHOTOS[i] || S.got[i]) return null;
      S.tries++; const ok = PHOTOS[i][2] === ans; if (ok) { S.got[i] = 1; step(2, i); } save();
      return { ok };
    }
    function snap(i) {
      if (S.step !== 2 || !S.got[i] || S.snap[i] || !near(PHOTOS[i][2])) return null;
      S.snap[i] = 1; if (S.snap.every(Boolean)) S.step = 3; save();
      K.rpg?.addXP?.(25, L("같은 자리 사진", "Same-spot photo")); step(3, i); return { ok: true, all: S.step === 3 };
    }
    function finish(mate) {
      if (S.step !== 3 || !near(HOME)) return null;
      if (mate && !friends().includes(mate)) mate = null;
      S.step = 4; S.done = 1; save(); reg();
      K.rpg?.addXP?.(150, L("서른 해 묵은 필름", "The thirty-year-old film"));
      K.bag?.add?.("oldphoto", 1);
      if (mate) K.bonds?.add?.(mate, 5, "film");
      K.life?.add?.("fun", 20);
      K.emit("filmDone", { mate });
      return { ok: true, mate };
    }
    // 시작과 다시 찍기 알림
    let acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 3000) return; acc = now;
      if (S.step === 0 && lv() >= 2 && h() >= 9 && h() < 18 && !ANY && near(HOME)) { K.toast?.(L("🎞️ 벤치의 할머니가 손짓한다. \"학생, 혹시 카이스트 다녀요?\" 목표판에서 이야기를 들어 봐요.", "🎞️ A grandma on a bench waves you over. \"Are you a KAIST student?\" Check the goals panel."), true); S.step = -1; save(); }
      if (S.step === 2) PHOTOS.forEach((p, i) => { if (S.got[i] && !S.snap[i] && near(p[2])) { const r = snap(i); if (r) { K.toast?.(`📸 ${p[0]} ` + L(`같은 자리에서 찍었다! ${P(p[3])}`, `Retaken from the same spot! ${P(p[3])}`), true); if (r.all) K.toast?.(L("🎞️ 석 장 다 찍었다. 도룡 동네 할머니께 가져가자.", "🎞️ All three retaken. Take them back to Grandma in Doryong."), true); } } });
    });
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "film"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🎞️ 서른 해 묵은 필름", "🎞️ The Thirty-Year-Old Film"));
    function open() {
      const parts = [title()];
      if (S.step <= 0) {
        parts.push(el("p", null, L("\"우리 할아버지가 연구단지에서 기계 만지던 사람이었어. 이 필름은 끝내 못 맡기고 갔지. 학생이 좀 맡겨 줄 수 있을까? 뭐가 찍혔는지 궁금해서.\" 할머니가 낡은 필름 통을 내민다.", "\"My late partner fixed machines at the research complex, and never got this roll developed. Could you take it in for me? I'd love to see what's on it.\" Grandma holds out a worn film canister.")));
        const b = btn(L("🎞️ 맡아 볼게요", "🎞️ I'll take care of it"), () => { start(); open(); }); b.id = "film-start"; parts.push(b);
      } else if (S.step === 1) {
        parts.push(el("p", null, L(`${pname(LAB)} 동네에 아직 필름을 현상하는 사진관이 있다. 현상비 ${FEE.toLocaleString()}원.`, `There's still a photo shop in ${pname(LAB)} that develops film. ₩${FEE.toLocaleString()}.`)));
        if (near(LAB)) { const b = btn(L("📷 현상 맡기기", "📷 Get it developed"), () => { const r = develop(); if (r?.poor) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); open(); }); b.id = "film-dev"; parts.push(b); }
      } else if (S.step === 2) {
        parts.push(el("p", null, L("사진관 사장님: \"요즘 이런 거 맡기는 사람 드물어요. 잘 나왔네.\" 석 장이 선명하다. 어디서 찍었는지 맞혀 보고, 같은 자리에 가서 다시 찍어 보자.", "Shop owner: \"Rarely see film these days. Came out nicely.\" Three sharp shots. Figure out where each was taken, then retake them from the same spot.")));
        PHOTOS.forEach((p, i) => {
          const box = el("div", "fact"); box.append(el("p", null, `${p[0]} ${P(p[1])}`));
          if (S.snap[i]) box.append(el("p", "sub", L(`✅ ${pname(p[2])}에서 다시 찍었다`, `✅ Retaken at ${pname(p[2])}`)));
          else if (S.got[i]) box.append(el("p", "sub", L(`📍 ${pname(p[2])}에 가면 찍을 수 있어요`, `📍 Go to ${pname(p[2])} to retake it`)));
          else { const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:4px"; for (const o of [...OPTS.slice(i * 2 + 1), ...OPTS.slice(0, i * 2 + 1)]) { const b = btn(pname(o), () => { const r = guess(i, o); if (!r) return; if (!r.ok) K.toast?.(L("음, 거기는 아닌 것 같다.", "Hmm, doesn't look like it.")); open(); }); b.dataset.guess = `${i}:${o}`; row.append(b); } box.append(row); }
          parts.push(box);
        });
      } else if (S.step === 3) {
        parts.push(el("p", null, L("그때 사진 석 장과 지금 사진 석 장. 나란히 놓으니 서른 해가 한눈에 보인다. 도룡 동네 할머니께 가져가자.", "Three photos then, three now. Side by side, thirty years at a glance. Take them to Grandma in Doryong.")));
        if (near(HOME)) {
          let mate = null; const fs = friends();
          if (fs.length) { const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px"; for (const id of fs.slice(0, 8)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; box.querySelectorAll("button").forEach(x => x.style.outline = x.dataset.mate === mate ? "2px solid #f2cc8f" : ""); }); b.dataset.mate = id; box.append(b); } parts.push(el("p", "sub", L("같이 간 친구(안 골라도 돼요)", "Friend with you (optional)")), box); }
          const b = btn(L("🖼️ 앨범 드리기", "🖼️ Give Grandma the album"), () => { const r = finish(mate); if (r) endView(r); }); b.id = "film-give"; parts.push(b);
        }
      } else {
        parts.push(el("p", null, L("할머니는 요즘 그 앨범을 들고 경로당에 자랑하러 다니신다고 한다.", "These days Grandma shows the album off at the seniors' center.")));
      }
      frame(parts);
    }
    function endView(r) {
      const parts = [title()], h3 = el("h3", null, L("🖼️ 그때와 지금", "🖼️ Then and Now")); h3.id = "film-done"; parts.push(h3);
      parts.push(el("p", null, L("할머니가 한 장 한 장 오래 들여다본다. \"이 사람, 출장 가는 날엔 꼭 저렇게 웃었어. 고마워요, 학생. 덕분에 할아버지랑 대전 한 바퀴 돌았네.\" 할머니가 같은 사진 한 장을 손에 쥐여 준다.", "Grandma studies each photo for a long time. \"Always grinned like that on travel days, that one. Thank you. Thanks to you, I got one more trip around Daejeon together.\" Grandma presses a copy into your hand.")));
      if (r.mate) parts.push(el("p", null, L(`${nm(r.mate)}도 눈가가 빨개졌다. 돌아오는 버스에서 둘 다 한참 말이 없었다. 우정 +5`, `${nm(r.mate)}'s eyes are red too. Neither of you talks much on the bus back. +5 friendship`)));
      parts.push(el("p", "sub", L("XP +150, 가방에 🖼️ 그때와 지금 사진", "+150 XP, 🖼️ Then-and-now photo in your bag")));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const G = { ic: "🎞️", color: "#9a7a5a", go: () => open() };
      if (S.step === -1) return { ...G, t: L("벤치의 할머니", "The grandma on the bench"), m: L("필름 이야기 듣기", "Hear about the film") };
      if (S.step === 1) { const q = place(LAB); return { ...G, t: L("필름 현상 맡기기", "Get the film developed"), m: pname(LAB), ...(q && !near(LAB) ? { x: q.x, z: q.z, place: pname(LAB) } : {}) }; }
      if (S.step === 2) { const i = PHOTOS.findIndex((p, k) => !S.got[k]); if (i >= 0) return { ...G, t: L("사진 찍은 곳 맞히기", "Where was it taken?"), m: `${PHOTOS[i][0]} ${L(`${S.got.filter(Boolean).length}/3 찾음`, `${S.got.filter(Boolean).length}/3 found`)}` };
        const j = PHOTOS.findIndex((p, k) => !S.snap[k]); if (j < 0) return null; const q = spot(PHOTOS[j][2]); return { ...G, t: L("같은 자리에서 다시 찍기", "Retake from the same spot"), m: `${PHOTOS[j][0]} ${pname(PHOTOS[j][2])}`, ...(q ? { x: q.x, z: q.z, place: pname(PHOTOS[j][2]) } : {}) }; }
      if (S.step === 3) { const q = place(HOME); return { ...G, t: L("할머니께 앨범 드리기", "Bring Grandma the album"), m: pname(HOME), ...(q && !near(HOME) ? { x: q.x, z: q.z, place: pname(HOME) } : {}) }; }
      return null;
    });
    K.film = { open, start, develop, guess, snap, finish, PHOTOS, get state() { return S; } };
  });
})();
