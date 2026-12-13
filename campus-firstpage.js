/* campus-firstpage.js: ✏️ 새 스케치북 첫 장. '스케치하는 학생'(sketcher)과 친한 사이(우정 2단계)가 되고 스물여드레가 지나면, 선배가 "지난 스케치북 마지막 장은 너였으니, 새 스케치북 첫 장은 네가 나를 그려 줘"라고 한다. 한 번만.
   - 캠퍼스 12~18시. 창 안 작은 화면에 손가락이나 마우스로 선배를 그린다. 지우개는 없다(선배가 그랬듯이). 펜 색 둘.
   - 선 길이가 어느 만큼 넘으면 "다 그렸어요". 선배 우정 +5, 가방에 그 그림 한 장(작게 줄여 저장, 선물 가능).
     선이 적으면 "선 몇 개로 날 알아보다니", 많으면 "지우개 없이 이만큼"이라고 다르게 말한다.
   이벤트 firstPage {step: ask|drawn, ink, strokes}  why "firstpage"
   API: KRPG.firstPage = {open(), offer(), finish(ink, strokes, dataUrl), state}  저장 "kaist.firstpage.v1"  끄기 ?firstpage=0, 시험 ?firstpageany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firstpage=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.firstpage.v1", ANY = /[?&]firstpageany=1\b/.test(location.search), WHO = "sketcher", MIN_INK = 300, SIZE = 240;
  let S = { at: -1, done: false, ink: 0, strokes: 0, img: "" };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { S.img = ""; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} } };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("스케치하는 학생", "the sketcher"), emo = () => K.specials?.info?.(WHO)?.emoji || "✏️";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || (h() >= 12 && h() < 18));
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.sketch_firstpage) I.sketch_firstpage = { ic: "🖍️", n: ["새 스케치북 첫 장", "First page of the new sketchbook"], price: 0, buff: 10, d: ["내가 지우개 없이 그린 선배 얼굴. 선배는 원본을 가졌고 나는 복사본을 가졌다. 보고 있으면 10분 동안 XP +10%.", "Your senior's face, drawn by you with no eraser. They kept the original, you got a copy. Looking at it gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"새 스케치북 샀어. 지난번 마지막 장이 너였으니까, 이번 첫 장은 네가 나를 그려 줘. 오후에 캠퍼스에서.\"", "\"Bought a new sketchbook. The last one ended with you, so this one starts with you drawing me. Campus, afternoon.\""));
      K.emit("firstPage", { step: "ask" });
      return true;
    }
    function finish(ink, strokes, url) {
      if (!can() || !(ink >= MIN_INK) || !(strokes >= 1)) return null;
      S.done = true; S.ink = Math.round(ink); S.strokes = strokes | 0; S.img = typeof url === "string" && url.length < 60000 ? url : ""; save();
      reg(); K.bag?.add?.("sketch_firstpage", 1);
      K.bonds?.add?.(WHO, 5, "firstpage");
      K.rpg?.addXP?.(45, L("새 스케치북 첫 장", "First page of the new sketchbook"));
      K.life?.add?.("fun", 10); K.clock?.advance?.(40);
      K.emit("firstPage", { step: "drawn", ink: S.ink, strokes: S.strokes });
      return { ink: S.ink, strokes: S.strokes, few: S.strokes <= 6 };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 28 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "✏️", color: "#c2703d", t: L("새 스케치북 첫 장 그리기", "Draw the first page of the new sketchbook"), m: L("캠퍼스 12~18시, 지우개 없이", "On campus 12:00-18:00, no eraser"), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "firstpage"; document.body.append(dialog); }
      const parts = [el("h2", null, L("✏️ 새 스케치북 첫 장", "✏️ First page of the new sketchbook"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) {
        parts.push(el("p", null, L(`선 ${S.strokes}개로 그린 선배 얼굴이 새 스케치북 첫 장에 있어요.`, `Your senior's face, in ${S.strokes} strokes, sits on the first page of the new sketchbook.`)));
        if (S.img) { const im = el("img"); im.src = S.img; im.alt = ""; im.style.cssText = "width:160px;height:160px;border-radius:6px;background:#fdf8ee;display:block"; parts.push(im); }
        return fin();
      }
      if (!active()) { parts.push(el("p", null, L("스케치하는 선배와 더 친해지면 그림 부탁을 받을지도 몰라요.", "Get closer to the sketcher and they may ask you for a drawing."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("캠퍼스에서 12~18시에 그려요.", "Draw on campus, 12:00-18:00."))); return fin(); }
      parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"가만히 있을게. 잘 그리려고 하지 마. 지우개는 없어.\"", "\"I'll hold still. Don't try to draw well. No eraser.\"")}`));
      const cv = el("canvas"); cv.id = "firstpage-canvas"; cv.width = SIZE; cv.height = SIZE;
      cv.style.cssText = `width:${SIZE}px;height:${SIZE}px;max-width:100%;background:#fdf8ee;border-radius:6px;touch-action:none;display:block;margin:6px 0;cursor:crosshair`;
      const g = cv.getContext("2d"); g.fillStyle = "#fdf8ee"; g.fillRect(0, 0, SIZE, SIZE); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 2.5;
      let color = "#2b2b2b", ink = 0, strokes = 0, prev = null;
      const meter = el("p", "sub"); meter.id = "firstpage-ink";
      const done = btn(L("✅ 다 그렸어요", "✅ Done"), () => {
        let url = ""; try { const t = document.createElement("canvas"); t.width = t.height = 120; t.getContext("2d").drawImage(cv, 0, 0, 120, 120); url = t.toDataURL("image/jpeg", 0.7); } catch (e) {}
        const r = finish(ink, strokes, url); if (!r) return;
        const p = el("div"); p.id = "firstpage-done";
        const im = el("img"); im.src = url; im.alt = ""; im.style.cssText = "width:120px;height:120px;border-radius:6px;display:block";
        p.append(im, el("p", "say", `${emo()} ${nm()}: ${r.few ? L("\"선 몇 개로 날 알아보게 그리다니. 나보다 낫다.\"", "\"A few lines and it's clearly me. Better than mine.\"") : L("\"지우개 없이 이만큼이나. 한 줄도 버린 게 없네.\"", "\"All that without an eraser. Not one line wasted.\"")}`), el("p", "sub", L("선배가 원본을 갖고, 복사본을 가방에 넣어 줬어요.", "Your senior kept the original and put a copy in your bag.")));
        open(p);
      });
      done.id = "firstpage-done-btn"; done.disabled = true;
      const upd = () => { meter.textContent = L(`선 ${strokes}개`, `${strokes} strokes`) + (ink < MIN_INK ? L(", 조금만 더", ", a little more") : ""); done.disabled = ink < MIN_INK; };
      const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * SIZE / (r.width || SIZE), (e.clientY - r.top) * SIZE / (r.height || SIZE)]; };
      cv.addEventListener("pointerdown", e => { prev = pos(e); strokes++; try { cv.setPointerCapture(e.pointerId); } catch (_) {} upd(); e.preventDefault(); });
      cv.addEventListener("pointermove", e => { if (!prev) return; const p = pos(e); g.strokeStyle = color; g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(p[0], p[1]); g.stroke(); ink += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; upd(); });
      const up = () => { prev = null; };
      cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("pointerleave", up);
      const pens = el("div"); pens.style.cssText = "display:flex;gap:6px";
      for (const [c, n] of [["#2b2b2b", L("✒️ 먹색", "✒️ Ink")], ["#c2703d", L("🖍️ 갈색", "🖍️ Sepia")]]) { const b = btn(n, () => { color = c; }); b.dataset.pen = c; pens.append(b); }
      upd(); parts.push(cv, pens, meter, done);
      fin();
    }
    K.firstPage = { open, offer, finish, get state() { return S; } };
  });
})();
