/* campus-stationquiz.js: 🚇 다음 역은? 도시철도를 타면 가끔 같은 칸에 친구(우정 1단계 이상)가 타 있다. 친구가 역 하나와 방향을 말하면 다음 역을 맞힌다.
   - busRide(mode subway) 때 하루 한 번, 둘에 하나꼴로 친구가 보인다(알림, 목표판 줄, 그날만).
   - 다섯 문제. 역 순서는 실제 1호선(KRPG.subway.LINE, 반석~판암 22역). 보기 셋(정답, 두세 역 떨어진 역).
   - 맞힌 역은 "외운 역"에 모인다. 넷 이상 맞히면 정 +1(why "stationquiz"), 다섯 다 맞히면 +2.
   이벤트 stationQuiz {friend, score, learned}
   API: KRPG.stationQuiz = {open(), offer(id), start(), answer(k), cur(), learned(), state}  저장 "kaist.stationquiz.v1"  끄기 ?stationquiz=0, 시험 ?stationquizany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stationquiz=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.stationquiz.v1", ANY = /[?&]stationquizany=1\b/.test(location.search), N = 5;
  let S = { offer: null, cur: null, learned: {}, best: 0, n: 0, day: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, learned: o.learned || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const LINE = () => K.subway?.LINE || [];
    const st = i => { const s = LINE()[i]; return s ? L(s[0], s[1]) : "?"; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
    const live = () => S.offer && S.offer.day === d();
    function offer(id) {
      const fs = friends(); const f = id ? fs.find(s => s.id === id) : fs[mix("sq:" + d()) % (fs.length || 1)];
      if (!f || !LINE().length) return null;
      S.offer = { id: f.id, day: d() }; S.cur = null; save();
      K.toast?.("🚇 " + L(`같은 칸에 ${nm(f.id)}! "심심한데 역 맞히기 할래?"`, `${nm(f.id)} is in the same car! "Bored? Wanna guess stations?"`));
      K.refreshGoals?.(); return S.offer;
    }
    K.on("busRide", e => {
      if (e?.mode !== "subway" || live() || S.day === d()) return;
      S.day = d(); save();
      if (ANY || mix("sqo:" + d()) % 2 === 0) offer();
    });
    function question(k) {
      const n = LINE().length, seed = "q:" + S.offer.day + S.offer.id + k;
      const up = mix(seed + "d") % 2 === 0; // up: 판암 쪽(인덱스 +1)
      const i = up ? mix(seed) % (n - 1) : 1 + mix(seed) % (n - 1);
      const ans = up ? i + 1 : i - 1;
      const pool = [ans + (up ? 1 : -1), ans + (up ? 2 : -2), i + (up ? -1 : 1), ans + (up ? 3 : -3)].filter(j => j >= 0 && j < n && j !== ans && j !== i);
      const opts = [ans, ...[...new Set(pool)].slice(0, 2)].sort((a, b) => mix(seed + a) - mix(seed + b));
      return { i, up, ans, opts };
    }
    function start() { if (!live() || S.cur) return null; S.cur = { k: 0, score: 0, log: [] }; save(); return question(0); }
    function answer(j) {
      const c = S.cur; if (!live() || !c || c.k >= N) return null;
      const q = question(c.k), ok = j === q.ans;
      if (ok) { c.score++; S.learned[q.ans] = 1; }
      c.log.push(ok ? 1 : 0); c.k++; save();
      const out = { ok, ans: q.ans, left: N - c.k };
      if (c.k >= N) out.end = finish();
      return out;
    }
    function finish() {
      const c = S.cur, id = S.offer.id; S.offer = null; S.cur = null; S.n++; S.best = Math.max(S.best, c.score); save();
      const gain = c.score >= 5 ? 2 : c.score >= 4 ? 1 : 0;
      if (gain) K.bonds?.add?.(id, gain, "stationquiz");
      K.rpg?.addXP?.(10 + c.score * 6, L("다음 역 맞히기", "Next-station quiz"));
      K.life?.add?.("fun", 6); K.life?.add?.("social", 6);
      const learned = Object.keys(S.learned).length;
      K.emit("stationQuiz", { friend: id, score: c.score, learned });
      K.refreshGoals?.();
      return { score: c.score, gain, id, learned };
    }
    (K.goalHooks = K.goalHooks || []).push(() => live() ? { ic: "🚇", color: "#5b8fd6", t: L("다음 역 맞히기", "Next-station quiz"), m: L(`${jo(nm(S.offer.id), "과", "와")} 지하철에서`, `With ${nm(S.offer.id)} on the subway`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stationquiz"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚇 다음 역은?", "🚇 Next stop?")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "stationquiz-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      const lc = Object.keys(S.learned).length;
      parts.push(el("p", "sub", L(`외운 역 ${lc}/${LINE().length}, 최고 ${S.best}/${N}`, `Stations learned ${lc}/${LINE().length}, best ${S.best}/${N}`)));
      if (!live()) { if (!msg) parts.push(el("p", null, L("도시철도를 타다 보면 같은 칸에서 친구를 만날 때가 있어요.", "Ride the subway and sometimes a friend is in the same car."))); return frame(parts); }
      const n = nm(S.offer.id);
      if (!S.cur) { const b = btn(L("좋아, 해 보자", "Sure, let's go"), () => { start(); open(); }); b.id = "stationquiz-start"; parts.push(el("p", null, L(`${n}: "내가 역이랑 방향을 말하면 다음 역을 맞혀. 다섯 문제!"`, `${n}: "I say a station and a direction, you name the next stop. Five questions!"`)), b); return frame(parts); }
      const q = question(S.cur.k);
      parts.push(el("p", null, L(`${S.cur.k + 1}/${N}. ${n}: "${st(q.i)}에서 ${q.up ? "판암" : "반석"} 방면 다음 역은?"`, `${S.cur.k + 1}/${N}. ${n}: "From ${st(q.i)}, toward ${q.up ? "Panam" : "Banseok"}, what's next?"`)));
      for (const j of q.opts) {
        const b = btn(st(j), () => {
          const r = answer(j); if (!r) return open();
          const say = r.ok ? L("딩동! 맞았어.", "Ding-dong! Correct.") : L(`땡, ${jo(st(r.ans), "이었어", "였어")}. 안내 방송이 놀리듯 지나간다.`, `Nope, it was ${st(r.ans)}. The announcement goes by like it's teasing you.`);
          if (!r.end) return open(say);
          const e = r.end;
          open([say, L(`${N}문제 중 ${e.score}개!`, `${e.score} out of ${N}!`), e.score >= 5 ? L(`${n}: "너 혹시 기관사 꿈이야?"`, `${n}: "Wait, do you want to be a train driver?"`) : e.score >= 4 ? L(`${n}: "오, 대전 사람 다 됐네."`, `${n}: "Look at you, practically a local."`) : L(`${n}: "다음에 또 하자. 그땐 노선도 안 보기다."`, `${n}: "Rematch next time. No peeking at the map."`)]);
        });
        b.dataset.st = j; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b);
      }
      frame(parts);
    }
    K.stationQuiz = { open, offer, start, answer, cur: () => S.cur, question: k => question(k), learned: () => Object.keys(S.learned).length, get state() { return S; } };
  });
})();
