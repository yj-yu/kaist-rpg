/* 캠퍼스에서 마주친 두 사람: 서로 아는 특수 인물 둘(bonds.json 관계)이 둘 다 캠퍼스에 나와 있으면 가끔 한쪽이 다른 쪽 자리로 가서 이야기를 나눈다.
   가까이(15m) 가면 "○○와 △△가 이야기 중" 알림, 4m 안에서 E로 끼면 둘의 관계 이야기와 함께 둘 다 우정 +3(쌍마다 하루 한 번), XP 25.
   한 번에 한 쌍, 실제 3분 동안. 같이 걷기나 찾아온 친구로 움직이는 인물은 고르지 않는다.
   이벤트 meetupJoin {a, b}
   API: KRPG.meetups = {start(a, b), cur(), end(), state}  저장 localStorage "kaist.meetups.v1" {day:{"a|b":d}, total}  ?meetup=1이면 곧바로(시험용) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]meetup=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.meetups.v1", DUR = 180;
  let S = { day: {}, total: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { day: o.day || {}, total: o.total || 0 }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const key = (a, b) => [a, b].sort().join("|");
  K.onBuilt(() => {
    const info = id => K.specials?.info?.(id), nm = id => info(id)?.name || id, emo = id => info(id)?.emoji || "🙂";
    const wa = w => { const c = (w || "").charCodeAt((w || "").length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? "과" : "와"); };
    const ga = w => { const c = (w || "").charCodeAt((w || "").length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? "이" : "가"); };
    const gy = (x, z) => (K.walkHeightAt ? K.walkHeightAt(x, z) : K.hAt?.(x, z)) || 0;
    const busy = id => K.escort?.who?.() === id || K.dropBy?.cur?.()?.id === id;
    let cur = null; // {a, b, at:{x,z}, mesh, t, told, joined}
    function start(a, b) {
      if (cur) return false;
      const A = info(a), B = info(b); if (!A?.met || !B?.met || !A.at || busy(a) || busy(b)) return false;
      const mesh = K.specials?.follow?.(b, true); if (!mesh) return false;
      const ang = Math.random() * Math.PI * 2, x = A.at.x + Math.sin(ang) * 1.8, z = A.at.z + Math.cos(ang) * 1.8;
      mesh.position.set(x, gy(x, z), z); mesh.rotation.y = Math.atan2(A.at.x - x, A.at.z - z); mesh.visible = true;
      cur = { a, b, at: A.at, mesh, t: 0, told: false, joined: false };
      return true;
    }
    function end() { if (!cur) return; const b = cur.b; cur = null; if (!busy(b)) K.specials?.follow?.(b, false); }
    function pickPair() {
      const E = K.bonds?.edges?.() || [];
      const out = E.filter(e => { const A = info(e[0]), B = info(e[1]); return A?.met && B?.met && A.at && B.at && !busy(e[0]) && !busy(e[1]) && S.day[key(e[0], e[1])] !== day(); });
      return out[Math.floor(Math.random() * out.length)];
    }
    function join() {
      const c = cur; if (!c || c.joined) return false;
      c.joined = true; const k = key(c.a, c.b);
      const e = (K.bonds?.edges?.() || []).find(x => key(x[0], x[1]) === k);
      const first = S.day[k] !== day();
      if (first) { S.day[k] = day(); S.total++; save(); K.bonds?.add?.(c.a, 3, "meetup"); K.bonds?.add?.(c.b, 3, "meetup"); K.rpg?.addXP?.(25, L("둘의 이야기에 끼기", "Joined a chat")); }
      K.toast?.(`${emo(c.a)}${emo(c.b)} ` + (e ? L(e[3], e[4] || e[3]) : L("둘이 하던 이야기를 너에게도 들려준다.", "They fill you in on what they were saying.")) + (first ? L(" (둘 다 우정 +3, +25 XP)", " (Friendship +3 each, +25 XP)") : ""), true);
      K.emit("meetupJoin", { a: c.a, b: c.b }); return true;
    }
    let acc = 0, tries = 0;
    K.onFrame(dt => {
      if (!cur) {
        if ((acc += dt) < 20) return; acc = 0;
        const force = /[?&]meetup=1\b/.test(location.search) && !S.total && tries++ < 30;
        if (!K.bonds?.edges || K.vehicles?.active) return;
        if (force || Math.random() < .25) { const e = pickPair(); if (e) start(e[0], e[1]); }
        return;
      }
      const c = cur; c.t += dt;
      if (c.t > DUR || !info(c.a)?.at || busy(c.b)) return end();
      const p = K.player?.pos; if (!p) return;
      const d = Math.hypot(p.x - c.mesh.position.x, p.z - c.mesh.position.z);
      if (d < 15 && !c.told) { c.told = true; K.toast?.(`${emo(c.a)}${emo(c.b)} ` + L(`${wa(nm(c.a))} ${ga(nm(c.b))} 이야기 중이에요. 가까이 가서 E로 끼기`, `${nm(c.a)} and ${nm(c.b)} are chatting. Get close and press E to join`)); }
      // 말하는 쪽은 상대를 보다가 내가 가까이 오면 나를 본다
      const tx = d < 5 ? p.x : c.at.x, tz = d < 5 ? p.z : c.at.z;
      const want = Math.atan2(tx - c.mesh.position.x, tz - c.mesh.position.z); let dy = want - c.mesh.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); c.mesh.rotation.y += dy * Math.min(1, dt * 4);
    });
    (K.interactors = K.interactors || []).push({
      priority: 2.2,
      prompt: () => { if (!cur || cur.joined) return null; const p = K.player?.pos; if (!p || Math.hypot(p.x - cur.mesh.position.x, p.z - cur.mesh.position.z) > 4) return null; return `${emo(cur.a)}${emo(cur.b)} ` + L("둘의 이야기에 끼기", "Join their chat"); },
      interact: () => { if (!cur || cur.joined) return false; const p = K.player?.pos; if (!p || Math.hypot(p.x - cur.mesh.position.x, p.z - cur.mesh.position.z) > 4) return false; return join(); }
    });
    K.meetups = { start, end, join, cur: () => cur && { a: cur.a, b: cur.b, x: cur.mesh.position.x, z: cur.mesh.position.z, joined: cur.joined }, get state() { return S; } };
  });
})();
