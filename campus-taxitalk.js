/* campus-taxitalk.js: 🚕 택시 기사님 이야기. 1.5km 넘게 택시를 타고 내리면 열에 넷꼴로 기사님이 대전 이야기를 하나 들려준다.
   답 둘: 맞장구치면 기사님이 한마디 더(XP 15, 이야기 도감), 조용히 있으면 그냥 내린다. 이야기는 대전의 공개된 일반 상식과 지어낸 기사님 사연.
   ?busfast면 나오지 않는다(?taxitalk=1이면 늘). 저장 localStorage "kaist.taxitalk.v1" {heard:{i:1}}
   이벤트 taxiTalk {i}  API KRPG.taxiTalk = {tell(i), heard(), state}  끄기 ?taxitalk=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]taxitalk=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.taxitalk.v1";
  let S = { heard: {} };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  const TALES = [
    [["저기 탑 보여요? 93년 엑스포 때 세운 거예요. 그때 대전 사람들 다 줄 서서 구경했지.", "See that tower? Built for the '93 Expo. Everyone in Daejeon lined up to see it back then."], ["밤에 다리에서 보면 불빛이 강에 비쳐서 두 배로 예뻐요.", "From the bridge at night the lights double in the river."]],
    [["갑천 따라 뛰는 사람들 봐요. 새벽엔 더 많아. 학생도 뛰어 봐요, 머리가 맑아져.", "Look at the runners along the Gapcheon. Even more at dawn. Try it, clears your head."], ["물길 따라 자전거 길도 쭉 이어져 있어요.", "There's a bike path along the river the whole way."]],
    [["대전은 기차가 키운 도시예요. 철길 두 개가 여기서 갈라지거든. 그래서 사람도 물건도 다 지나갔지.", "Daejeon grew up on trains. Two rail lines split here, so people and goods all passed through."], ["역 앞 시장이 그래서 오래됐어요. 기차 시간 맞춰 장이 섰다니까.", "That's why the market by the station is so old. It opened on train schedules."]],
    [["보문산은 대전 사람 뒷동산이에요. 정상에서 보면 시내가 한눈에 다 들어와.", "Bomunsan is Daejeon's backyard hill. From the top you see the whole city."], ["올라갈 땐 힘든데 내려와서 먹는 국수가 기가 막혀요.", "The climb is tough, but the noodles afterward are amazing."]],
    [["유성 온천은 아주 옛날부터 있었대요. 발만 담가도 피로가 풀려. 학생들 시험 끝나면 가 봐요.", "Yuseong's hot springs go way back. Even soaking your feet helps. Go after exams."], ["길가 족욕장은 공짜예요. 수건만 챙기면 돼.", "The roadside foot baths are free. Just bring a towel."]],
    [["이 동네 연구소들, 70년대부터 하나씩 들어섰어요. 그때는 다 논밭이었지.", "These research institutes started arriving in the '70s. It was all rice fields back then."], ["손님 중에 연구원이 많아요. 다들 밤늦게 타.", "Lots of my passengers are researchers. They all ride late."]],
    [["대전 오면 칼국수는 먹어 봐야지. 집마다 국물이 달라요. 나는 멸치 국물파.", "In Daejeon you have to try kalguksu. Every shop's broth differs. I'm team anchovy."], ["줄 서는 집 말고 골목 안쪽 집이 진짜예요.", "Skip the places with lines. The alley spots are the real deal."]],
    [["둔산 쪽엔 관공서가 몰려 있어요. 아침 출근 시간엔 이 길 진짜 막혀.", "Government offices are clustered around Dunsan. This road jams every morning."], ["그 대신 공원이 넓어서 점심때 산책하기 좋아요.", "But the parks are big, nice for a lunch walk."]],
    [["우리 아들도 공대 다녀요. 밤새 과제한다고 전화도 잘 안 받아. 학생도 집에 전화 좀 해요.", "My kid's in engineering too. Pulls all-nighters and never picks up. Call home sometimes, okay?"], ["부모는 '밥 먹었어?' 한마디면 돼요.", "Parents just need to hear 'I ate.'"]],
    [["이 일 이십 년 했는데, 대전은 길이 반듯해서 좋아요. 신도시 쪽은 바둑판이야.", "Twenty years on the job. I like Daejeon's straight roads. The new towns are a grid."], ["대신 원도심은 골목이 꼬불꼬불해서 내비도 헷갈려 해요.", "Old downtown's alleys twist so much even the GPS gets confused."]]
  ];

  K.onBuilt(() => {
    let dlg = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const css = document.createElement("style");
    css.textContent = "#taxitalk{width:min(420px,94vw);border:0;border-radius:16px;padding:16px;background:#fffbe6;color:#3a3010}#taxitalk h3{margin:0 0 8px}" +
      "#taxitalk .say{background:#fff1b8;border-radius:10px;padding:10px 12px;margin:6px 0;line-height:1.5}#taxitalk .sub{font-size:13px;color:#7a6a30}" +
      "#taxitalk button{display:block;width:100%;text-align:left;font:inherit;color:#3a3010!important;padding:8px 10px;border-radius:10px;border:1px solid #e0cf7a;background:#fff;cursor:pointer;margin:5px 0}";
    document.head.append(css);
    function tell(i) {
      const t = TALES[i]; if (!t) return false;
      if (!dlg) { dlg = el("dialog"); dlg.id = "taxitalk"; document.body.append(dlg); }
      dlg.textContent = "";
      const yes = el("button", null, L("\"정말요? 더 얘기해 주세요\"", "\"Really? Tell me more\"")), no = el("button", null, L("조용히 창밖 보기", "Quietly look out the window"));
      yes.dataset.talk = "1";
      yes.onclick = () => {
        const first = !S.heard[i]; S.heard[i] = 1; save();
        if (first) K.rpg?.addXP?.(15, L("기사님 이야기", "Driver's story"));
        K.emit("taxiTalk", { i });
        dlg.textContent = ""; const c = el("button", null, L("내리기", "Get out")); c.onclick = () => dlg.close();
        dlg.append(el("h3", null, L("🚕 기사님", "🚕 The driver")), el("div", "say", P(t[1])), el("div", "sub", (first ? "+15 XP, " : "") + L(`들은 이야기 ${Object.keys(S.heard).length}/${TALES.length}`, `Stories heard ${Object.keys(S.heard).length}/${TALES.length}`)), c);
      };
      no.onclick = () => dlg.close();
      dlg.append(el("h3", null, L("🚕 기사님", "🚕 The driver")), el("div", "say", P(t[0])), yes, no);
      if (!dlg.open) dlg.showModal();
      return true;
    }
    K.on("taxiRide", e => {
      const force = /[?&]taxitalk=1\b/.test(location.search);
      if (!force && (/[?&]busfast\b/.test(location.search) || (e?.m || 0) < 1500 || Math.random() > .4)) return;
      const left = TALES.map((_, i) => i).filter(i => !S.heard[i]), pool = left.length ? left : TALES.map((_, i) => i);
      const i = pool[Math.floor(Math.random() * pool.length)];
      const go = () => document.querySelector("dialog[open]") ? setTimeout(go, 600) : tell(i);
      setTimeout(go, 900);
    });
    K.taxiTalk = { tell, heard: () => Object.keys(S.heard).length, get state() { return S; } };
  });
})();
