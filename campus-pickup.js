/* campus-pickup.js: 🚕 막차 놓친 친구 데리러 가기. 열하루쯤마다 밤 23시~00시 30분에 친한 친구(우정 2단계)가 시내 동네에서 "막차 놓쳤어…" 문자.
   - 답: 🚕 데리러 갈게(90분 안에 그 동네 260m 안에 가면 만남), 📍 찜질방 위치 보내 주기(우정 +1), 😴 못 본 척(우정 -1).
   - 만나면 같이 택시로 캠퍼스(E14 앞)까지. 택시 요금(campus-taxi.js)은 내가 내고 친구가 반을 보내 준다. 친구 우정 +7, 늦게 가면 +4.
   - 시간 안에 못 가면 친구가 찜질방에 갔다는 문자(우정 변화 없음).
   이벤트 pickup {id, place, how: fetch|sauna|ignore, late}
   API: KRPG.pickup = {ask(id?, place?), reply(how), meet(), state, cur}  저장 "kaist.pickup.v1"  끄기 ?pickup=0, 시험 ?pickupany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pickup=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.pickup.v1", ANY = /[?&]pickupany=1\b/.test(location.search), EVERY = 11, WINDOW = 90;
  const HOODS = ["yuseong-center", "dunsan-tanbang", "daeheung-eunhaeng-seonhwa", "station-market", "wolpyeong-galma", "doan-gwanjeo", "noeun"];
  let S = { next: 6, cur: null, n: 0, fetched: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 23;
    const mins = () => d() * 1440 + h() * 60;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const close = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const near = pid => { if (ANY) return true; const q = place(pid), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const onCampus = () => { const p = K.player?.pos; return !!p && Math.hypot(p.x, p.z) < 1500; };
    const home = () => { const B = (K.buildings || []).find(B => B.b?.d === "E14"); const c = B ? B.c : [0, 0]; return { id: "E14", name: "KAIST 본관", en: "KAIST main building", x: c[0] + 4, z: c[1] + 30 }; };
    function ask(id, pid) {
      if (S.cur) return null;
      const fs = close(); if (!fs.length) return null;
      id = id && fs.includes(id) ? id : fs[mix("pk" + d()) % fs.length];
      pid = pid || HOODS[mix("pkp" + d() + id) % HOODS.length];
      S.cur = { id, place: pid, at: mins(), how: null }; S.next = d() + EVERY; save();
      K.toast?.(`🌙 ${emo(id)} ` + L(`${nm(id)}: "나 ${pname(pid)}인데 막차 놓쳤어… 어떡하지"`, `${nm(id)}: "I'm in ${pname(pid)} and missed the last bus... what do I do"`), true);
      return S.cur;
    }
    function reply(how) {
      const c = S.cur; if (!c || c.how || !["fetch", "sauna", "ignore"].includes(how)) return null;
      c.how = how;
      if (how !== "fetch") {
        S.cur = null; S.n++; save();
        K.bonds?.add?.(c.id, how === "sauna" ? 1 : -1, "pickup");
        K.emit("pickup", { id: c.id, place: c.place, how, late: false });
        K.toast?.(`🌙 ${emo(c.id)} ` + (how === "sauna" ? L(`${nm(c.id)}: "찜질방 있었네! 고마워, 잘 자"`, `${nm(c.id)}: "Oh, a jjimjilbang! Thanks, good night"`) : L(`${nm(c.id)}: "…자나 보다"`, `${nm(c.id)}: "...guess they're asleep"`)));
        return { how };
      }
      save(); return { how };
    }
    let riding = false;
    async function meet() {
      const c = S.cur; if (!c || c.how !== "fetch" || !near(c.place) || riding) return null;
      const late = mins() - c.at > WINDOW;
      riding = true;
      let fare = 0;
      if (K.taxi?.ride && !ANY) { const r = await K.taxi.ride(home()); if (!r?.ok) { riding = false; return { ok: false }; } fare = r.fare; }
      else { fare = K.taxi?.fare?.(Math.hypot((place(c.place)?.x || 0) - home().x, (place(c.place)?.z || 0) - home().z)) || 0; }
      riding = false;
      const half = Math.round(fare / 2 / 100) * 100;
      if (half && !ANY) K.wallet?.earn?.(half, L("친구가 보낸 택시비 반", "Half the taxi fare from a friend"));
      S.cur = null; S.n++; S.fetched++; save();
      K.bonds?.add?.(c.id, late ? 4 : 7, "pickup");
      K.rpg?.addXP?.(late ? 30 : 50, L("친구 데리러 가기", "Picking up a friend")); K.life?.add?.("social", 15); K.life?.add?.("energy", -10);
      K.emit("pickup", { id: c.id, place: c.place, how: "fetch", late });
      return { ok: true, id: c.id, late, half };
    }
    let lastQ = -1, dialog = null;
    K.onFrame?.(() => {
      const q = Math.floor(mins() / 10); if (q === lastQ) return; lastQ = q;
      const hh = h();
      if (!ANY && !S.cur && d() >= S.next && (hh >= 23 || hh < 0.5) && onCampus()) ask();
      const c = S.cur; if (!c) return;
      if (!c.how && mins() - c.at > 30) { reply("ignore"); return; }
      if (c.how === "fetch" && mins() - c.at > WINDOW + 60) { const id = c.id; S.cur = null; save(); K.toast?.(`🌙 ${emo(id)} ` + L(`${nm(id)}: "너무 늦어서 찜질방 들어왔어. 그래도 와 주려던 거 고마워"`, `${nm(id)}: "It got too late so I went to a jjimjilbang. Thanks for trying"`)); return; }
      if (c.how === "fetch" && near(c.place) && !document.querySelector("dialog[open]")) open();
    });
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pickup"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🌙 막차 놓친 친구", "🌙 A friend missed the last bus"));
    function open() {
      const c = S.cur;
      if (!c) return frame([title(), el("p", null, L("지금은 연락 온 친구가 없어요.", "No one has texted right now."))]);
      if (!c.how) {
        const parts = [title(), el("p", null, `${emo(c.id)} ${nm(c.id)}: ` + L(`"${pname(c.place)} 정류장인데 막차가 방금 갔어. 택시비도 애매하고…"`, `"I'm at the ${pname(c.place)} stop and the last bus just left. Taxi money's tight..."`))];
        const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
        const add = (k, x) => { const b = btn(x, () => { if (reply(k)) { if (k === "fetch") open(); else dialog.close(); } }); b.dataset.how = k; box.append(b); };
        add("fetch", L("🚕 \"기다려, 데리러 갈게\" (90분 안에)", "🚕 \"Wait there, I'm coming\" (within 90 min)"));
        add("sauna", L("📍 근처 찜질방 위치 보내 주기", "📍 Send the nearest jjimjilbang"));
        add("ignore", L("😴 못 본 척 자기", "😴 Pretend you're asleep"));
        parts.push(box); return frame(parts);
      }
      if (!near(c.place)) return frame([title(), el("p", null, L(`${pname(c.place)} 정류장으로 가요. 택시 앱(📱 🚕)이 제일 빨라요.`, `Head to the ${pname(c.place)} stop. The taxi app (📱 🚕) is fastest.`))]);
      const late = mins() - c.at > WINDOW;
      const parts = [title(), el("p", null, `${emo(c.id)} ${nm(c.id)}: ` + (late ? L("\"왔어? 진짜 왔네. 추워 죽는 줄.\"", "\"You came? You really came. I was freezing.\"") : L("\"헐, 진짜 왔어? 너밖에 없다.\"", "\"No way, you actually came? You're the best.\"")))];
      const go = btn(L("🚕 같이 택시 타고 캠퍼스로", "🚕 Taxi back to campus together"), async () => { go.disabled = true; const r = await meet(); if (r?.ok) frame([title(), (() => { const h3 = el("h3", null, L("🌙 무사 귀환", "🌙 Home safe")); h3.id = "pickup-done"; return h3; })(), el("p", null, L(`택시 뒷자리에서 ${nm(r.id)}, 꾸벅꾸벅 존다. 내리면서 택시비 반을 보내 왔다.`, `${nm(r.id)} dozes off in the back seat, then sends you half the fare as you get out.`)), el("p", "sub", L(`우정 +${r.late ? 4 : 7}`, `Friendship +${r.late ? 4 : 7}`))]); else go.disabled = false; });
      go.id = "pickup-go"; parts.push(go); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => { const c = S.cur; if (!c) return null; const q = place(c.place); return { urgent: true, ic: "🌙", color: "#34495e", t: c.how ? L(`${nm(c.id)} 데리러 가기`, `Pick up ${nm(c.id)}`) : L(`${nm(c.id)}: 막차 놓침`, `${nm(c.id)} missed the bus`), m: pname(c.place), ...(c.how && q ? { x: q.x, z: q.z, place: c.place } : { go: () => open() }) }; });
    K.pickup = { open, ask, reply, meet, get state() { return S; }, get cur() { return S.cur; } };
  });
})();
