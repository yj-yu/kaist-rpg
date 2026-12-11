/* campus-birthdays.js: 🎂 특수 인물 생일
   만난 특수 인물마다 학기(게임 28일) 안에 생일이 하루씩 있다. 생일 당일 선물하면 우정 +20을 더 얹고,
   처음 축하하면 XP도 준다. 목표판에는 오늘 생일이거나 내일 생일인 사람을 알린다.
   저장 localStorage "kaist.birthdays.v1" {wished:{id:day}}
   이벤트 birthdayWish {id}
   API KRPG.birthdays = {dayOf(id), today(), soon(), wish(id), state}  끄기 ?birthdays=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]birthdays=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.birthdays.v1";
  let S = { wished: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const LEN = 28;

  K.onBuilt(() => {
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const dayOf = id => hash(id) % LEN;
    const met = () => (K.specials?.list?.() || []).filter(n => n.met).map(n => n.id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const today = () => met().filter(id => dayOf(id) === day() % LEN);
    const soon = () => met().filter(id => dayOf(id) === (day() + 1) % LEN);
    function wish(id) {
      if (dayOf(id) !== day() % LEN || S.wished[id] === day()) return false;
      S.wished[id] = day(); save();
      K.bonds?.add?.(id, 20, "birthday");
      K.rpg?.addXP?.(40, L("생일 축하", "Birthday"));
      K.emit("birthdayWish", { id });
      K.toast?.("🎂 " + L(`${nm(id)}: "기억해 줬어? 진짜 고마워!" 우정 +20 더, +40 XP`, `${nm(id)}: "You remembered? Thank you so much!" +20 more friendship, +40 XP`), true);
      K.refreshGoals?.(); return true;
    }
    K.on("bondGift", e => { if (e?.id) wish(e.id); });
    // 생일인 사람과 이야기하면 먼저 알려 준다
    K.on("specialTalk", e => {
      const id = e?.id; if (!id || dayOf(id) !== day() % LEN || S.wished[id] === day()) return;
      setTimeout(() => K.toast?.("🎂 " + L(`오늘은 ${nm(id)}의 생일이에요. 선물을 건네 보세요.`, `It's ${nm(id)}'s birthday today. Try giving a gift.`)), 600);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const t = today().filter(id => S.wished[id] !== day()), s = soon();
      if (!t.length && !s.length) return null;
      const id = t[0] || s[0], info = K.specials?.info?.(id), at = info?.at;
      return { ic: "🎂", color: "#e07aa0", t: t.length ? L(`오늘 ${nm(id)} 생일`, `${nm(id)}'s birthday today`) : L(`내일 ${nm(id)} 생일`, `${nm(id)}'s birthday tomorrow`), m: t.length ? L("선물을 건네면 우정이 크게 올라요", "A gift today counts extra") : L("선물 살 돈을 챙겨 둬요", "Save up for a gift"), ...(at ? { x: at.x, z: at.z, place: info.name } : {}) };
    });
    K.birthdays = { dayOf, today, soon, wish, get state() { return S; } };
  });
})();
