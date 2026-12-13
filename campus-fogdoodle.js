/* campus-fogdoodle.js: 🌫️ 버스 창 김서림 낙서. 추운 달(11~3월)이나 비 오는 날 시내버스를 타면 가끔 창에 김이 서린다. 손가락으로 그림을 그려 두면,
   며칠 뒤 같은 동네로 가는 버스에서 모르는 누군가가 그 옆에 뭔가를 더 그려 놓은 걸 발견한다.
   - busRide(mode bus) 때 셋에 하나꼴(하루 한 번)로 김이 서린다(알림, 목표판 줄). 그날 안에 그려야 한다(다음 날 지워짐).
   - 그림은 120px JPEG로 저장(최근 여섯 장). 하루 이상 지나 그 동네(to)로 다시 버스를 타면 답 그림(낯선 사람이 더한 것) 하나가 붙는다.
   - 답 다섯 개면 칭호. 이벤트 fogDoodle {act: draw|reply, to, n, replies}
   API: KRPG.fogDoodle = {open(), offer(to), save(url, ink), list(), state}  저장 "kaist.fogdoodle.v1"  끄기 ?fogdoodle=0, 시험 ?fogdoodleany=1(철, 확률 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]fogdoodle=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.fogdoodle.v1", ANY = /[?&]fogdoodleany=1\b/.test(location.search), W = 240, H = 150, MIN_INK = 160;
  // 낯선 사람이 더한 것: [그림 글자, 설명]
  const REPLIES = [
    ["🐱", ["옆에 누가 작은 고양이를 그려 놓았다.", "Someone drew a little cat next to it."]],
    ["♥", ["누가 하트 하나를 더해 놓았다.", "Someone added a heart."]],
    ["☺", ["누가 웃는 얼굴로 답해 놓았다.", "Someone answered with a smiley face."]],
    ["☂", ["누가 그 위에 우산을 씌워 놓았다.", "Someone drew an umbrella over it."]],
    ["★", ["누가 별을 셋 그려 놓았다.", "Someone drew three stars."]],
    ["?!", ["누가 \"이거 뭐예요?!\"라고 써 놓았다.", "Someone wrote \"What is this?!\""]],
    ["🐟", ["누가 물고기 한 마리를 헤엄치게 해 놓았다.", "Someone added a swimming fish."]],
    ["👍", ["누가 엄지를 그려 놓았다. 서툴지만 확실히 엄지다.", "Someone drew a thumbs-up. Clumsy, but definitely a thumb."]]
  ];
  let S = { offer: null, list: [], replies: 0, day: -1, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, list: o.list || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const cold = () => { const m = K.clock?.calendar?.month ?? 3; return m >= 11 || m <= 3 || K.weather?.kind === "rain"; };
    const hoodName = id => K.transit?.nameOf?.(id) || id;
    function offer(to) { if (S.offer && S.offer.day === d()) return null; S.offer = { to, day: d() }; save(); K.toast?.(L("🌫️ 버스 창에 하얗게 김이 서렸다. 손가락이 근질근질하다.", "🌫️ The bus window has fogged up. Your finger itches to draw.")); K.refreshGoals?.(); return S.offer; }
    const live = () => S.offer && S.offer.day === d();
    K.on("busRide", e => {
      if (e?.mode !== "bus" || !e.to) return;
      // 답 그림: 하루 넘게 지난 같은 동네 그림
      const it = S.list.find(x => x.to === e.to && !x.reply && d() > x.day);
      if (it) {
        const r = REPLIES[mix("fog:" + it.day + it.to + S.n) % REPLIES.length];
        it.reply = r[0]; it.rtext = r[1]; it.rday = d(); S.replies++; save();
        K.toast?.("🌫️ " + L("지난번 그 창에 그린 그림 옆에… ", "Next to the doodle you left on that window… ") + P(r[1]), true);
        K.rpg?.addXP?.(20, L("김서림 낙서 답장", "Foggy window reply"));
        K.emit("fogDoodle", { act: "reply", to: e.to, n: S.n, replies: S.replies });
        return;
      }
      if (live() || S.day === d()) return;
      if (!ANY && (!cold() || mix("fogo:" + d()) % 3 !== 0)) return;
      S.day = d(); offer(e.to);
    });
    function saveDoodle(url, ink) {
      if (!live() || !(ink >= MIN_INK)) return null;
      const it = { to: S.offer.to, day: d(), img: url || "", reply: null };
      S.list.unshift(it); S.list = S.list.slice(0, 6); S.offer = null; S.n++; save();
      K.rpg?.addXP?.(10, L("김서림 낙서", "Foggy window doodle"));
      K.life?.add?.("fun", 5);
      K.emit("fogDoodle", { act: "draw", to: it.to, n: S.n, replies: S.replies });
      K.refreshGoals?.();
      return it;
    }
    (K.goalHooks = K.goalHooks || []).push(() => live() ? { ic: "🌫️", color: "#9fb4c7", t: L("버스 창에 김이 서렸다", "The bus window fogged up"), m: L("오늘 안에 손가락으로 그리기", "Draw with your finger today"), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "fogdoodle"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌫️ 김서린 버스 창", "🌫️ Foggy bus window")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function thumb(it) {
      const box = el("div"); box.style.cssText = "position:relative;display:inline-block;margin:3px";
      const im = el("img"); im.src = it.img; im.alt = ""; im.style.cssText = "width:120px;height:75px;border-radius:6px;display:block;background:#c9d3dc";
      box.append(im);
      if (it.reply) { const s = el("span", null, it.reply); s.style.cssText = "position:absolute;right:8px;top:44px;font-size:20px;line-height:1;color:#1d2633;text-shadow:0 0 2px #fff"; box.append(s); }
      const cap = el("div", "sub", hoodName(it.to)); cap.style.cssText = "font-size:11px;text-align:center"; box.append(cap);
      return box;
    }
    function open(msg) {
      const parts = []; if (msg) { const p = el("p", "say", msg); p.id = "fogdoodle-say"; parts.push(p); }
      if (live()) {
        parts.push(el("p", null, L(`${hoodName(S.offer.to)} 가는 버스. 창이 하얗다. 손가락으로 문지르면 바깥이 보인다.`, `Bus to ${hoodName(S.offer.to)}. The window is white. Wipe with a finger and the street shows through.`)));
        const cv = el("canvas"); cv.id = "fogdoodle-canvas"; cv.width = W; cv.height = H;
        cv.style.cssText = `width:${W}px;height:${H}px;max-width:100%;border-radius:8px;touch-action:none;display:block;margin:6px 0;cursor:crosshair`;
        const g = cv.getContext("2d");
        g.fillStyle = "#cfd8e0"; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + (mix("fd" + i) % 30) / 100})`; g.beginPath(); g.arc(mix("x" + i) % W, mix("y" + i) % H, 1 + (mix("r" + i) % 3), 0, 7); g.fill(); }
        g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 9; g.strokeStyle = "#2a3646";
        let ink = 0, prev = null;
        const meter = el("p", "sub"); meter.id = "fogdoodle-ink";
        const done = btn(L("✅ 다 그렸다", "✅ Done"), () => {
          let url = ""; try { const t = document.createElement("canvas"); t.width = 120; t.height = 75; t.getContext("2d").drawImage(cv, 0, 0, 120, 75); url = t.toDataURL("image/jpeg", 0.6); } catch (e) {}
          const r = saveDoodle(url, ink); if (!r) return;
          open(L("내릴 때 돌아보니 그림이 조금씩 흐려지고 있다. 다음에 이 동네 가는 버스에서 또 볼 수 있을까.", "As you get off, the doodle is slowly fading. Maybe you'll see it again on a bus to this neighborhood."));
        });
        done.id = "fogdoodle-done"; done.disabled = true;
        const upd = () => { meter.textContent = ink < MIN_INK ? L("조금 더 그려 보자.", "Draw a bit more.") : L("좋아, 이 정도면 알아보겠다.", "Nice, that's recognizable."); done.disabled = ink < MIN_INK; };
        const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / (r.width || W), (e.clientY - r.top) * H / (r.height || H)]; };
        cv.addEventListener("pointerdown", e => { prev = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
        cv.addEventListener("pointermove", e => { if (!prev) return; const p = pos(e); g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(p[0], p[1]); g.stroke(); ink += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; upd(); });
        const up = () => { prev = null; };
        cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("pointerleave", up);
        upd(); parts.push(cv, meter, done);
      } else if (!msg) parts.push(el("p", null, L("추운 날이나 비 오는 날 시내버스를 타면 창에 김이 서려요.", "On cold or rainy days, city bus windows fog up.")));
      if (S.list.length) {
        parts.push(el("p", "sub", L(`내가 남긴 그림 ${S.n}장, 낯선 사람의 답 ${S.replies}개`, `${S.n} doodles left, ${S.replies} replies from strangers`)));
        const wrap = el("div"); wrap.id = "fogdoodle-list"; for (const it of S.list) wrap.append(thumb(it)); parts.push(wrap);
      }
      frame(parts);
    }
    K.fogDoodle = { open, offer, save: saveDoodle, list: () => S.list.slice(), get state() { return S; } };
  });
})();
