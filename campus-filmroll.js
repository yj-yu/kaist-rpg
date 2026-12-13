/* campus-filmroll.js: 🎞️ 필름 한 롤. '필름 카메라 선배'(photog)의 서른여섯 장 롤에 내가 찍혀 간다.
   - 선배와 우정이 오를 때마다 4장, 같이 '필름 산책'(시내 동네 정류장 260m, 10~17시, 하루 한 번)을 하면 6장과 우정 +1.
   - 서른여섯 장이 차면 선배가 원도심 사진관(대흥, 은행, 11~19시)에서 같이 인화하자고 한다. 나온 사진 셋 가운데 하나를 골라 가방에(직접 얻은 물건, 선물 가능), 우정 +5.
   - 친구 스토리의 "이번 롤에 네가 열한 장이야. 인화하면 다 줄게."를 잇는다. 다 끝나면 다음 롤이 시작된다. why "filmroll".
   이벤트 filmRoll {step: walk|full|print, roll, frames, hood}
   API: KRPG.filmRoll = {open(), walk(), develop(i), frames(), state}  저장 "kaist.filmroll.v1"  끄기 ?filmroll=0, 시험 ?filmany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]filmroll=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.filmroll.v1", ANY = /[?&]filmany=1\b/.test(location.search), WHO = "photog", LAB = "daeheung-eunhaeng-seonhwa", FULL = 36;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 인화된 사진: 동네 이름이 들어간다
  const PRINTS = [
    ["{h} 정류장에서 버스 기다리며 하품하는 나", "Me yawning while waiting for the bus in {h}"],
    ["{h} 골목, 햇빛이 반쯤 걸린 내 옆모습", "My profile half in sunlight, an alley in {h}"],
    ["{h}에서 뭔가 먹다가 놀란 표정", "My startled face mid-bite in {h}"],
    ["{h} 길 건너에서 손 흔드는 나, 조금 흔들림", "Me waving from across the street in {h}, a little blurry"],
    ["{h} 하늘, 구석에 내 그림자", "The sky over {h}, my shadow in the corner"],
    ["{h}에서 웃다가 눈 감은 사진", "Laughing with my eyes shut in {h}"]
  ];
  let S = { roll: 1, frames: 0, walked: -1, spots: [], full: false, prints: 0, got: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("필름 카메라 선배", "the film camera senior"), emo = () => K.specials?.info?.(WHO)?.emoji || "📷";
    const pname = id => K.transit?.nameOf?.(id) || id;
    const places = () => (K.transit?.places?.() || []).filter(p => p.id !== "kaist");
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 1 && !K.abroad?.away?.(WHO);
    const hoodHere = () => { if (ANY) return "doan-gwanjeo"; const p = K.player?.pos; if (!p) return null; const q = places().find(x => Math.hypot(x.x - p.x, x.z - p.z) < 260); return q?.id || null; };
    const atLab = () => ANY || hoodHere() === LAB;
    const reg = () => { const I = K.bag?.ITEMS; if (!I) return; for (const [id, ko, en] of S.got) if (!I[id]) I[id] = { ic: "🎞️", n: [`필름 사진: ${ko}`, `Film print: ${en}`], price: 0, buff: 5, d: [`${jo(nm(), "이", "가")} 찍어 준 필름 사진. 보면 5분 동안 XP +10%.`, `A film print from ${nm()}. +10% XP for 5 min.`] }; };
    setTimeout(reg, 0);
    const prints = () => { const sp = S.spots.length ? S.spots : [LAB]; return [0, 1, 2].map(i => { const t = PRINTS[mix(S.roll + ":" + i) % PRINTS.length], hd = pname(sp[(mix(S.roll + ":h" + i)) % sp.length]); return [t[0].replace("{h}", hd), t[1].replace("{h}", hd)]; }); };
    function addFrames(n, hood) {
      if (!ready() || S.full) return;
      S.frames = Math.min(FULL, S.frames + n); if (hood && !S.spots.includes(hood)) S.spots.push(hood);
      if (S.frames >= FULL) { S.full = true; save(); K.emit("filmRoll", { step: "full", roll: S.roll, frames: S.frames }); K.toast?.(`${emo()} ${nm()}: ${L("\"이번 롤 다 찍었다! 원도심 사진관 가서 같이 인화하자. 반은 너야.\"", "\"Finished this roll! Let's get it developed at the downtown photo lab. Half of it is you.\"")}`); return; }
      save();
    }
    K.on("bondPts", e => { if (e?.id === WHO && e.why !== "filmroll" && !/^(text|feed|diary)$/.test(e.why || "") && (e.n || 0) > 0) addFrames(4); });
    function walk() {
      const hd = hoodHere();
      if (!ready() || S.full || S.walked === d() || !hd || !(ANY || (h() >= 10 && h() < 17))) return null;
      S.walked = d(); save();
      addFrames(6, hd);
      K.bonds?.add?.(WHO, 1, "filmroll");
      K.emit("filmRoll", { step: "walk", roll: S.roll, frames: S.frames, hood: hd });
      return { hood: hd, frames: S.frames };
    }
    function develop(i) {
      if (!S.full || !atLab() || !(ANY || (h() >= 11 && h() < 19)) || ![0, 1, 2].includes(i)) return null;
      const pick = prints()[i];
      const id = `walkphoto_film${S.roll}`;
      S.got.push([id, pick[0], pick[1]]); save(); reg();
      K.bag?.add?.(id, 1);
      K.bonds?.add?.(WHO, 5, "filmroll");
      K.rpg?.addXP?.(40, L("필름 인화", "Film developing"));
      S.prints++; const roll = S.roll; S.roll++; S.frames = 0; S.full = false; S.spots = []; save();
      K.emit("filmRoll", { step: "print", roll, frames: FULL });
      return { pick, id };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!ready()) return null;
      if (S.full) { const q = places().find(p => p.id === LAB); return { ic: "🎞️", color: "#a98467", t: L("선배 필름 인화하기", "Develop the senior's film"), m: L(`${pname(LAB)} 사진관, 11~19시`, `Photo lab in ${pname(LAB)}, 11:00-19:00`), x: q?.x, z: q?.z, place: pname(LAB), go: atLab() ? () => open() : undefined }; }
      const hd = hoodHere();
      if (hd && S.walked !== d() && (ANY || (h() >= 10 && h() < 17))) return { ic: "🎞️", color: "#a98467", t: L(`필름 산책 ${S.frames}/${FULL}`, `Film walk ${S.frames}/${FULL}`), m: L(`${pname(hd)}에서 선배와 한 바퀴`, `A loop around ${pname(hd)} with your senior`), go: () => open(), later: true };
      return null;
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "filmroll"; document.body.append(dialog); }
      const parts = [el("h2", null, L(`🎞️ 필름 롤 ${S.roll}`, `🎞️ Film roll ${S.roll}`))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (!ready()) { parts.push(el("p", null, L("필름 카메라 선배와 알게 되면 롤에 찍히기 시작해요.", "Get to know the film camera senior and you'll start showing up on their rolls."))); return fin(); }
      const bar = el("p", "sub", `${"▮".repeat(Math.round(S.frames / 3))}${"▯".repeat(12 - Math.round(S.frames / 3))} ${S.frames}/${FULL}`); bar.id = "filmroll-bar"; parts.push(bar);
      if (S.full) {
        if (!atLab() || !(ANY || (h() >= 11 && h() < 19))) { parts.push(el("p", null, L(`롤이 다 찼어요. ${pname(LAB)} 사진관에 11~19시에 가서 같이 인화해요.`, `The roll is full. Develop it together at the photo lab in ${pname(LAB)}, 11:00-19:00.`))); return fin(); }
        parts.push(el("p", null, L("현상액 냄새가 나는 작은 사진관. 사장님이 봉투를 건넨다. 그중 셋을 골라 펼쳤다. 하나를 가질래?", "A tiny lab smelling of developer. The owner hands over an envelope. You spread out three. Keep one?")));
        prints().forEach((p, i) => { const b = btn(`🖼️ ${L(p[0], p[1])}`, () => {
          const r = develop(i); if (!r) return open();
          const x = el("div"); x.id = "filmroll-done";
          x.append(el("p", "say", `${emo()} ${nm()}: ${L("\"그거 고를 줄 알았어. 나머지도 다 뽑아 줄게. 다음 롤도 반은 너다.\"", "\"Knew you'd pick that one. I'll print the rest too. Half the next roll is yours as well.\"")}`), el("p", "sub", L("가방에 들어갔어요. 친구에게 건넬 수도 있어요.", "It's in your bag. You can give it to a friend.")));
          open(x);
        }); b.dataset.print = i; parts.push(b); });
        return fin();
      }
      parts.push(el("p", null, L("선배와 함께하는 일마다 몇 장씩 찍혀요. 시내 동네에서 같이 걸으면 더 많이.", "Each thing you do with your senior adds a few frames. Walking a city neighborhood together adds more.")));
      const hd = hoodHere();
      if (hd && S.walked !== d() && (ANY || (h() >= 10 && h() < 17))) { const b = btn(L(`📷 ${pname(hd)} 필름 산책하기`, `📷 Film walk in ${pname(hd)}`), () => { const r = walk(); if (!r) return open(); open(el("p", "say", L(`셔터 소리가 골목에 몇 번 울렸다. ${r.frames}/${FULL}`, `The shutter clicked a few times down the alley. ${r.frames}/${FULL}`))); }); b.id = "filmroll-walk"; parts.push(b); }
      else parts.push(el("p", "sub", L("필름 산책은 시내 동네 정류장 근처, 10~17시에 하루 한 번.", "Film walks: near a city neighborhood stop, 10:00-17:00, once a day.")));
      fin();
    }
    K.filmRoll = { open, walk, develop, frames: () => S.frames, get state() { return S; } };
  });
})();
