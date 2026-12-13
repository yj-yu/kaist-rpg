/* campus-blend.js: ☕ 내 이름 블렌드. '바리스타 지망 박사과정'(barista)과 친한 사이(우정 2단계)가 되고 스무 날이 지나면, 선배가 내 이름으로 블렌드를 만들고 있다며 맛을 봐 달라고 한다. 한 번만.
   - 시음 세 번: 두 잔 가운데 더 좋은 쪽을 고른다(산미와 고소함, 가벼움과 묵직함, 깔끔한 끝과 단 끝). 고른 대로 블렌드 성격이 정해진다.
   - 이름 셋 가운데 하나를 고르면 완성: 선배 우정 +5, 가방에 원두 한 봉지(선물 가능).
   - 그 뒤로는 이레에 한 번 캠퍼스에서 선배가 그 블렌드 한 잔을 내려 준다(기운 +15, 우정 +1). why "blend".
   - 친구 스토리의 "네 이름으로 블렌드 하나 만들었어"를 잇는다.
   이벤트 blend {step: ask|made|cup, taste, name}
   API: KRPG.blend = {open(), offer(), make(picks, name), cup(), names(picks), state}  저장 "kaist.blend.v1"  끄기 ?blend=0, 시험 ?blendany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]blend=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.blend.v1", ANY = /[?&]blendany=1\b/.test(location.search), WHO = "barista";
  // 시음 세 번: [왼쪽, 오른쪽], 각 [아이콘, 맛, 성격 낱말]
  const ROUNDS = [
    [["🍋", ["밝은 산미", "Bright acidity"], ["상큼한", "zesty"]], ["🥜", ["고소한 견과 향", "Nutty and toasty"], ["고소한", "nutty"]]],
    [["🍃", ["가볍고 맑은 몸", "Light, clear body"], ["맑은", "clear"]], ["🪵", ["묵직하고 진한 몸", "Heavy, rich body"], ["진한", "bold"]]],
    [["💧", ["깔끔하게 끝남", "Clean finish"], ["깔끔한", "crisp"]], ["🍯", ["달게 남는 끝", "Sweet lingering finish"], ["달큰한", "honeyed"]]]
  ];
  let S = { at: -1, made: false, picks: [], name: "", week: -1, cups: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, week = () => Math.floor(d() / 7);
    const nm = () => K.specials?.info?.(WHO)?.name || L("바리스타 지망 박사과정", "the barista PhD"), emo = () => K.specials?.info?.(WHO)?.emoji || "☕";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    // 이름 후보: 성격 낱말 둘 + 캠퍼스 낱말
    const names = picks => {
      const w = picks.map((p, i) => ROUNDS[i][p][2]);
      return [
        [`${w[0][0]} 새벽 연구실`, `${w[0][1][0].toUpperCase() + w[0][1].slice(1)} Dawn Lab`],
        [`${w[2][0]} 거위 연못`, `${w[2][1][0].toUpperCase() + w[2][1].slice(1)} Goose Pond`],
        [`${w[1][0]} 마감 전날`, `${w[1][1][0].toUpperCase() + w[1][1].slice(1)} Night Before Deadline`]
      ];
    };
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.made && !I.blend_beans) I.blend_beans = { ic: "☕", n: [`원두 '${S.name.split("|")[0]}'`, `Beans: "${S.name.split("|")[1] || S.name}"`], price: 0, buff: 10, d: ["바리스타 선배가 내 취향으로 섞어 준 원두 한 봉지. 향만 맡아도 10분 동안 XP +10%.", "A bag of beans your barista senior blended to your taste. Just the smell gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    const active = () => S.at >= 0;
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save(); K.emit("blend", { step: "ask" });
      return true;
    }
    function make(picks, ni) {
      if (!active() || S.made || !Array.isArray(picks) || picks.length !== 3 || picks.some(p => p !== 0 && p !== 1)) return null;
      const nmz = names(picks)[ni]; if (!nmz) return null;
      S.made = true; S.picks = picks; S.name = `${nmz[0]}|${nmz[1]}`; S.week = week(); save();
      reg(); K.bag?.add?.("blend_beans", 1);
      K.bonds?.add?.(WHO, 5, "blend");
      K.rpg?.addXP?.(40, L("내 이름 블렌드", "My own blend"));
      K.emit("blend", { step: "made", taste: picks, name: nmz });
      return { name: nmz };
    }
    function cup() {
      if (!S.made || S.week === week() || !ready() || !onCampus()) return null;
      S.week = week(); S.cups++; save();
      K.life?.add?.("energy", 15);
      K.bonds?.add?.(WHO, 1, "blend");
      K.emit("blend", { step: "cup" });
      return { cups: S.cups };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 20 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      if (offer()) open();
    });
    const label = () => L(S.name.split("|")[0], S.name.split("|")[1] || S.name);
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      if (!S.made) return { ic: "☕", color: "#7f5539", t: L("내 이름 블렌드 시음", "Taste my own blend"), m: L(`${jo(nm(), "과", "와")} 시음 세 번`, `Three tastings with ${nm()}`), go: () => open() };
      if (S.week !== week() && ready()) return { ic: "☕", color: "#7f5539", t: L(`'${label()}' 한 잔`, `A cup of "${label()}"`), m: L("이번 주 선배가 내려 줌, 캠퍼스에서", "Your senior brews one this week, on campus"), go: onCampus() ? () => open() : undefined, later: true };
      return null;
    });
    let dialog = null, picks = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "blend"; document.body.append(dialog); }
      const parts = [el("h2", null, L("☕ 내 이름 블렌드", "☕ My own blend"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (!active()) { parts.push(el("p", null, L("바리스타 선배와 더 친해지면 맛볼 게 생길지도 몰라요.", "Get closer to the barista senior and there may be something to taste."))); return fin(); }
      if (S.made) {
        parts.push(el("p", "sub", L(`블렌드 '${label()}', 지금까지 ${S.cups}잔`, `Blend "${label()}", ${S.cups} cups so far`)));
        if (S.week !== week() && ready() && onCampus()) { const b = btn(L("☕ 이번 주 한 잔 받기", "☕ Get this week's cup"), () => { const r = cup(); if (!r) return open(); open(el("p", "say", `${emo()} ${nm()}: ${L("\"오늘 건 조금 더 볶았어. 네 하루에 맞춰서.\"", "\"Roasted this batch a bit darker. To match your day.\"")}`)); }); b.id = "blend-cup"; parts.push(b); }
        else parts.push(el("p", null, L("이번 주 한 잔은 마셨어요. 다음 주에 또.", "You've had this week's cup. Next week again.")));
        return fin();
      }
      if (!picks) {
        parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"원두 고를 때마다 네 생각이 나서, 아예 네 블렌드를 만들고 있어. 맛 좀 봐 줄래? 두 잔 중에 더 좋은 쪽만 골라 줘.\"", "\"Every time I pick beans I think of you, so I'm making your blend. Taste for me? Just pick the better of two cups.\"")}`));
        const b = btn(L("☕ 시음 시작", "☕ Start tasting"), () => { picks = []; open(); }); b.id = "blend-start"; parts.push(b);
        return fin();
      }
      if (picks.length < 3) {
        const R = ROUNDS[picks.length];
        parts.push(el("p", "sub", L(`시음 ${picks.length + 1}/3`, `Tasting ${picks.length + 1}/3`)));
        R.forEach((c, i) => { const b = btn(`${c[0]} ${P(c[1])}`, () => { picks = [...picks, i]; open(); }); b.dataset.cup = i; parts.push(b); });
        return fin();
      }
      parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"좋아, 네 입맛 알겠다. 이름은 네가 정해.\"", "\"Got it, I know your taste now. You name it.\"")}`));
      names(picks).forEach((n, i) => { const b = btn(`🏷️ ${L(n[0], n[1])}`, () => {
        const ps = picks; picks = null; const r = make(ps, i); if (!r) return open();
        const p = el("div"); p.id = "blend-done";
        p.append(el("p", "say", `${emo()} ${nm()}: ${L(`"'${r.name[0]}'. 원두 봉지에 네 이름도 작게 써 둘게."`, `"\\"${r.name[1]}.\\" I'll write your name small on the bag too."`)}`), el("p", "sub", L("가방에 원두 한 봉지가 들어갔어요. 이레에 한 번 선배가 이 블렌드를 내려 줘요.", "A bag of beans is in your bag. Once a week your senior will brew this blend for you.")));
        open(p);
      }); b.dataset.name = i; parts.push(b); });
      fin();
    }
    K.blend = { open, offer, make, cup, names, get state() { return S; } };
  });
})();
