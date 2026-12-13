/* campus-busfriend.js: 🚌 버스에서 친구와 마주침. 시내버스나 지하철에서 내릴 때 가끔(나흘에 한 번쯤) 같은 차에 탔던 친구와 마주친다.
   - 친한 사이 이상 친구 하나(날과 id로 섞음). 친구가 어디 가는 길인지 한마디 하고, 답 셋 가운데 고른다.
     같이 내려서 걷기(우정 +3, 기운 -5, 20분), 이어폰 한쪽 나눠 듣기(+2, 재미 +8), 손만 흔들고 헤어지기(+1).
   - 친구마다 좋아하는 답이 하나 있다(id로 정함). 맞으면 +1 더. 첫차 장면(5~7시)과 겹치지 않게 그 시간엔 쉰다.
   이벤트 busFriend {id, how, liked}
   API: KRPG.busFriend = {open(), meet(id), pick(how), cur, state}  저장 "kaist.busfriend.v1"  끄기 ?busfriend=0, 시험 ?busfriendany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]busfriend=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.busfriend.v1", ANY = /[?&]busfriendany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const WHERE = [
    ["\"어? 너도 이 버스였어? 나 장 보러 가는 길.\"", "\"Oh? You were on this bus too? I'm going grocery shopping.\""],
    ["\"헐, 뒷자리에 있었는데 몰랐네. 나 서점 가.\"", "\"No way, I was in the back the whole time. Heading to the bookstore.\""],
    ["\"여기서 보네! 나 그냥 바람 쐬러 나왔어.\"", "\"Fancy meeting you here! Just out for some air.\""],
    ["\"너 졸고 있길래 안 깨웠어. 나 약속 있어서.\"", "\"You were dozing so I didn't wake you. I've got plans.\""]
  ];
  const HOW = {
    walk: [["🚶 같이 조금 걷기", "🚶 Walk together a bit"], ["정류장에서 골목 끝까지 같이 걸었다. 별 얘기 아닌데 계속 웃었다.", "You walked to the end of the street. Nothing special, but you kept laughing."], 3],
    music: [["🎧 이어폰 한쪽 나눠 듣기", "🎧 Share an earbud"], ["친구 플레이리스트가 의외로 취향이다. 한 곡 저장했다.", "Your friend's playlist is surprisingly your taste. You saved a song."], 2],
    wave: [["👋 손 흔들고 헤어지기", "👋 Wave and part ways"], ["\"다음에 밥 먹자!\" 친구가 길 건너에서 한 번 더 손을 흔든다.", "\"Let's grab food sometime!\" They wave once more from across the street."], 1]
  };
  let S = { last: -99, n: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const fav = id => Object.keys(HOW)[mix("busfav:" + id) % 3];
    function meet(id) {
      if (S.cur || !id) return null;
      S.cur = { id, line: mix(d() + ":bfl:" + id) % WHERE.length }; S.last = d(); save();
      let tries = 0;
      const show = () => { if (!S.cur) return; if (document.querySelector("dialog[open]") && tries++ < 8) return setTimeout(show, 1500); if (document.querySelector("dialog[open]")) { S.cur = null; save(); return; } open(); };
      setTimeout(show, 300);
      return S.cur;
    }
    K.on("busRide", e => {
      if (!e || e.mode === "bike" || e.mode === "taxi" || S.cur) return;
      if (!ANY && (d() - S.last < 4 || (h() >= 5 && h() < 7) || mix(d() + ":bfroll:" + (e.to || "")) % 3 !== 0)) return;
      const fs = friends(); if (!fs.length) return;
      meet(fs[mix(d() + ":bfwho") % fs.length]);
    });
    function pick(how) {
      const c = S.cur; if (!c || !HOW[how]) return null;
      const liked = fav(c.id) === how, n = HOW[how][2] + (liked ? 1 : 0);
      S.cur = null; S.n++; save();
      K.bonds?.add?.(c.id, n, "busfriend");
      if (how === "walk") { K.life?.add?.("energy", -5); K.clock?.advance?.(20); }
      if (how === "music") K.life?.add?.("fun", 8);
      K.emit("busFriend", { id: c.id, how, liked });
      return { id: c.id, liked, n };
    }
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "busfriend"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🚌 같은 차에 탔던 친구", "🚌 A friend on the same ride"))], c = S.cur;
      if (last) parts.push(last);
      else if (!c) parts.push(el("p", null, L(`버스나 지하철에서 친구와 마주친 날 ${S.n}번`, `Run-ins with friends on the bus or metro: ${S.n}`)));
      else {
        parts.push(el("p", "say", `${emo(c.id)} ${nm(c.id)}: ${P(WHERE[c.line])}`));
        const keys = Object.keys(HOW), sh = mix(d() + ":bfo") % 3;
        for (let j = 0; j < 3; j++) { const k = keys[(j + sh) % 3]; const b = btn(P(HOW[k][0]), () => { const r = pick(k); if (!r) return; const p = el("div"); p.id = "busfriend-done"; p.append(el("p", "say", P(HOW[k][1]))); if (r.liked) p.append(el("p", "sub", L(`${nm(r.id)}, 오늘따라 유난히 신나 보인다.`, `${nm(r.id)} seems especially happy today.`))); open(p); }); b.dataset.how = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => { dialog.close(); if (S.cur) { S.cur = null; save(); } })); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.busFriend = { open, meet, pick, fav, get cur() { return S.cur; }, get state() { return S; } };
  });
})();
