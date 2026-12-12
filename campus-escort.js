/* 같이 걷기: 친구가 된 특수 인물과 캠퍼스를 함께 걷는다(RPG 동행).
   특수 인물 창에서 "같이 걸을래?"를 누르면 그 인물이 뒤따라 걷고, 건물 앞을 지나면 한마디씩 한다.
   함께 걸은 거리만큼 우정이 오르고(하루 한 사람 최대 +10), 같이 버스를 타면 따라 내린다. 6분(실제 시간) 뒤 인사하고 돌아간다.
   하루에 한 사람과 한 번. 우정 단계 1(친구) 이상만.
   이벤트 escort {id, m}(헤어질 때, 걸은 거리 m)
   API: KRPG.escort = {start(id), stop(), who(), get state()}  저장 localStorage "kaist.escort.v1" {day:{id:1}, total, m} */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]escort=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = v => Array.isArray(v) ? L(v[0], v[1]) : v;
  const KEY = "kaist.escort.v1", DUR = 360;
  let S = { day: {}, d: -1, total: 0, m: 0 };
  try { S = { ...S, ...(JSON.parse(localStorage.getItem(KEY) || "null") || {}) }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const dayNow = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  // 건물 앞을 지날 때 하는 말(이름이 들어간다). 같은 건물은 한 번만.
  const PASS = [
    ["{b} 지나가니까 신입생 때 길 잃었던 게 생각나.", "Passing {b} reminds me of getting lost here as a freshman."],
    ["{b} 앞 이 길, 밤엔 생각보다 조용해.", "This path by {b} is quieter at night than you'd think."],
    ["{b}에서 밤새운 적 있어? 난 두 번.", "Ever pulled an all-nighter in {b}? I've done two."],
    ["저기 {b} 창문 하나만 아직 불 켜져 있다. 누군지 몰라도 힘내라.", "One window in {b} is still lit. Whoever you are, hang in there."],
    ["{b} 자판기는 늘 같은 칸만 품절이더라.", "The vending machine at {b} is always sold out in the same slot."],
    ["{b} 계단 몇 개인지 세 본 적 있어? 나도 없어.", "Ever counted the stairs at {b}? Me neither."],
    ["{b} 앞에서 사진 찍으면 잘 나와. 해 질 때.", "Photos in front of {b} come out nice. Around sunset."],
    ["{b} 건물은 들어갈 때마다 다른 문으로 나오게 돼.", "Every time I enter {b}, I leave by a different door."],
    ["여기 {b}, 처음 왔을 땐 엄청 커 보였는데.", "{b} looked huge when I first came here."],
    ["{b} 근처 벤치가 낮잠 명당이야. 비밀이야.", "The bench near {b} is the best nap spot. Keep it secret."]
  ];
  // 캠퍼스 밖(가까운 교내 건물이 200m 넘게 떨어짐)에서 하는 말
  const CITY = [
    ["학교 밖으로 같이 나오니까 소풍 온 것 같아.", "Being off campus together feels like a field trip."],
    ["이 동네 골목은 처음이야. 너는 와 봤어?", "First time in these alleys. Have you been here?"],
    ["저 국밥집 줄 봐. 맛집인가 봐.", "Look at the line at that gukbap place. Must be good."],
    ["버스 타고 조금만 나오면 이렇게 다른 동네가 있네.", "A short bus ride and it's a whole different neighborhood."],
    ["돌아갈 막차 시간은 알지? 난 몰라.", "You know when the last bus is, right? Because I don't."]
  ];
  const IDLE = [
    ["걷는 거 좋다. 말 안 해도 편하네.", "Walking is nice. It's comfortable even without talking."],
    ["다음에도 불러. 바쁜 척하겠지만 올 거야.", "Call me next time. I'll act busy but I'll come."],
    ["너랑 다니면 캠퍼스가 좀 작아지는 느낌이야.", "Campus feels smaller when I walk with you."],
    ["이 속도 괜찮아? 너무 빠르면 말해.", "Is this pace okay? Tell me if it's too fast."]
  ];
  K.onBuilt(() => {
    let cur = null; // {id, m, mesh, t, seen:{}, gain, last}
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const gy = (x, z) => (K.walkHeightAt ? K.walkHeightAt(x, z) : K.hAt?.(x, z)) || 0;
    const say = (id, t) => K.toast?.(`${emo(id)} ${nm(id)}: ${t}`);
    const can = id => (K.bonds?.level?.(id) || 0) >= 1;
    function start(id) {
      if (cur || !can(id)) return false;
      const d = dayNow(); if (S.d !== d) { S.d = d; S.day = {}; }
      if (S.day[id] || Object.keys(S.day).length >= 1) return false;
      const mesh = K.specials?.follow?.(id, true); if (!mesh) return false;
      const p = K.player.pos;
      mesh.position.set(p.x - Math.sin(K.player.yaw) * 2, gy(p.x, p.z), p.z - Math.cos(K.player.yaw) * 2); mesh.visible = true;
      cur = { id, m: 0, mesh, t: 0, seen: {}, gain: 0, walk: 0, idle: 0 }; S.day[id] = 1; save();
      document.getElementById("specials")?.open && document.getElementById("specials").close();
      say(id, L("좋아, 같이 걷자. 어디로 갈래?", "Sure, let's walk. Where to?"));
      K.refreshGoals?.(); return true;
    }
    function stop(why) {
      if (!cur) return false;
      const c = cur; cur = null; K.specials?.follow?.(c.id, false);
      S.total++; S.m += Math.round(c.m); save();
      K.rpg?.addXP?.(20 + Math.min(40, Math.round(c.m / 25)), L("같이 걷기", "Walk together"));
      say(c.id, why === "time" ? L(`벌써 시간이 이렇게. 오늘 ${Math.round(c.m)}m 같이 걸었네. 고마워!`, `Look at the time. We walked ${Math.round(c.m)}m today. Thanks!`) : L(`오늘 ${Math.round(c.m)}m 같이 걸었네. 또 걷자.`, `We walked ${Math.round(c.m)}m together. Let's do it again.`));
      K.emit("escort", { id: c.id, m: Math.round(c.m) });
      K.refreshGoals?.(); return true;
    }
    K.onFrame(dt => {
      if (!cur) return;
      const c = cur, m = c.mesh, p = K.player.pos;
      c.t += dt; if (c.t > DUR) return stop("time");
      // 차에 타면 숨었다가 내리면 옆에 나타난다(버스를 같이 탄 셈)
      if (K.vehicles?.active) { m.visible = false; return; }
      let dx = p.x - m.position.x, dz = p.z - m.position.z, d = Math.hypot(dx, dz);
      if (!m.visible || d > 40) {
        const yaw = K.player.yaw;
        m.position.set(p.x - Math.sin(yaw) * 2 + Math.cos(yaw) * .9, 0, p.z - Math.cos(yaw) * 2 - Math.sin(yaw) * .9);
        m.position.y = gy(m.position.x, m.position.z); m.visible = true; return;
      }
      if (d > 2.1) {
        const sp = Math.min(d - 1.9, Math.max(2.2, (K.player.speed || 0) * 1.05, (d - 1.9) * 4) * dt);
        m.position.x += dx / d * sp; m.position.z += dz / d * sp; m.position.y = gy(m.position.x, m.position.z);
        c.m += sp; c.walk += sp;
        const want = Math.atan2(dx, dz); let dy = want - m.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); m.rotation.y += dy * Math.min(1, dt * 8);
      } else { const want = Math.atan2(dx, dz); let dy = want - m.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); m.rotation.y += dy * Math.min(1, dt * 3); }
      // 100m 함께 걸을 때마다 우정 +1(하루 최대 +10)
      if (c.walk >= 100) { c.walk -= 100; if (c.gain < 10) { c.gain++; K.bonds?.add?.(c.id, 1, "escort"); } }
      // 건물 앞을 지나면 한마디(25초에 한 번까지)
      c.idle += dt;
      if (c.idle > 25) {
        let B = null, bd = 28;
        for (const b of K.buildings || []) { if (!b?.b?.n || c.seen[b.b.d || b.b.n]) continue; const e = Math.hypot(b.c[0] - p.x, b.c[1] - p.z); if (e < bd) { bd = e; B = b; } }
        const far = !(K.buildings || []).some(b => b?.c && Math.hypot(b.c[0] - p.x, b.c[1] - p.z) < 200);
        if (far && c.idle > 40) { c.idle = 0; say(c.id, P(CITY[(c.city = (c.city || 0) + 1) % CITY.length])); }
        else if (B) {
          c.seen[B.b.d || B.b.n] = 1; c.idle = 0;
          const name = (I18N?.lang === "en" && B.b.en) || B.b.n, t = PASS[(Object.keys(c.seen).length * 7 + c.id.length) % PASS.length];
          say(c.id, L(t[0].replace("{b}", name), t[1].replace("{b}", name)));
        } else if (c.idle > 70) { c.idle = 0; say(c.id, P(IDLE[Math.floor(Math.random() * IDLE.length)])); }
      }
    });
    // 같이 버스를 타면 우정 조금 더
    K.on("busRide", e => { if (!cur) return; K.bonds?.add?.(cur.id, 2, "escort"); const m = e?.mode; say(cur.id, m === "bike" ? L("타슈 나란히 타니까 영화 속 한 장면 같다. 앞에 차 조심!", "Riding Tashu side by side feels like a movie scene. Watch the cars!") : m === "subway" ? L("지하철 같이 타니까 시내 가는 게 금방이네.", "Taking the metro together, the city's right there.") : m === "taxi" ? L("택시비 반반 하자. 아니 내가 낼게. 아니 반반.", "Let's split the fare. No, I'll pay. No, split.") : L("버스 같이 타니까 소풍 가는 기분이다.", "Riding the bus together feels like a field trip.")); });
    // 특수 인물 창에 같이 걷기 줄
    K.on("specialTalk", e => setTimeout(() => row(e?.id), 60));
    function row(id) {
      const dlg = document.getElementById("specials"); if (!dlg?.open || !id) return;
      dlg.querySelector("#escort-row")?.remove();
      const box = document.createElement("div"); box.id = "escort-row"; box.className = "fact";
      const t = document.createElement("div"); box.append(t);
      const d = dayNow(); if (S.d !== d) { S.d = d; S.day = {}; save(); }
      if (!can(id)) t.textContent = L("🚶 친구가 되면 같이 걸을 수 있어요.", "🚶 Become friends to walk together.");
      else if (cur) t.textContent = cur.id === id ? L("🚶 지금 같이 걷는 중.", "🚶 Walking together now.") : L("🚶 다른 사람과 걷는 중이에요.", "🚶 You're walking with someone else.");
      else if (Object.keys(S.day).length) t.textContent = L("🚶 같이 걷기는 하루 한 번이에요.", "🚶 One walk together per day.");
      else {
        t.textContent = L(`🚶 ${jo(nm(id), "과", "와")} 같이 걸을래?`, `🚶 Walk with ${nm(id)}?`);
        const b = document.createElement("button"); b.type = "button"; b.dataset.escort = id; b.style.cssText = "margin:4px 0 0;color:#eef2ff!important";
        b.textContent = L("같이 걷자", "Let's walk"); b.onclick = () => start(id); box.append(b);
      }
      const h = dlg.querySelector("#hangout-row"), g = dlg.querySelector("#bond-gift"), r = dlg.querySelector(".row");
      if (h) h.after(box); else if (g) g.after(box); else if (r) r.before(box); else dlg.append(box);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!cur) return null; const left = Math.max(0, Math.ceil((DUR - cur.t) / 60));
      return { ic: "🚶", color: "#3d9970", t: L(`${jo(nm(cur.id), "과", "와")} 같이 걷는 중`, `Walking with ${nm(cur.id)}`), m: L(`${Math.round(cur.m)}m, 약 ${left}분 남음 (누르면 헤어지기)`, `${Math.round(cur.m)}m, about ${left} min left (tap to part ways)`), go: () => stop("bye") };
    });
    K.escort = { start, stop: () => stop("bye"), who: () => cur && cur.id, get state() { return S; }, get cur() { return cur; } };
  });
})();
