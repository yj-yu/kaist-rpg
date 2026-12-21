/* campus-studioshow.js: 🏺 가양 공방의 작은 전시회. 시내 이야기 하나(네 장). 도자기 공방 수업을 두 번 들으면 시작된다.
   - 1장: 공방 한 선생님(지어낸 인물)이 수강생이 줄어 공방을 접을지 고민한다. 동네에 알리려고 작은 전시회를 열자고 한다.
   - 2장: 내가 완성한 그릇 셋 이상을 전시에 맡긴다(도자기 공방에서 완성한 수).
   - 3장: 전시회에 올 친구를 넷까지 고른다. 전시는 다음 토요일(이미 토요일이면 그다음) 14~18시, 가양 공방.
   - 4장: 전시 날. 친한 사이(2단계 이상) 친구는 꼭 오고, 1단계 친구는 반쯤 온다. 손님 질문 셋에 답한다.
     손님 둘 이상, 좋은 대답 둘 이상이면 수강 신청이 몰려 공방이 산다. 아니면 다음 토요일에 다시 연다.
   이벤트 studioStep {ch}, studioDone {ids, score}
   API: KRPG.studioShow = {open(), accept(), lend(), invite(ids), answer(i), state}  저장 "kaist.studioshow.v1"  끄기 ?studioshow=0, 시험 ?studioany=1(자리, 시각, 날짜, 그릇 수 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]studioshow=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.studioshow.v1", ANY = /[?&]studioany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 손님 질문: [질문, 대답 셋 [글, 좋은가]]
  const QS = [
    [["\"이 빛깔은 어떻게 내요?\"", "\"How do you get this color?\""], [[["유약을 고르고 가마에서 구우면 색이 확 달라져요. 저도 꺼낼 때마다 놀라요.", "You pick a glaze and the kiln changes it completely. I'm surprised every time I open it."], 1], [["그냥 물감 칠한 거예요.", "It's just paint."], 0], [["비밀이에요.", "That's a secret."], 0]]],
    [["\"처음 배우는 사람도 할 수 있어요?\"", "\"Can a total beginner do this?\""], [[["저도 처음 건 가마에서 금이 갔어요. 선생님이 하나씩 알려 주세요.", "My first one cracked in the kiln. The teacher walks you through every step."], 1], [["재능이 있어야 해요.", "You need talent."], 0], [["글쎄요, 어려워요.", "Hmm, it's hard."], 0]]],
    [["\"이건 얼마예요?\"", "\"How much is this one?\""], [[["파는 건 아니고, 수업 들으면 직접 만들 수 있어요. 그게 더 좋아요.", "It's not for sale, but take a class and you can make your own. That's better."], 1], [["백만 원이요.", "A million won."], 0], [["선생님께 여쭤보세요.", "Ask the teacher."], 0]]]
  ];
  let S = { ch: 0, ids: [], showDay: -1, came: [], ans: [], done: 0, tries: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 15;
    const wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const unlocked = () => ANY || (K.pottery?.state?.n || 0) >= 2;
    const nextSat = () => { const w = wd(); let k = (6 - w + 7) % 7; if (k === 0) k = 7; return d() + k; };
    const showNow = () => ANY || (d() === S.showDay && h() >= 14 && h() < 18);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.studio_keyring) K.bag.ITEMS.studio_keyring = { ic: "🗝️", n: ["공방 열쇠고리", "Studio keyring"], price: 0, buff: 10, d: ["한 선생님이 준 작은 도자기 열쇠고리. 보면 10분 동안 XP +10%", "A tiny ceramic keyring from the studio teacher. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    const step = ch => { S.ch = ch; save(); K.emit("studioStep", { ch }); };
    function accept() { if (S.ch !== 0 || !unlocked()) return false; step(1); return true; }
    function lend() { if (S.ch !== 1 || !(ANY || (K.pottery?.state?.made || 0) >= 3)) return false; step(2); return true; }
    function invite(ids) {
      if (S.ch !== 2) return false;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 4);
      if (!ids.length) return false;
      S.ids = ids; S.showDay = nextSat(); save(); step(3); return true;
    }
    function begin() {
      if (S.ch !== 3 || !near() || !showNow()) return false;
      S.came = S.ids.filter(id => (K.bonds?.level?.(id) || 0) >= 2 || mix(d() + ":come:" + id) % 2 === 0);
      S.ans = []; S.tries++; save();
      return true;
    }
    function answer(i) {
      if (S.ch !== 3 || !S.came || S.ans.length >= QS.length) return null;
      const q = QS[S.ans.length], a = q[1][i]; if (!a) return null;
      S.ans.push(a[1]); save();
      if (S.ans.length < QS.length) return { good: !!a[1] };
      const score = S.ans.reduce((x, y) => x + y, 0), ok = S.came.length >= 2 && score >= 2;
      K.clock?.advance?.(90);
      if (ok) {
        S.ch = 4; S.done = 1; save();
        for (const id of S.came) K.bonds?.add?.(id, 3, "studio");
        reg(); K.bag?.add?.("studio_keyring", 1);
        K.rpg?.addXP?.(150, L("공방 전시회", "Studio show"));
        K.emit("studioStep", { ch: 4 });
        K.emit("studioDone", { ids: S.came.slice(), score });
      } else {
        S.showDay = nextSat(); S.came = []; S.ans = []; save();
        K.rpg?.addXP?.(30, L("공방 전시회", "Studio show"));
      }
      return { good: !!a[1], end: true, ok, score };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || !unlocked()) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      const t = L("가양 공방의 작은 전시회", "The Gayang studio show");
      const m = [L("한 선생님 이야기 듣기", "Hear Teacher Han out"), L("완성한 그릇 셋 맡기기", "Lend three finished pieces"), L("전시회에 올 친구 고르기", "Invite friends to the show"), L("토요일 14~18시 전시회 열기", "Open the show, Saturday 14:00-18:00")][Math.min(S.ch, 3)];
      return q ? { ic: "🏺", color: "#c8875a", t, m, x: q.x, z: q.z, place: pname() } : null;
    });
    let dialog = null, sel = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "studioshow"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🏺 가양 공방의 작은 전시회", "🏺 The Gayang studio show"))];
      if (last) parts.push(last);
      if (S.done) parts.push(el("p", null, L("전시회 뒤로 수강 신청이 꽉 찼다. 한 선생님이 물레 옆에 네 그릇을 제일 잘 보이게 올려 두었다.", "Classes filled up after the show. Teacher Han keeps your pieces on the shelf by the wheel where everyone can see.")));
      else if (!unlocked()) parts.push(el("p", null, L("도자기 공방 수업을 두 번 들으면 이야기가 시작돼요.", "Take two pottery classes to start this story.")));
      else if (S.ch === 0) {
        parts.push(el("p", null, L("한 선생님이 물레를 닦다 한숨을 쉰다. \"요즘 수강생이 줄어서요. 동네 사람들이 공방이 있는 줄도 몰라요. 학생 그릇으로 작은 전시회를 열면 어떨까요?\"", "Teacher Han sighs while wiping the wheel. \"Fewer students lately. People around here don't even know we exist. What if we held a little show of your pieces?\"")));
        const b = btn(L("좋아요, 해 봐요", "Let's do it"), () => { accept(); open(); }); b.dataset.step = "accept"; parts.push(b);
      } else if (S.ch === 1) {
        const made = K.pottery?.state?.made || 0;
        parts.push(el("p", null, L(`전시하려면 완성한 그릇이 셋은 있어야 해요. (지금 ${made}개)`, `You need at least three finished pieces to show. (You have ${made})`)));
        if (ANY || made >= 3) { const b = btn(L("🏺 그릇 맡기기", "🏺 Lend the pieces"), () => { lend(); open(); }); b.dataset.step = "lend"; parts.push(b); }
      } else if (S.ch === 2) {
        parts.push(el("p", null, L("손님이 있어야 동네에 소문이 나요. 전시회에 부를 친구를 넷까지 골라요. 친한 친구일수록 꼭 와요.", "A show needs guests for word to spread. Invite up to four friends. Closer friends are surer to come.")));
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 4 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(fb);
        const g = btn(L("📨 초대장 보내기", "📨 Send invitations"), () => { if (invite(sel)) { sel = []; open(); } }); g.dataset.step = "invite"; g.style.marginTop = "6px"; parts.push(g);
      } else if (S.ch === 3) {
        if (S.came && S.came.length && S.ans.length < QS.length && (ANY || d() === S.showDay)) {
          parts.push(el("p", "sub", L(`온 친구: ${S.came.map(nm).join(", ")}`, `Friends who came: ${S.came.map(nm).join(", ")}`)));
          const q = QS[S.ans.length];
          parts.push(el("p", null, L("동네 손님이 그릇 앞에 멈춰 묻는다. ", "A neighbor stops in front of your piece and asks: ") + P(q[0])));
          const ord = [0, 1, 2], rr = mix(S.tries + ":q:" + S.ans.length);
          for (let i = 2; i > 0; i--) { const j = (rr >>> (i * 4)) % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
          ord.map(i => [q[1][i], i]).forEach(([a, i]) => { const b = btn(P(a[0]), () => { const r = answer(i); if (!r) return; if (!r.end) return open(el("p", "say", r.good ? L("손님이 고개를 끄덕인다.", "The visitor nods.") : L("손님이 애매하게 웃는다.", "The visitor smiles politely."))); const p = el("p", "say", r.ok ? L("손님들이 수강 신청서를 하나씩 들고 나갔다. 한 선생님이 눈가를 훔친다. \"공방, 더 해 볼게요.\"", "Visitors leave clutching sign-up forms. Teacher Han wipes their eyes. \"I'll keep the studio going.\"") : L("손님이 생각보다 적었다. 한 선생님: \"다음 토요일에 한 번 더 열어 봐요.\"", "Fewer visitors than hoped. Teacher Han: \"Let's try again next Saturday.\"")); p.id = "studio-done"; open(p); }); b.dataset.ans = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
        } else {
          parts.push(el("p", null, L(`전시회는 토요일 14~18시, ${pname()} 공방. (초대: ${S.ids.map(nm).join(", ")})`, `The show is Saturday 14:00-18:00 at the studio near ${pname()}. (Invited: ${S.ids.map(nm).join(", ")})`)));
          if (near() && showNow()) { const b = btn(L("🎉 전시회 열기", "🎉 Open the show"), () => { if (!begin()) return; if (!S.came.length) { S.showDay = nextSat(); save(); return open(el("p", "say", L("아무도 오지 않았다. 다음 토요일에 다시 열기로 했다.", "Nobody came. You'll try again next Saturday."))); } open(); }); b.dataset.step = "begin"; parts.push(b); }
        }
      }
      frame(parts);
    }
    // 공방 창에 이야기 단추 붙이기
    setTimeout(() => {
      if (!K.pottery?.open) return;
      const o = K.pottery.open;
      K.pottery.open = (...a) => {
        const r = o(...a);
        try { const dlg = document.getElementById("pottery"); if (dlg && unlocked() && !S.done && !dlg.querySelector("[data-story]")) { const b = btn(L("🎉 전시회 이야기", "🎉 The studio show"), () => { dlg.close(); open(); }); b.dataset.story = "1"; dlg.querySelector(".row")?.before(b); } } catch (e) {}
        return r;
      };
    }, 0);
    K.studioShow = { open, accept, lend, invite, begin, answer, get state() { return S; } };
  });
})();
