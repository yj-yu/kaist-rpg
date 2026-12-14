/* campus-journal.js: 📔 나의 KAIST 기록. 흩어진 놀거리의 진행을 한 장에 모아 보여 주고, 각 항목에서 그 창을 바로 연다.
   읽기만 한다(각 모듈의 state, list를 본다). 저장 없음.  API: KRPG.journal = {open, rows()}  끄기: ?journal=0 */
(function () {
  "use strict";
  if (/[?&]journal=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  K.onBuilt(function () {
    const n = o => Object.keys(o || {}).length;
    function rows() {
      const out = [];
      const sp = K.specials; if (sp?.list) { const l = sp.list(); out.push(["⭐", L("특수 인물", "Special people"), L(`만남 ${l.filter(x => x.met).length}/${l.length}, 부탁 ${l.filter(x => x.done).length}/${l.length}`, `Met ${l.filter(x => x.met).length}/${l.length}, requests ${l.filter(x => x.done).length}/${l.length}`), () => sp.book?.()]); }
      const r = K.role; if (r?.id) { const k = r.step() || 0, t = r.total?.() || 15; out.push(["🎭", L("역할 이야기", "Role story"), `${Math.min(k, t)}/${t}`, () => r.open?.()]); }
      else if (r) out.push(["🎭", L("역할 이야기", "Role story"), L("아직 역할을 고르지 않음", "No role chosen yet"), () => r.open?.()]);
      const f = K.fishing; if (f?.state) { const best = Math.max(0, ...Object.values(f.state.dex).map(e => e.best || 0)); out.push(["🎣", L("낚시 도감", "Fishing log"), L(`${n(f.state.dex)}/${f.CATCH.length}종, 가장 큰 것 ${best}cm`, `${n(f.state.dex)}/${f.CATCH.length} kinds, biggest ${best}cm`), () => f.open()]); }
      const g = K.legends; if (g?.list) { const l = g.list(); out.push(["👻", L("캠퍼스 괴담", "Campus legends"), `${l.filter(x => x.found).length}/${l.length}`, () => g.book()]); }
      const st = K.stargaze; if (st?.state) out.push(["🔭", L("별자리", "Constellations"), `${n(st.state.seen)}/${st.CONSTS.length}`, () => st.open()]);
      const score = K.photoContest?.weeklyScore();
      if (score != null) out.push(["📸", L("사진 공모전 (이번 주)", "Photo contest (this week)"), `${score}/300`, () => K.photoContest.open()]);
      const bingo = K.bingo?.weeklyProgress();
      if (bingo) out.push(["🎯", L("캠퍼스 빙고 (이번 주)", "Campus bingo (this week)"), L(`${bingo.marked}/9칸, ${bingo.lines}줄`, `${bingo.marked}/9, ${bingo.lines} lines`), () => K.bingo.open()]);
      const ch = K.cluehunt?.state; if (ch) out.push(["🗺️", L("보물찾기", "Treasure hunt"), L(`끝낸 주 ${ch.weeks | 0}, 이번 주 ${ch.done ? "완료" : (ch.step | 0) + "/5"}`, `Weeks done ${ch.weeks | 0}, this week ${ch.done ? "done" : (ch.step | 0) + "/5"}`), () => K.cluehunt.open()]);
      const lf = K.lostfound?.state; if (lf) out.push(["🧺", L("분실물", "Lost items"), L(`지금까지 돌려준 것 ${lf.total | 0}개`, `Returned so far: ${lf.total | 0}`), null]);
      const cp = K.fishing?.cup?.(); if (cp) out.push(["🏆", L("월척 대회 (이번 주)", "Big fish cup (this week)"), cp.best ? cp.best + "cm" : L("기록 없음", "No record"), () => K.fishing.open()]);
      const qk = K.quirks; if (qk) { const l = qk.list(); out.push(["🙃", L("딴짓 도감", "Quirk log"), `${l.filter(x => x.got).length}/${l.length}`, () => qk.open()]); }
      const my = K.mystery; if (my) { const s = my.state; out.push(["🔎", L("캠퍼스 사건", "Campus case"), s.solved ? L("이번 주 해결", "Solved this week") : `${Object.keys(s.clues).length}/3`, () => my.open()]); }
      const sm = K.semester; if (sm) { const s = sm.state; out.push(["🎫", L("학기 도장판", "Semester card"), L(`${s.tier}단계, 칭호 ${s.titles.length}개`, `Tier ${s.tier}, ${s.titles.length} titles`), () => sm.open()]); }
      const tt = K.titles; if (tt) { const l = tt.list(); out.push(["🏷️", L("칭호 도감", "Titles"), `${l.filter(x => x.got).length}/${l.length}`, () => tt.open()]); }
      const aw = K.askway?.state; if (aw) out.push(["❓", L("길 안내", "Directions given"), L(`맞힌 것 ${aw.right | 0}/${aw.total | 0}`, `Correct ${aw.right | 0}/${aw.total | 0}`), null]);
      const lg = K.labgames; if (lg) out.push(["🧑‍🔬", L("연구실 놀이", "Lab games"), L(`도장 ${Object.keys(lg.state.stamp).length}/5`, `Stamps ${Object.keys(lg.state.stamp).length}/5`), () => lg.open()]);
      const sk = K.skills; if (sk) out.push(["📊", L("능력치", "Stats"), ["int", "str", "cha", "art"].map(k => sk.STATS[k][0] + sk.statLv(k)).join(" ") + L(`, 스킬 ${Object.keys(sk.state.learned).length}/12`, `, skills ${Object.keys(sk.state.learned).length}/12`), () => sk.open()]);
      const rg = K.regulars; if (rg) { const l = rg.list(); out.push(["🧑‍🤝‍🧑", L("단골 얼굴", "Regular faces"), L(`아는 얼굴 ${l.filter(i => rg.level(i) >= 2).length}, 단골 친구 ${l.filter(i => rg.level(i) >= 3).length}`, `Acquaintances ${l.filter(i => rg.level(i) >= 2).length}, regular friends ${l.filter(i => rg.level(i) >= 3).length}`), () => rg.open("faces")]); }
      const bg = K.bag; if (bg) out.push(["🎒", L("가방과 기념품", "Bag and souvenirs"), L(`장비 ${Object.keys(bg.state.eq).length}/3, 기념품 ${Object.keys(bg.state.souv).length}/12`, `Gear ${Object.keys(bg.state.eq).length}/3, souvenirs ${Object.keys(bg.state.souv).length}/12`), () => bg.open()]);
      const tf = K.townfolk; if (tf?.list?.().length) { const st = tf.state.st, l = tf.list(); out.push(["🏘️", L("동네 이웃", "Neighbors"), L(`만남 ${l.filter(f => st[f.id]).length}/${l.length}, 도움 ${l.filter(f => st[f.id] === 3).length}`, `Met ${l.filter(f => st[f.id]).length}/${l.length}, helped ${l.filter(f => st[f.id] === 3).length}`), () => tf.open()]); }
      const rv = K.rival?.state; if (rv && rv.w + rv.l) out.push(["😼", L("라이벌 한결", "Rival Hangyeol"), L(`${rv.w}승 ${rv.l}패${rv.friend ? ", 친구" : ""}`, `${rv.w}W ${rv.l}L${rv.friend ? ", friends" : ""}`), null]);
      const sh = K.shops?.state; if (sh?.n) out.push(["🏪", L("동네 가게", "Local shops"), L(`들어가 본 가게 ${sh.n}곳`, `${sh.n} shops visited`), null]);
      const bk = K.bikeRide?.state; if (bk?.rides) out.push(["🚲", L("공공자전거", "Bike share"), L(`${bk.rides}번, ${(bk.m / 1000).toFixed(1)}km`, `${bk.rides} rides, ${(bk.m / 1000).toFixed(1)} km`), null]);
      const myLife = K.life; if (myLife) out.push(["🙂", L("나의 생활", "My life"), L(`일기 ${myLife.state.diary.length}줄`, `${myLife.state.diary.length} diary lines`), () => myLife.open()]);
      const tx = K.taxi?.state; if (tx && (tx.rides || tx.jobs)) out.push(["🚕", L("택시", "Taxi"), L(`탄 횟수 ${tx.rides}, 운행 ${tx.jobs}번`, `${tx.rides} rides, ${tx.jobs} fares driven`), () => K.taxi.open()]);
      const vw = K.views; if (vw) out.push(["🏔️", L("전망 도장", "View stamps"), `${Object.keys(vw.state.got).length}/${vw.list().length}`, () => vw.open()]);
      const tourS = K.tours?.state; if (tourS) out.push(["🎫", L("투어와 맛 지도", "Tours and food"), L(`완주 ${Object.keys(tourS.done).length}/${K.tours.TOURS.length}, 맛 도장 ${Object.keys(tourS.food).length}/12`, `Tours ${Object.keys(tourS.done).length}/${K.tours.TOURS.length}, food ${Object.keys(tourS.food).length}/12`), () => K.tours.open()]);
      const tp = K.trips; if (tp) out.push(["🧳", L("이동 기록", "Trips"), L(`${(tp.total() / 1000).toFixed(1)}km, 교통 패스 ${Object.keys(tp.state.pass).length}/5`, `${(tp.total() / 1000).toFixed(1)} km, pass ${Object.keys(tp.state.pass).length}/5`), () => tp.open()]);
      const txtS = K.texts?.state; if (txtS) out.push(["💌", L("문자", "Texts"), L(`받은 ${txtS.sent}통, 답장 ${txtS.replied}, 들어준 부탁 ${txtS.helped}`, `${txtS.sent} received, ${txtS.replied} replies, ${txtS.helped} favors`), () => K.texts.open()]);
      const exS = K.exams; if (exS) out.push(["📝", L("시험", "Exams"), exS.gpa() == null ? L("아직 본 시험 없음", "No exams yet") : L(`평점 ${exS.gpa()}, ${exS.state.grades.length}과목`, `GPA ${exS.gpa()}, ${exS.state.grades.length} exams`), null]);
      const clS = K.clubs?.state; if (clS) out.push(["🎪", L("동아리", "Clubs"), Object.keys(clS.in).length ? Object.keys(clS.in).map(id => { const c = K.clubs.list().find(x => x.id === id); return c ? L(c.n, c.en) + " " + clS.in[id].rep : id; }).join(", ") : L("아직 없음", "None yet"), () => K.clubs.open()]);
      const rmS = K.roommate?.state; if (rmS) out.push(["🛏️", L("룸메이트", "Roommate"), L(`신뢰 ${rmS.trust}, 이야기 ${rmS.log.length}/5`, `Trust ${rmS.trust}, story ${rmS.log.length}/5`), () => K.roommate.open()]);
      const fsS = K.friendStories; if (fsS) out.push(["💛", L("절친 기념품", "Best friend keepsakes"), L(`${fsS.seen().length}/25`, `${fsS.seen().length}/25`), () => fsS.open()]);
      const hg = K.hangouts?.state; if (hg?.met) out.push(["📅", L("약속", "Hangouts"), L(`지킨 약속 ${hg.met}번`, `${hg.met} kept`), null]);
      const bd = K.bonds; if (bd && K.specials?.state) { const ids = Object.keys(K.specials.state.met || {}); out.push(["🤝", L("인맥", "Network"), L(`친한 사이 ${ids.filter(i => bd.level(i) >= 1).length}, 절친 ${ids.filter(i => bd.level(i) >= 3).length}`, `Friends ${ids.filter(i => bd.level(i) >= 1).length}, best ${ids.filter(i => bd.level(i) >= 3).length}`), () => bd.open()]); }
      const ms = K.mainstory; if (ms) out.push(["🌟", L("메인 이야기", "Main story"), `${Object.keys(ms.state.done).length}/6`, () => ms.open()]);
      const bo = K.board; if (bo) out.push(["📋", L("의뢰 게시판", "Request board"), L(`해결 ${bo.state.total}건, 진행 ${bo.state.taken.length}`, `${bo.state.total} done, ${bo.state.taken.length} active`), () => bo.open()]);
      const og = K.outings; if (og) out.push(["🗺️", L("나들이 이야기", "Outings"), `${Object.keys(og.state.done).length}/${og.list().length || 8}`, () => og.open()]);
      const tr = K.transit; if (tr) out.push(["🚌", L("대전 동네", "Daejeon neighborhoods"), L(`${Object.keys(tr.state.seen).length}/12곳, 지갑 ${K.wallet ? K.wallet.won(K.wallet.balance()) : "-"}`, `${Object.keys(tr.state.seen).length}/12, wallet ${K.wallet ? K.wallet.won(K.wallet.balance()) : "-"}`), () => tr.open()]);
      const gg = K.gigs?.state; if (gg) out.push(["💼", L("캠퍼스 알바", "Campus jobs"), L(`${gg.cnt | 0}번, ${(gg.total | 0).toLocaleString()}원`, `${gg.cnt | 0} shifts, ₩${(gg.total | 0).toLocaleString()}`), () => K.gigs.open()]);
      const rpj = K.reputation; if (rpj) { const nx = rpj.next(); out.push(["🏅", L("캠퍼스 평판", "Campus reputation"), rpj.label() + ` (${rpj.score()}${nx != null ? "/" + nx : ""})` + (rpj.perk() ? ", " + rpj.perk() : ""), null]); }
      const crj = K.courier?.state; if (crj?.total) out.push(["📦", L("시내 배달", "City deliveries"), L(`${crj.total}건, ${(crj.won | 0).toLocaleString()}원`, `${crj.total} jobs, ₩${(crj.won | 0).toLocaleString()}`), null]);
      const escj = K.escape?.state; if (escj?.runs) out.push(["🗝️", L("방탈출 미궁", "Escape maze"), L(`탈출 ${escj.outs}/${escj.runs}, 최고 단서 ${escj.best}`, `Escaped ${escj.outs}/${escj.runs}, best ${escj.best} clues`), () => K.escape.open()]);
      const tpj2 = K.transitPoints?.state; if (tpj2?.total) out.push(["🎟️", L("대중교통 마일리지", "Transit mileage"), L(`지금 ${tpj2.pts}점, 모은 것 ${tpj2.total}점`, `${tpj2.pts} pts now, ${tpj2.total} earned`), null]);
      const tsj = K.tashu?.state; if (tsj?.n) out.push(["🚲", L("타슈", "Tashu bikes"), L(`${tsj.n}번, ${tsj.km}km, 길 ${Object.keys(tsj.routes).length}개`, `${tsj.n} rides, ${tsj.km} km, ${Object.keys(tsj.routes).length} routes`), null]);
      const urj = K.urp?.state; if (urj && (urj.cur || urj.letters)) out.push(["🔬", L("학부연구생", "Undergrad research"), urj.cur ? L(`${K.urp.LABS[urj.cur.lab].n[0]} 출근 ${urj.cur.n}/8`, `${K.urp.LABS[urj.cur.lab].n[1]} shift ${urj.cur.n}/8`) : L(`추천서 ${urj.letters}장`, `${urj.letters} recommendation letters`), null]);
      const sgj = K.studyGroup?.state; if (sgj?.total) out.push(["📖", L("스터디 모임", "Study groups"), L(`${sgj.total}번, 쌓인 집중력 +${sgj.buf}`, `${sgj.total} sessions, stored focus +${sgj.buf}`), null]);
      const pkj = K.peaks?.stamps?.(); if (pkj && Object.values(pkj).some(Boolean)) out.push(["🏔️", L("대전 산 도장", "Daejeon summit stamps"), `${Object.values(pkj).filter(Boolean).length}/6`, () => K.peaks.open()]);
      const dlj = K.dialect?.state; if (dlj && Object.keys(dlj.heard).length) out.push(["📗", L("충청 말 수첩", "Local speech notebook"), L(`들은 말 ${Object.keys(dlj.heard).length}, 익힌 말 ${K.dialect.known().length}`, `heard ${Object.keys(dlj.heard).length}, learned ${K.dialect.known().length}`), () => K.dialect.open()]);
      const ggj = K.geiger?.state; if (ggj?.n) out.push(["📟", L("계수기 실습", "Geiger counter lab"), L(`${ggj.n}번, 별 ${ggj.stars}개`, `${ggj.n} labs, ${ggj.stars} stars`), null]);
      const wfj = K.waterFilter?.state; if (wfj?.n) out.push(["🪣", L("물 거르기 실습", "Water filter lab"), L(`${wfj.n}번, 별 ${wfj.stars}개`, `${wfj.n} labs, ${wfj.stars} stars`), null]);
      const pksj = K.pancakeSort?.state; if (pksj?.n) out.push(["🔃", L("팬케이크 정렬의 밤", "Pancake sorting night"), L(`${pksj.n}번, 별 ${pksj.stars}개`, `${pksj.n} nights, ${pksj.stars} stars`), null]);
      const titj = K.titration?.state; if (titj?.n) out.push(["⚗️", L("화학과 열린 실험실", "Chemistry open lab"), L(`${titj.n}번, 만점 ${titj.perfect}번`, `${titj.n} times, ${titj.perfect} perfect`), null]);
      const wrkj = K.waterRocket?.state; if (wrkj?.n) out.push(["💦", L("물로켓 대회", "Water rocket contest"), L(`${wrkj.n}번, 명중 ${wrkj.hits}번, 한가운데 ${wrkj.bulls}번`, `${wrkj.n} times, ${wrkj.hits} hits, ${wrkj.bulls} bullseyes`), null]);
      const ledj = K.ledBadge?.state; if (ledj?.n) out.push(["🔋", L("납땜의 밤", "Soldering night"), L(`${ledj.n}번, 만점 ${ledj.perfect}번`, `${ledj.n} nights, ${ledj.perfect} perfect`), null]);
      const pbrj = K.paperBridge?.state; if (pbrj?.n) out.push(["🌉", L("종이 다리 대회", "Paper bridge contest"), L(`${pbrj.n}번, 우승 ${pbrj.wins}번, 최고 ${pbrj.best}kg`, `${pbrj.n} times, ${pbrj.wins} wins, best ${pbrj.best} kg`), null]);
      const egdj = K.eggDrop?.state; if (egdj?.n) out.push(["🪂", L("달걀 낙하 대회", "Egg drop contest"), L(`${egdj.n}번, 1등 ${egdj.wins}번`, `${egdj.n} contests, ${egdj.wins} wins`), null]);
      const tfxj = K.tashuFix?.state; if (tfxj?.n) out.push(["🛻", L("타슈 재배치 알바", "Bike rebalancing shift"), L(`${tfxj.n}번, 다 맞춘 날 ${tfxj.perfect}번`, `${tfxj.n} shifts, ${tfxj.perfect} perfect`), null]);
      const blnj = K.busLine?.state; if (blnj && Object.keys(blnj.got).length) out.push(["🚏", L("버스 노선 수첩", "Bus line notebook"), L(`${Object.keys(blnj.got).length}/78 노선`, `${Object.keys(blnj.got).length}/78 lines`), null]);
      const jgj = K.jegi?.state; if (jgj?.n) out.push(["🎐", L("공원 제기차기", "Jegi in the park"), L(`${jgj.n}번, 최고 ${jgj.best}점`, `${jgj.n} times, best ${jgj.best}`), null]);
      const vlsj = K.volleyScore?.state; if (vlsj?.n) out.push(["🔢", L("동네 배구 기록원", "Volleyball scorer"), L(`${vlsj.n}세트, 맞힌 서브 ${vlsj.right}/${vlsj.of}`, `${vlsj.n} sets, ${vlsj.right}/${vlsj.of} serves right`), null]);
      const mdpj = K.midpoint?.state; if (mdpj?.met) out.push(["📌", L("중간에서 만나", "Meet in the middle"), L(`${mdpj.met}번 만남, 딱 중간 ${mdpj.fair}번`, `${mdpj.met} meetups, ${mdpj.fair} right in the middle`), null]);
      const snsj = K.snowShovel?.state; if (snsj?.n) out.push(["🪏", L("비탈 마을 눈 치우기", "Hillside snow clearing"), L(`${snsj.n}번, 봉사 ${snsj.hours}시간`, `${snsj.n} times, ${snsj.hours} volunteer hours`), null]);
      const swpj = K.sweetPotato?.state; if (swpj?.n) out.push(["🍠", L("군고구마 노점", "Sweet potato stall"), L(`${swpj.n}번, ${swpj.total}개 팔았다`, `${swpj.n} nights, ${swpj.total} sold`), null]);
      const hrkj = K.haramKeeper?.state; if (hrkj?.start != null) out.push(["🗝️", L("하람의 열쇠 일지", "Haram's key log"), L(`${Object.keys(hrkj.read || {}).length}/6`, `${Object.keys(hrkj.read || {}).length}/6`), () => K.haramKeeper.open()]);
      const fpj = K.friendPitch?.state; if (fpj?.n) out.push(["📊", L("친구 발표 들어 주기", "Friends' practice talks"), L(`${fpj.n}번, 잘 끝난 발표 ${fpj.good}번`, `${fpj.n} heard, ${fpj.good} went well`), null]);
      const chorj = K.choir?.state; if (chorj?.n) out.push(["🎵", L("동네 합창단", "Neighborhood choir"), L(`연습 ${chorj.n}번, 최고 ${chorj.best}점, 공연 ${chorj.concerts}번`, `${chorj.n} rehearsals, best ${chorj.best}, ${chorj.concerts} concerts`), null]);
      const wdsj = K.woodshop?.state; if (wdsj?.n) out.push(["🪚", L("목공 공방", "Woodshop"), L(`${wdsj.n}번, 한 번에 맞힌 날 ${wdsj.perfect}번`, `${wdsj.n} sessions, ${wdsj.perfect} first-try fits`), null]);
      const jgkj = K.jokgu?.state; if (jgkj?.n) out.push(["🦶", L("학과 족구", "Department jokgu"), L(`${jgkj.n}판 ${jgkj.wins}승`, `${jgkj.n} matches, ${jgkj.wins} wins`), null]);
      const crpj = K.cityReplies?.state; if (crpj?.start != null) out.push(["📬", L("반납함의 답장", "Replies in the return box"), L(`${Object.keys(crpj.read).length}/8통 읽음`, `${Object.keys(crpj.read).length}/8 read`), null]);
      const wbj = K.windowBingo?.state; if (wbj?.total) out.push(["🪟", L("창밖 빙고", "Window bingo"), L(`찍은 칸 ${wbj.total}, 이번 달 줄 ${wbj.lines}/10, 판 완성 ${wbj.full}번`, `${wbj.total} squares, ${wbj.lines}/10 lines this month, ${wbj.full} cards`), null]);
      const wstj = K.waterStation?.state; if (wstj?.n) out.push(["🥤", L("마라톤 급수대", "Marathon water station"), L(`${wstj.n}번, 최고 ${wstj.best}%`, `${wstj.n} races, best ${wstj.best}%`), null]);
      const mgcj = K.magic?.state; if (mgcj?.n) out.push(["🃏", L("카드 마술", "Card magic"), L(`${mgcj.n}번, 맞힌 판 ${mgcj.hits}, 팁 ${mgcj.tips.toLocaleString()}원`, `${mgcj.n} shows, ${mgcj.hits} hits, ₩${mgcj.tips.toLocaleString()} tips`), null]);
      const drnj = K.drone?.state; if (drnj?.n) out.push(["🚁", L("드론 사진", "Drone photos"), L(`${drnj.n}번, 최고 ${drnj.best}점, 사진 ${drnj.photos}장`, `${drnj.n} flights, best ${drnj.best}, ${drnj.photos} photos`), null]);
      const bqj = K.briquette?.state; if (bqj?.n) out.push(["🧱", L("연탄 나눔", "Briquette delivery"), L(`${bqj.n}번, 올린 연탄 ${bqj.total}장`, `${bqj.n} days, ${bqj.total} briquettes`), null]);
      const prmj = K.prompter?.state; if (prmj?.n) out.push(["🎭", L("극단 프롬프터", "Theater prompter"), L(`${prmj.n}번, 완벽한 막 ${prmj.perfect}번`, `${prmj.n} shows, ${prmj.perfect} perfect`), null]);
      const rcfj = K.repairCafe?.state; if (rcfj?.n) out.push(["🛠️", L("수리 카페", "Repair café"), L(`${rcfj.n}번, 고친 물건 ${rcfj.fixed}개`, `${rcfj.n} sessions, ${rcfj.fixed} items fixed`), null]);
      const cswj = K.clothSwap?.state; if (cswj?.n) out.push(["👕", L("옷 바꿔 입기", "Clothing swap"), L(`${cswj.n}번, 옷 찾아 준 손님 ${cswj.happy}명, 데려온 옷 ${cswj.got.length}벌`, `${cswj.n} times, ${cswj.happy} happy guests, ${cswj.got.length} items`), null]);
      const fmcj = K.festMC?.state; if (fmcj?.n) out.push(["🎤", L("축제 사회", "Festival MC"), L(`${fmcj.n}번, 최고 열기 ${fmcj.best}, 전설 ${fmcj.legend}번`, `${fmcj.n} shows, best ${fmcj.best}, ${fmcj.legend} legendary`), null]);
      const sstj = K.seatSave?.state; if (sstj?.n) out.push(["🪑", L("도서관 자리 맡기", "Library seat-saving"), L(`${sstj.n}번, 최고 ${sstj.best}점`, `${sstj.n} times, best ${sstj.best}`), null]);
      const grlj = K.grill?.state; if (grlj?.n) out.push(["🥓", L("고깃집 굽기 담당", "BBQ grill duty"), L(`${grlj.n}번, 최고 점수 ${grlj.best}`, `${grlj.n} times, best score ${grlj.best}`), null]);
      const ctj = K.campusTour?.state; if (ctj?.n) out.push(["🚩", L("캠퍼스 안내 알바", "Campus tour job"), L(`안내 ${ctj.n}번, 최고 ${ctj.best}/7점`, `${ctj.n} tours, best ${ctj.best}/7`), null]);
      const bkpj = K.bikePath?.state; if (bkpj?.n) out.push(["🚲", L("갑천 자전거길", "Gapcheon bike path"), L(`${bkpj.n}번, 가장 빠른 기록 ${bkpj.best}분`, `${bkpj.n} rides, best ${bkpj.best} min`), null]);
      const sgrj = K.seniorGrad?.state; if (sgrj?.n) out.push(["💐", L("선배 졸업식", "Senior graduations"), L(`축하한 선배 ${sgrj.n}명`, `${sgrj.n} seniors celebrated`), null]);
      const ucj = K.urpConf?.state; if (ucj?.n) out.push(["🪧", L("학술대회", "Conferences"), L(`포스터 ${ucj.n}번, 발표상 ${ucj.awards}, 명함 ${ucj.cards}`, `${ucj.n} posters, ${ucj.awards} awards, ${ucj.cards} cards`), null]);
      const frj = K.dormFridge?.state; if (frj?.n) out.push(["🧊", L("공용 냉장고", "Shared fridge"), L(`층 대표 ${frj.n}번, 가장 많이 반긴 이웃 ${frj.best}`, `${frj.n} turns as rep, best ${frj.best} pleased`), null]);
      const rhj = K.routeHearing?.state; if (rhj?.n) out.push(["🚏", L("노선 공청회", "Route hearing"), L(`공청회 ${rhj.n}번, 가장 많이 고친 항목 ${rhj.best}개`, `${rhj.n} hearings, best ${rhj.best} amended`), null]);
      const kcj = K.kioskClass?.state; if (kcj?.n) out.push(["📲", L("키오스크 교실", "Kiosk class"), L(`수업 ${kcj.n}번, 혼자 해내신 분 ${kcj.grads}/5`, `${kcj.n} classes, ${kcj.grads}/5 on their own`), null]);
      const arj = K.archery?.state; if (arj?.n) out.push(["🏹", L("국궁", "Archery"), L(`${arj.n}순, 관중 ${arj.hits}발, 몰기 ${arj.molgi}번`, `${arj.n} rounds, ${arj.hits} hits, ${arj.molgi} perfect`), null]);
      const gapj = K.gapYear?.state; if (gapj?.n) out.push(["🤔", L("친구 고민 들어 주기", "Hearing friends out"), L(`${gapj.n}번` + (gapj.away ? ", 휴학한 친구 기다리는 중" : ""), `${gapj.n} times` + (gapj.away ? ", waiting for a friend on leave" : "")), null]);
      const recj = K.clubRecruit?.state; if (recj?.n) out.push(["📣", L("동아리 신입 모집", "Club recruiting"), L(`${recj.n}일, 모은 신입 ${recj.total}명`, `${recj.n} days, ${recj.total} recruits`), null]);
      const pmj = K.profMail?.state; if (pmj?.n) out.push(["✉️", L("교수님께 메일", "Emails to professors"), L(`${pmj.n}통, 학점 정정 ${pmj.up}번`, `${pmj.n} sent, ${pmj.up} grades corrected`), null]);
      const stj = K.stoneTower?.state; if (stj?.n) out.push(["🪨", L("돌탑", "Stone towers"), L(`${stj.n}번, 가장 높은 탑 ${stj.best}`, `${stj.n} towers, tallest ${stj.best}`), null]);
      const fbj = K.foodBooth?.state; if (fbj?.n) out.push(["🍢", L("축제 부스", "Festival booth"), L(`${fbj.n}번, 가장 많이 번 날 ${(fbj.best || 0).toLocaleString()}원`, `${fbj.n} nights, best profit ${(fbj.best || 0).toLocaleString()} won`), null]);
      const jkj = K.jacket?.state; if (jkj?.done) out.push(["🧥", L("과잠 총무", "Jacket organizer"), L(`${jkj.done}번, 지난번 딱 맞은 ${jkj.last?.fit ?? 0}/${jkj.last?.n ?? 0}벌`, `${jkj.done} orders, last ${jkj.last?.fit ?? 0}/${jkj.last?.n ?? 0} perfect fits`), null]);
      const drvj = K.drive?.state; if (drvj?.n) out.push(["🚙", L("주말 드라이브", "Weekend drives"), L(`${drvj.n}번, 가 본 곳 ${Object.keys(drvj.went).length}/3`, `${drvj.n} drives, ${Object.keys(drvj.went).length}/3 places`), null]);
      const licj = K.license?.state; if (licj?.reg) out.push(["🚗", L("운전면허", "Driver's license"), licj.road != null ? L("합격, 면허 있음", "Passed, licensed") : L(`연습 ${licj.lessons}번` + (licj.skill != null ? ", 기능 합격" : ""), `${licj.lessons} practice runs` + (licj.skill != null ? ", skills passed" : "")), null]);
      const mcj = K.myCold?.state; if (mcj?.n) out.push(["🤧", L("감기", "Colds"), L(`${mcj.n}번 걸림, 와 준 친구 ${mcj.visitors}명`, `${mcj.n} colds, ${mcj.visitors} friends came by`), null]);
      const hairj = K.haircut?.state; if (hairj?.n) out.push(["💇", L("단골 미용실", "Your salon"), L(`${hairj.n}번, 가장 잘 통한 날 ${hairj.best}/4, 아는 말 ${Object.keys(hairj.heard).length}개`, `${hairj.n} visits, best ${hairj.best}/4, ${Object.keys(hairj.heard).length} phrases learned`), null]);
      const birdj = K.birding?.state; if (birdj?.n) out.push(["🐦", L("탐조 수첩", "Bird notebook"), L(`${Object.keys(birdj.got).length}/10종, 맞힌 횟수 ${birdj.ok}`, `${Object.keys(birdj.got).length}/10 species, ${birdj.ok} correct`), null]);
      const ohj = K.officeHours?.state; if (ohj?.n) out.push(["🚪", L("교수님 면담", "Office hours"), L(`${ohj.n}번, 좋은 질문 ${ohj.good}, 쌓인 집중력 +${ohj.bank}`, `${ohj.n} visits, good questions ${ohj.good}, banked focus +${ohj.bank}`), null]);
      const cndj = K.candle?.state; if (cndj?.n) out.push(["🕯️", L("향초 공방", "Candle workshop"), L(`${cndj.n}개 만듦, 건넨 것 ${cndj.given}`, `${cndj.n} made, ${cndj.given} given`), null]);
      const snbj = K.snowball?.state; if (snbj?.n) out.push(["❄️", L("눈싸움", "Snowball fights"), L(`${snbj.n}번, 최다 명중 ${snbj.best}`, `${snbj.n} fights, best ${snbj.best} hits`), null]);
      const kayj = K.kayak?.state; if (kayj?.n) out.push(["🛶", L("갑천 카약", "Gapcheon kayak"), L(`${kayj.n}번, 안 부딪힌 날 ${kayj.clean}`, `${kayj.n} rides, clean runs ${kayj.clean}`), null]);
      const hoopj = K.hoops?.state; if (hoopj?.n) out.push(["🏀", L("3대3 농구", "3-on-3 basketball"), L(`${hoopj.n}판, ${hoopj.wins}승, 최다 연승 ${hoopj.best}`, `${hoopj.n} games, ${hoopj.wins} wins, best streak ${hoopj.best}`), null]);
      const prj = K.printRush?.state; if (prj?.n) out.push(["🖨️", L("마감 직전 인쇄", "Last-minute printing"), L(`${prj.n}번, 제때 ${prj.onTime}`, `${prj.n} times, on time ${prj.onTime}`), null]);
      const bkjp = K.baekiljang?.state; if (bkjp?.n) out.push(["✍️", L("시민 백일장", "Writing contest"), L(`${bkjp.n}번, 최고 ${bkjp.best}점, 장원 ${bkjp.wins}`, `${bkjp.n} entries, best ${bkjp.best}, grand prizes ${bkjp.wins}`), null]);
      const sjj = K.sejong?.state; if (sjj?.n) out.push(["🚌", L("세종 당일치기", "Sejong day trips"), L(`${sjj.n}번, 최고 ${sjj.best}점`, `${sjj.n} trips, best ${sjj.best}`), null]);
      const bdj = K.booksDown?.state; if (bdj?.n) out.push(["📚", L("후배에게 물려준 책", "Books passed down"), L(`${bdj.n}권`, `${bdj.n}`), null]);
      const sgk = K.sugang?.state; if (sgk?.n) out.push(["🖱️", L("수강신청", "Course registration"), L(`${sgk.n}번`, `${sgk.n} terms`), null]);
      const lwj = K.liftWay?.state; if (lwj?.n) out.push(["🛗", L("엘리베이터 출구 안내", "Elevator exits"), `${lwj.ok}/${lwj.n}`, null]);
      const caj = K.cityAsk?.state; if (caj?.n) out.push(["🧳", L("시내 길 안내", "City directions"), `${caj.ok}/${caj.n}`, null]);
      const rdyj = K.rainyDay?.state; if (rdyj?.sm) out.push(["⛄", L("오리연못 눈사람", "Duck pond snowmen"), L(`${rdyj.sm}개`, `${rdyj.sm} built`), null]);
      const hldj = K.holidays?.state; if (hldj?.n) out.push(["🎉", L("기념일", "Holidays"), L(`${hldj.n}번 함께 보냄`, `${hldj.n} spent together`), null]);
      const swkj = K.seasonWalk?.state; if (swkj?.n) out.push(["🌸", L("철 산책", "Seasonal walks"), L(`${swkj.n}번, 철 ${Object.keys(swkj.seasons || {}).length}/4`, `${swkj.n} walks, ${Object.keys(swkj.seasons || {}).length}/4 seasons`), null]);
      const omkj = K.omok?.state; if (omkj?.n) out.push(["⚫", L("족욕장 오목", "Foot-bath omok"), L(`${omkj.n}판 ${omkj.wins}승, 할아버지 ${omkj.lv}단`, `${omkj.n} games, ${omkj.wins} wins, grandpa rank ${omkj.lv}`), null]);
      const tmlj = K.terminal?.state; if (tmlj?.n) out.push(["🧳", L("터미널 배웅", "Terminal send-offs"), L(`${tmlj.n}번, 딱 맞춘 간식 ${tmlj.liked}`, `${tmlj.n} times, ${tmlj.liked} perfect snacks`), null]);
      const sfcj = K.sundayFC?.state; if (sfcj?.n) out.push(["⚽", L("관평 조기축구", "Gwanpyeong Sunday football"), L(`${sfcj.n}경기 ${sfcj.w}승${sfcj.member ? ", 정식 회원" : ""}`, `${sfcj.n} matches, ${sfcj.w} wins${sfcj.member ? ", full member" : ""}`), null]);
      const fsnj = K.firstSnow?.state; if (fsnj?.n) out.push(["❄️", L("첫눈 약속", "First-snow promise"), L(`${fsnj.n}번`, `${fsnj.n} times`), null]);
      const pkpj = K.pickup?.state; if (pkpj?.fetched) out.push(["🌙", L("막차 놓친 친구 데리러 가기", "Late-night pickups"), L(`${pkpj.fetched}번`, `${pkpj.fetched} times`), null]);
      const flrj = K.filmRoll?.state; if (flrj && (flrj.prints || flrj.frames)) out.push(["🎞️", L("필름 롤", "Film rolls"), L(`인화 ${flrj.prints}번, 지금 ${flrj.frames}/36`, `${flrj.prints} developed, now ${flrj.frames}/36`), null]);
      const satj = K.satPass?.state; if (satj?.n) out.push(["🛰️", L("위성 패스", "Satellite passes"), L(`${satj.n}번 봄`, `${satj.n} seen`), null]);
      const mtrj = K.meteor?.state; if (mtrj?.n) out.push(["☄️", L("유성우", "Meteor showers"), L(`${mtrj.n}번, 최고 ${mtrj.best}개`, `${mtrj.n} nights, best ${mtrj.best}`), null]);
      const bktj = K.bucket?.state; if (bktj?.started >= 0) out.push(["🎓", L("선배 졸업 버킷리스트", "Senior's bucket list"), bktj.done ? L("학위복 사진까지", "Through the gown photo") : `${Object.keys(bktj.got).length}/4`, null]);
      const bphj = K.busPhoto?.state; if (bphj?.n) out.push(["📷", L("창밖 사진첩", "Window album"), `${bphj.n}/24`, null]);
      const cdnj = K.countdown?.state; if (cdnj?.n) out.push(["🎆", L("새해 카운트다운", "New Year countdowns"), L(`${cdnj.n}번, 딱 0 ${cdnj.perfect}번`, `${cdnj.n}, ${cdnj.perfect} right on zero`), null]);
      const crsj = K.course?.state; if (crsj?.n) out.push(["🧭", L("나들이 코스", "Outing routes"), L(`${crsj.n}번, 최고 만족 ${crsj.best}`, `${crsj.n} routes, best score ${crsj.best}`), null]);
      const bngj = K.bungeo?.state; if (bngj?.n) out.push(["🐟", L("붕어빵 노점", "Bun stall"), L(`${bngj.n}번, 동네 ${Object.keys(bngj.found).length}/12`, `${bngj.n} times, ${Object.keys(bngj.found).length}/12 neighborhoods`), null]);
      const abrj = K.abroad?.state; if (abrj?.id) out.push(["✈️", L("교환학생 친구", "Friend abroad"), abrj.done ? L(abrj.back ? "마중까지 함" : "돌아옴", abrj.back ? "Welcomed back" : "Back home") : L(`엽서 답장 ${abrj.cards}통`, `${abrj.cards} postcard replies`), null]);
      const xmej = K.xmasEve?.state; if (xmej?.n) out.push(["🎄", L("크리스마스이브 원도심", "Christmas Eve downtown"), L(`${xmej.n}번`, `${xmej.n}`), null]);
      const plgj = K.plogging?.state; if (plgj?.n) out.push(["🗑️", L("갑천 줍깅", "Gapcheon plogging"), L(`${plgj.n}번, 최고 ${plgj.best}/5`, `${plgj.n} runs, best ${plgj.best}/5`), null]);
      const ofj = K.outfit?.state; if (ofj?.n) out.push(["👗", L("친구 옷 골라 주기", "Outfit help"), L(`${ofj.n}번, 딱 맞음 ${ofj.perfect}번`, `${ofj.n} times, ${ofj.perfect} perfect`), null]);
      const endj = K.endLine?.state; if (endj?.n) out.push(["🎲", L("종점 여행", "End-of-the-line trips"), L(`종점 도장 ${Object.keys(endj.got).length}/12`, `Stamps ${Object.keys(endj.got).length}/12`), null]);
      const dafj = K.dreamAfter?.state; if (dafj?.cafeN) out.push(["☕", L("친구 카페 단골", "Friend's cafe regular"), L(`${dafj.cafeN}번 들름`, `${dafj.cafeN} visits`), null]);
      const ycdj = K.yearCards?.state; if (ycdj?.total) out.push(["🎍", L("연말 이웃 카드", "Year-end cards"), L(`모두 ${ycdj.total}장`, `${ycdj.total} in all`), null]);
      const csgj = K.citySong?.state; if (csgj?.id) out.push(["🎧", L("친구의 도시 노래", "Friend's city song"), csgj.done ? L(`첫 공연 관객 ${csgj.crowd}명`, `${csgj.crowd} at the first show`) : L(`${csgj.step + 1}/4단계`, `Step ${csgj.step + 1}/4`), null]);
      const frnj = K.friendRun?.state; if (frnj?.id) out.push(["🏃", L("친구의 10km 도전", "Friend's 10K"), frnj.done ? L(`완주 ${frnj.time}분`, `Finished in ${frnj.time} min`) : L(`연습 ${frnj.train.length}/3`, `Practice ${frnj.train.length}/3`), null]);
      const pocj = K.popupCafe?.state; if (pocj?.id) out.push(["☕", L("친구의 팝업 카페", "Friend's pop-up cafe"), pocj.done ? L(`손님 ${pocj.guests}명`, `${pocj.guests} guests`) : L(`${pocj.step + 1}/5단계`, `Step ${pocj.step + 1}/5`), null]);
      const kntj = K.knit?.state; if (kntj?.n || kntj?.cur) out.push(["🧣", L("손뜨개 목도리", "Hand-knit scarves"), L(`건넨 것 ${kntj.n}개${kntj.cur ? `, 뜨는 중 ${kntj.cur.rows.length}/3` : ""}`, `${kntj.n} given${kntj.cur ? `, knitting ${kntj.cur.rows.length}/3` : ""}`), null]);
      const htpj = K.hotpot?.state; if (htpj?.n) out.push(["🍲", L("전골 모임", "Hotpot nights"), L(`${htpj.n}번`, `${htpj.n}`), null]);
      const sldj = K.sled?.state; if (sldj?.n) out.push(["🛷", L("눈썰매", "Sledding"), L(`${sldj.n}번, ${sldj.wins}승, 최고 ${sldj.best}초`, `${sldj.n} rides, ${sldj.wins} wins, best ${sldj.best}s`), null]);
      const sktj = K.skating?.state; if (sktj?.n) out.push(["⛸️", L("빙상장", "Ice rink"), L(`${sktj.n}번, ${["벽 잡고 걷기", "혼자 서기", "한 바퀴 돌기", "뒤로 타기"][sktj.lv]}, 넘어짐 ${sktj.falls}번`, `${sktj.n} visits, ${["hugging the wall", "standing alone", "a full lap", "skating backward"][sktj.lv]}, ${sktj.falls} falls`), null]);
      const frmj = K.farm?.state; if (frmj?.harvests) out.push(["🥬", L("주말 텃밭", "Weekend garden"), L(`${frmj.harvests}번 수확, ${frmj.total}개`, `${frmj.harvests} harvests, ${frmj.total} vegetables`), null]);
      const arbj = K.arboretum?.state; if (arbj?.n) out.push(["🌷", L("수목원 꽃 도감", "Arboretum log"), `${Object.keys(arbj.got || {}).length}/12`, null]);
      const hpj = K.hoodParty?.state; if (hpj?.n) out.push(["🏮", L("동네 잔치", "Block parties"), L(`${hpj.n}번`, `${hpj.n}`), null]);
      const hdj = K.hoods?.state; if (hdj && Object.keys(hdj.lv || {}).length) { const v = Object.values(hdj.lv); out.push(["🏘️", L("동네 정", "Neighborhood ties"), L(`단골 ${v.filter(x => x >= 2).length}곳, 우리 동네 ${v.filter(x => x >= 3).length}곳`, `${v.filter(x => x >= 2).length} regular, ${v.filter(x => x >= 3).length} home`), null]); }
      const chrj = K.cheer?.state; if (chrj?.n) out.push(["📣", L("친구 응원", "Cheering friends"), L(`${chrj.n}번 갔다`, `Showed up ${chrj.n} times`), null]);
      const mkij = K.mockInterview?.state; if (mkij?.n) out.push(["💼", L("친구 모의 면접", "Mock interviews"), L(`${mkij.n}번 도움, ${mkij.pass}명 합격`, `${mkij.n} coached, ${mkij.pass} hired`), null]);
      const scfj = K.sciFest?.state; if (scfj?.n) out.push(["🧪", L("과학 축제 부스", "Science festival booth"), L(`${scfj.n}번, 최고 ${scfj.best}/4`, `${scfj.n} shifts, best ${scfj.best}/4`), null]);
      const ftbj = K.football?.state; if (ftbj?.games) out.push(["⚽", L("축구 직관", "Football matches"), L(`${ftbj.games}경기, ${ftbj.wins}승`, `${ftbj.games} matches, ${ftbj.wins} wins`), null]);
      const ptryj = K.pottery?.state; if (ptryj?.n) out.push(["🏺", L("도자기 공방", "Pottery studio"), L(`${ptryj.n}번 빚음, 완성 ${ptryj.made}개`, `${ptryj.n} thrown, ${ptryj.made} finished`), null]);
      const obsj = K.observatory?.state; if (obsj?.n) out.push(["🔭", L("천문대 관측 노트", "Observatory log"), `${Object.keys(obsj.log || {}).length}/8`, null]);
      const mvej = K.movie?.state; if (mvej?.n) out.push(["🎬", L("영화관", "Cinema"), L(`${mvej.n}편`, `${mvej.n} movies`), null]);
      const bldj = K.blood?.state; if (bldj?.n) out.push(["🩸", L("헌혈", "Blood donation"), L(`${bldj.n}번`, `${bldj.n} times`), null]);
      const bfwj = K.barefoot?.state; if (bfwj?.n) out.push(["🦶", L("계족산 맨발 걷기", "Barefoot clay trail"), L(`${bfwj.n}번, 개운 ${bfwj.good}번`, `${bfwj.n} walks, ${bfwj.good} great`), null]);
      const tstj = K.tastes?.state; if (tstj && Object.keys(tstj.got || {}).length) out.push(["🍲", L("대전의 맛 도장", "Daejeon taste stamps"), L(`${Object.keys(tstj.got).length}/8`, `${Object.keys(tstj.got).length}/8`), null]);
      const sllj = K.seollal?.state; if (sllj?.n) out.push(["🧧", L("설날 윷놀이", "New Year yut nori"), L(`${sllj.n}판, ${sllj.wins}승`, `${sllj.n} games, ${sllj.wins} wins`), null]);
      const ecrj = K.examCare?.state; if (ecrj?.n) out.push(["🍙", L("시험 전날 야식", "Exam-eve snacks"), L(`${ecrj.n}번`, `${ecrj.n} times`), null]);
      const dbkj = K.doubleBook?.state; if (dbkj?.n) out.push(["📆", L("겹친 약속", "Double bookings"), L(`${dbkj.n}번, 셋이 논 날 ${dbkj.both}`, `${dbkj.n} times, ${dbkj.both} as a trio`), null]);
      const hdnj = K.homeDinner?.state; if (hdnj?.n) out.push(["🍚", L("친구네 저녁", "Dinner at friends' homes"), L(`${hdnj.n}번, 가 본 동네 ${Object.keys(hdnj.homes || {}).length}`, `${hdnj.n} times, ${Object.keys(hdnj.homes || {}).length} neighborhoods`), null]);
      const zfj = K.zeroFest?.state; if (zfj?.n) out.push(["🕛", L("대전 0시 축제", "Daejeon Midnight Festival"), L(`${zfj.n}밤, 체험 ${Object.keys(zfj.tried || {}).length}/9, 0시 ${zfj.midnights}번`, `${zfj.n} nights, ${Object.keys(zfj.tried || {}).length}/9 experiences, ${zfj.midnights} midnights`), null]);
      const rbpj = K.roboPilot?.state; if (rbpj?.map) out.push(["📦", L("송촌 로봇 시범 운행", "Songchon robot pilot"), L(`${rbpj.map}/3 집, 부딪힘 ${rbpj.bumps}`, `${rbpj.map}/3 homes, ${rbpj.bumps} bumps`), null]);
      const itnj = K.intern?.state; if (itnj?.stage) out.push(["🤖", L("로봇 회사 인턴", "Robotics internship"), L(`${["", "면접 기다림", "출근 " + itnj.shifts + "/4", "데모데이 앞", itnj.offer ? "끝, 다음 여름 제안" : "끝"][itnj.stage]}, 번 돈 ${itnj.earned.toLocaleString()}원`, `${["", "awaiting interview", "shifts " + itnj.shifts + "/4", "demo day next", itnj.offer ? "done, offer for next summer" : "done"][itnj.stage]}, earned ${itnj.earned.toLocaleString()} won`), null]);
      const uamj = K.uam?.state; if (uamj?.n) out.push(["🏯", L("우암사적공원 해설", "Uam park guiding"), L(`${uamj.n}번, 잘한 해설 ${uamj.good}${uamj.rubbing ? ", 탁본 받음" : ""}`, `${uamj.n} tours, ${uamj.good} good${uamj.rubbing ? ", got a rubbing" : ""}`), null]);
      const brsj = K.brush?.state; if (brsj?.n) out.push(["🖌️", L("송촌 붓글씨 교실", "Songchon calligraphy class"), L(`${brsj.n}번, 선물 ${brsj.gifts}${brsj.seal ? ", 낙관 받음" : ""}`, `${brsj.n} classes, ${brsj.gifts} gifted${brsj.seal ? ", got a seal" : ""}`), null]);
      const bkshj = K.bookshop?.state; if (bkshj?.ch) out.push(["📚", L("은행동 헌책방", "Eunhaeng-dong bookshop"), bkshj.done ? (bkshj.saved ? L("1년 더 연다", "Open one more year") : L("골목 안으로 이사", "Moved down the alley")) : L(`${bkshj.ch}/4장`, `Chapter ${bkshj.ch}/4`), null]);
      const kmjgj = K.kimjang?.state; if (kmjgj?.n) out.push(["🥬", L("김장 품앗이", "Kimchi-making help"), L(`${kmjgj.n}번, 손맛 인정 ${kmjgj.perfect}`, `${kmjgj.n} times, ${kmjgj.perfect} perfect`), null]);
      const prntj = K.parents?.state; if (prntj?.n) out.push(["👨‍👩‍👧", L("부모님 대전 나들이", "Parents' visits"), L(`${prntj.n}번`, `${prntj.n} visits`), null]);
      const ctznj = K.citizen; if (ctznj && (ctznj.state.done || ctznj.stories().length)) out.push(["🏙️", L("시내 이야기", "City stories"), ctznj.state.done ? L("명예 대전 시민", "Honorary Daejeon citizen") : L(`${ctznj.stories().length}/4 끝냄`, `${ctznj.stories().length}/4 done`), null]);
      const fnsj = K.fountainShow?.state; if (fnsj?.n) out.push(["⛲", L("엑스포 음악분수", "Music fountain"), L(`${fnsj.n}번, 같이 본 친구 ${Object.keys(fnsj.with || {}).length}명`, `${fnsj.n} shows, with ${Object.keys(fnsj.with || {}).length} friends`), null]);
      const mytrj = K.arborDay?.state; if (mytrj?.kind) out.push([K.arborDay.KINDS[mytrj.kind][0], L("내 나무", "My tree"), mytrj.grown ? (mytrj.bloomed ? L("꽃 핌", "Blooming") : L("자리 잡음", "Rooted")) : L(`물 주기 ${mytrj.n}/4`, `Watered ${mytrj.n}/4`), null]);
      const dgjj = K.dongji?.state; if (dgjj?.n) out.push(["🥣", L("동짓날 팥죽", "Solstice porridge"), L(`${dgjj.n}번`, `${dgjj.n}`), null]);
      const hwnj = K.halloween?.state; if (hwnj?.n) out.push(["🎃", L("핼러윈 분장 밤", "Halloween night"), L(`${hwnj.n}번, 1등 ${hwnj.wins}번`, `${hwnj.n} times, ${hwnj.wins} wins`), null]);
      const hglj = K.hangeul?.state; if (hglj?.n) out.push(["🔤", L("한글날 우리말 겨루기", "Hangeul Day contest"), L(`${hglj.n}번, 최고 ${hglj.best}/5`, `${hglj.n} times, best ${hglj.best}/5`), null]);
      const nyj = K.newYear?.state; if (nyj?.n) out.push(["🌅", L("새해 해돋이", "New Year sunrise"), L(`${nyj.n}번, 다짐 지킴 ${nyj.kept}번`, `${nyj.n} times, ${nyj.kept} resolutions kept`), null]);
      const bsbdj = K.busBuddy?.state; if (bsbdj?.step) out.push(["🚌", L("같은 버스 그 사람", "The person on the bus"), bsbdj.done ? L("윤서 합격", "Yunseo passed") : L(`${bsbdj.step}/6장`, `Chapter ${bsbdj.step}/6`), null]);
      const mrlj = K.mural?.state; if (mrlj?.ch) out.push(["🎨", L("골목 벽화", "Alley mural"), mrlj.done ? L("다 칠했다", "Finished") : L(`${mrlj.ch}/4장`, `Chapter ${mrlj.ch}/4`), null]);
      const dzzj = K.doze?.state; if (dzzj?.n) out.push(["😴", L("졸다가 종점", "Dozed to the last stop"), L(`${dzzj.n}번, 종점 ${Object.keys(dzzj.ends || {}).length}곳`, `${dzzj.n} time(s), ${Object.keys(dzzj.ends || {}).length} last stop(s)`), null]);
      const herj = K.heritageWalk?.state; if (herj && Object.keys(herj.got || {}).length) out.push(["🏛️", L("원도심 근대 건축 산책", "Heritage walk"), herj.done ? L("완주", "Complete") : L(`${Object.keys(herj.got).length}/5`, `${Object.keys(herj.got).length}/5`), null]);
      const dwkj = K.dogWalk?.state; if (dwkj?.n) out.push(["🐕", L("강아지 산책 알바", "Dog walks"), L(`${dwkj.n}번, 완벽 ${dwkj.perfect}번`, `${dwkj.n} walks, ${dwkj.perfect} perfect`), null]);
      const nstj = K.nightStore?.state; if (nstj?.n) out.push(["🏪", L("편의점 밤 알바", "Night store shifts"), L(`${nstj.n}번, ${nstj.earned.toLocaleString()}원`, `${nstj.n} shifts, ${nstj.earned.toLocaleString()} won`), null]);
      const fbsj = K.firstBus; if (fbsj?.seen?.()) out.push(["🌅", L("첫차 사람들", "First-bus people"), L(`${fbsj.seen()}/8 장면`, `${fbsj.seen()}/8 scenes`), null]);
      const walj = K.busWallet?.state; if (walj?.found) out.push(["👛", L("버스에서 주운 지갑", "Wallets from the bus"), L(`${walj.found}개 주움, ${walj.n}개 돌려줌`, `${walj.found} found, ${walj.n} returned`), null]);
      const tutj = K.studyRoom?.state; if (tutj?.n) out.push(["📐", L("꿈터 공부방 하준이", "Hajun at the study room"), tutj.done ? L("발표회 끝", "Math show done") : L(`${tutj.n}/8번`, `${tutj.n}/8 sessions`), null]);
      const bwlj = K.bowling?.state; if (bwlj?.n) out.push(["🎳", L("볼링", "Bowling"), L(`${bwlj.n}게임 ${bwlj.wins}승, 최고 ${bwlj.best}점`, `${bwlj.n} games, ${bwlj.wins} wins, best ${bwlj.best}`), null]);
      const cmpj = K.camping?.state; if (cmpj?.n) out.push(["🏕️", L("호숫가 캠핑", "Lakeside camping"), L(`${cmpj.n}번 다녀옴`, `${cmpj.n} trip(s)`), null]);
      const dcnj = K.docent?.state; if (dcnj?.ch) out.push(["🖼️", L("둔산 미술관 도슨트", "Dunsan museum docent"), dcnj.done ? L("해설 끝", "Tour done") : L(`${dcnj.ch}/4장`, `Chapter ${dcnj.ch}/4`), null]);
      const lkcj = K.lakeConcert?.state; if (lkcj?.ch) out.push(["🎻", L("호숫가 이웃 음악회", "Lakeside concert"), lkcj.done ? L("음악회 끝", "Concert done") : L(`${lkcj.ch}/4장`, `Chapter ${lkcj.ch}/4`), null]);
      const actj = K.auction?.state; if (actj?.ch) out.push(["🍎", L("노은 새벽 경매", "Noeun dawn auction"), actj.done ? L("사과 배달까지 끝", "Apples delivered") : L(`${actj.ch}/4장`, `Chapter ${actj.ch}/4`), null]);
      const rcbj = K.recipeBook?.state; if (rcbj?.ch) out.push(["📓", L("반찬가게 공책", "Side-dish notebook"), rcbj.done ? L("새 공책과 반찬 나눔", "New notebook, dishes shared") : L(`${rcbj.ch}/4장`, `Chapter ${rcbj.ch}/4`), null]);
      const pfrj = K.puffer?.state; if (pfrj?.ch) out.push(["🍿", L("유성 장날 뻥튀기", "Yuseong market puffed rice"), pfrj.done ? L("기계를 새 주인에게 이어 줌", "Passed the machine on") : L(`${pfrj.ch}/4장`, `Chapter ${pfrj.ch}/4`), null]);
      const fmsj = K.familyShop?.state; if (fmsj?.n || fmsj?.cur) out.push(["🏪", L("친구네 가게 돕기", "Friend's family shop"), fmsj.cur ? L("주말 부탁 받음", "Weekend request pending") : L(`${fmsj.n}번 도움`, `Helped ${fmsj.n} time(s)`), null]);
      const dryj = K.diary?.state; if (dryj && (dryj.id || Object.keys(dryj.done || {}).length)) out.push(["📔", L("교환일기", "Exchange diary"), dryj.id ? L(`${K.specials?.info?.(dryj.id)?.name || dryj.id}, ${dryj.n}/5쪽`, `${K.specials?.info?.(dryj.id)?.name || dryj.id}, page ${dryj.n}/5`) : L(`다 채운 공책 ${Object.values(dryj.done).reduce((a, b) => a + b, 0)}권`, `${Object.values(dryj.done).reduce((a, b) => a + b, 0)} notebook(s) filled`), null]);
      const umlj = K.underMall?.state; if (umlj?.n) out.push(["🧭", L("지하상가 길 안내", "Underground mall guide"), L(`${umlj.n}명 안내, 안 헤맨 날 ${umlj.perfect}번`, `${umlj.n} guided, ${umlj.perfect} perfect`), null]);
      const sttj = K.storytime?.state; if (sttj?.ch) out.push(["🧸", L("작은도서관 그림책", "Little library storytime"), sttj.done ? L(`다 읽어 줌, 아이들 반응 ${sttj.score}/3`, `Read it all, kids' reaction ${sttj.score}/3`) : L(`${sttj.ch}/4장`, `Chapter ${sttj.ch}/4`), null]);
      const ottj = K.otter?.state; if (ottj?.ch) out.push(["🦦", L("갑천 수달 지킴이", "Gapcheon otter keeper"), ottj.done ? L("수달 가족 셋, 산책로 불빛 낮춤", "Family of three, path lights dimmed") : L(`${ottj.ch}/4장`, `Chapter ${ottj.ch}/4`), null]);
      const brlj = K.bridgeLetters?.state; if (brlj?.step > 0) out.push(["✉️", L("다리 밑 편지", "Bridge letters"), brlj.done ? L("편지 넷을 주인에게 돌려줌", "All four returned") : L(`편지 ${Math.min(4, brlj.step - 1)}/4 찾음`, `${Math.min(4, brlj.step - 1)}/4 found`), null]);
      const dccj = K.diceCafe?.state; if (dccj?.n) out.push(["🎲", L("보드게임 카페", "Board game cafe"), L(`${dccj.n}판 ${dccj.w}승, 최고 ${dccj.best}점`, `${dccj.w} wins in ${dccj.n}, best ${dccj.best}`), null]);
      const phbj = K.photoBooth?.state; if (phbj?.n) out.push(["📷", L("네 컷 사진", "Photo booth"), L(`${phbj.n}번, 최고 ${phbj.best}/4`, `${phbj.n} strips, best ${phbj.best}/4`), null]);
      const bfftj = K.bffTrip?.state; if (bfftj?.n) out.push(["💛", L("절친 기념 여행", "Best-friend trips"), L(`${bfftj.n}번`, `${bfftj.n} trips`), null]);
      const crcj = K.cityRace?.state; if (crcj?.n) out.push(["🏁", L("한결과 시내 경주", "City races"), L(`${crcj.n}번, ${crcj.w}승`, `${crcj.w} wins in ${crcj.n}`), null]);
      const bkjbj = K.bakeryJob?.state; if (bkjbj?.shifts) out.push(["🧑‍🍳", L("빵집 아침 알바", "Bakery shifts"), L(`${bkjbj.shifts}번, ${bkjbj.earned.toLocaleString()}원, 최고 ${bkjbj.best}/5`, `${bkjbj.shifts} shifts, ₩${bkjbj.earned.toLocaleString()}, best ${bkjbj.best}/5`), null]);
      const bsdrj = K.busDriver?.state; if (bsdrj?.ch) out.push(["🚌", L("오 기사님", "Driver Oh"), bsdrj.done ? L("마지막 운행까지 함께함", "Rode his last shift") : L(`이야기 ${bsdrj.ch}/5장`, `Chapter ${bsdrj.ch}/5`), null]);
      const sckvj = K.sickDay?.state; if (sckvj?.n) out.push(["🤒", L("병문안", "Sick visits"), L(`${sckvj.n}번`, `${sckvj.n} visits`), null]);
      const lstbj = K.lastBus?.state; if (lstbj?.n || lstbj?.taxi) out.push(["🌙", L("막차 놓친 밤", "Missed last buses"), L(`찜질방 ${lstbj.sauna}, 친구 집 ${lstbj.crash}, 산책 ${lstbj.walk}, 택시 ${lstbj.taxi}`, `Sauna ${lstbj.sauna}, at a friend's ${lstbj.crash}, stroll ${lstbj.walk}, taxi ${lstbj.taxi}`), null]);
      const invtj = K.invites?.state; if (invtj?.n) out.push(["📨", L("친구 초대", "Friend invites"), L(`${invtj.n}번 받고 ${invtj.done}번 같이 감`, `${invtj.n} received, ${invtj.done} accepted`), null]);
      const fl30j = K.film?.state; if (fl30j?.step > 0) out.push(["🎞️", L("서른 해 묵은 필름", "The thirty-year-old film"), fl30j.done ? L("끝냄, 그때와 지금 앨범", "Done, then-and-now album") : L(`진행 중, 다시 찍은 사진 ${fl30j.snap.filter(Boolean).length}/3`, `In progress, ${fl30j.snap.filter(Boolean).length}/3 retaken`), null]);
      const bkyj = K.bakery?.state; if (bkyj?.n) out.push(["🥐", L("달빛제과 원정", "Bakery runs"), L(`${bkyj.n}번, 딸기 시루 ${bkyj.cake}번`, `${bkyj.n} runs, ${bkyj.cake} strawberry cakes`), null]);
      const krkj = K.karaoke?.state; if (krkj?.songs) out.push(["🎤", L("코인 노래방", "Coin karaoke"), L(`${krkj.songs}곡, 최고 ${krkj.best}점`, `${krkj.songs} songs, best ${krkj.best}`), null]);
      const hkkj = K.hike?.state; if (hkkj?.n) out.push(["⛰️", L("보문산 산행", "Bomunsan hikes"), L(`${hkkj.n}번, 정상 ${hkkj.top}번` + (hkkj.best ? `, 최단 ${hkkj.best}분` : ""), `${hkkj.n} tries, ${hkkj.top} summits` + (hkkj.best ? `, best ${hkkj.best} min` : "")), null]);
      const pngj = K.pingpong?.state; if (pngj?.n) out.push(["🏓", L("탁구", "Ping-pong"), L(`${pngj.n}판 ${pngj.w}승`, `${pngj.w} wins in ${pngj.n}`), null]);
      const ldgj = K.lostDog?.state; if (ldgj?.step === 5) out.push(["🐕", L("콩이를 찾아서", "Finding Kong-i"), L(`찾았다! 호숫가에서 ${ldgj.tries}번 만에`, `Found! ${ldgj.tries} tries at the lake`), null]);
      const cpdj = K.cupid?.state; if (cpdj?.n) out.push(["💘", L("다리 놓아 주기", "Matchmaking"), L(`${cpdj.n}번, 이어진 커플 ${cpdj.couples.length}쌍`, `${cpdj.n} tries, ${cpdj.couples.length} couples`), null]);
      const potj = K.pot?.state; if (potj?.n) out.push(["🌱", L("창가 화분", "Windowsill pot"), L(`수확 ${potj.n}번, 꽃다발 선물 ${potj.gifts}번`, `${potj.n} harvests, ${potj.gifts} bouquets given`), null]);
      const ptlj = K.patrol?.state; if (ptlj?.n) out.push(["🔦", L("야간 순찰", "Night patrols"), L(`${ptlj.n}번, 잘 처리한 사건 ${ptlj.ok}개, ${ptlj.pay.toLocaleString()}원`, `${ptlj.n} nights, ${ptlj.ok} cases handled, ₩${ptlj.pay.toLocaleString()}`), null]);
      const gbpj = K.gukbap?.state; if (gbpj?.step === 5) out.push(["🍲", L("역전 국밥집 살리기", "Saved the soup shop"), L(`잘 해낸 장면 ${gbpj.score}/4`, `${gbpj.score}/4 great scenes`), null]);
      const flmj = K.flea?.state; if (flmj?.n) out.push(["🧺", L("일요 플리마켓", "Sunday flea markets"), L(`${flmj.n}번, ${flmj.sold}개 팔아 ${flmj.earned.toLocaleString()}원`, `${flmj.n} stalls, ${flmj.sold} sold, ₩${flmj.earned.toLocaleString()}`), null]);
      const advj = K.advice?.state; if (advj?.n) out.push(["💭", L("고민 상담", "Heart-to-hearts"), L(`${advj.n}번, 통한 대답 ${advj.ok}번`, `${advj.n}, ${advj.ok} just right`), null]);
      const rnnj = K.running?.state; if (rnnj?.n) out.push(["🏃", L("캠퍼스 러닝", "Campus runs"), L(`${rnnj.n}번, 금메달 ${rnnj.gold}번, 크루 ${rnnj.crew}번`, `${rnnj.n} runs, ${rnnj.gold} gold, ${rnnj.crew} crew nights`), null]);
      const hwmj = K.housewarm?.state; if (hwmj?.n) out.push(["🏠", L("친구 집들이", "Housewarmings"), L(`${hwmj.n}번`, `${hwmj.n}`), null]);
      const mvgj = K.moving?.state; if (mvgj?.n) out.push(["📦", L("친구 이사 돕기", "Moving help"), L(`${mvgj.n}번`, `${mvgj.n}`), null]);
      const hkj = K.hackathon?.state; if (hkj?.n) out.push(["💻", L("주말 해커톤", "Weekend hackathons"), L(`${hkj.n}번, 최고 ${["", "대상", "최우수상", "우수상", "참가상"][hkj.best]}, 상금 ${hkj.prize.toLocaleString()}원`, `${hkj.n} entered, best ${["", "grand prize", "excellence", "merit", "participation"][hkj.best]}, ₩${hkj.prize.toLocaleString()} won`), null]);
      const ckgj = K.cooking?.state; if (ckgj?.n) out.push(["🍳", L("기숙사 요리", "Dorm cooking"), L(`${ckgj.n}번, 요리책 ${Object.keys(ckgj.found).length}/${K.cooking.RECIPES.length}, 나눠 먹기 ${ckgj.shared}번`, `${ckgj.n} dishes, cookbook ${Object.keys(ckgj.found).length}/${K.cooking.RECIPES.length}, shared ${ckgj.shared}`), null]);
      const sppj = K.surprise?.state; if (sppj?.n) out.push(["🎉", L("깜짝 생일 파티", "Surprise parties"), L(`${sppj.n}번`, `${sppj.n}`), null]);
      const bndj = K.band?.state; if (bndj?.ids) out.push(["🎸", L("캠퍼스 밴드", "Campus band"), L(`합 ${bndj.sync}, 공연 ${bndj.gigs}번, 최고 ${bndj.best}`, `sync ${bndj.sync}, ${bndj.gigs} gigs, best ${bndj.best}`), null]);
      const gbj = K.goldenBell?.state; if (gbj?.plays) out.push(["🔔", L("골든벨", "Golden Bell"), L(`${gbj.plays}번, 최고 ${gbj.best}/10${gbj.bells ? `, 골든벨 ${gbj.bells}번` : ""}`, `${gbj.plays} plays, best ${gbj.best}/10${gbj.bells ? `, ${gbj.bells} bells` : ""}`), null]);
      const lddj = K.ladder?.state; if (lddj?.n) out.push(["🍗", L("야식 사다리", "Late-night ladder"), L(`${lddj.n}번, 내가 낸 날 ${lddj.paid}번`, `${lddj.n} nights, paid ${lddj.paid}`), null]);
      const elcj = K.election?.state; if (elcj?.runs) out.push(["🗳️", L("학생회 선거", "Council elections"), L(`출마 ${elcj.runs}번, 당선 ${elcj.wins}번`, `Ran ${elcj.runs}, won ${elcj.wins}`), null]);
      const trnj = K.train?.state; if (trnj?.n) out.push(["🚆", L("기차 여행", "Train trips"), L(`${trnj.n}번, 엽서 ${Object.keys(trnj.cards).length}/4`, `${trnj.n} trips, postcards ${Object.keys(trnj.cards).length}/4`), null]);
      const hapj = K.happenings?.state; if (hapj?.n) out.push(["⚡", L("돌발 상황", "Happenings"), L(`${hapj.n}번, ${Object.keys(hapj.seen).length}/8가지`, `${hapj.n} times, ${Object.keys(hapj.seen).length}/8 kinds`), null]);
      const majj = K.major?.state, majm = majj?.id && K.major.MAJORS[majj.id]; if (majm) out.push([majm[1], L("전공", "Major"), L(`${majm[2][0]}, 과제 ${majj.n}/5`, `${majm[2][1]}, tasks ${majj.n}/5`), null]);
      const lexj = K.langEx?.state; if (lexj?.n) out.push(["🌍", L("언어 교환", "Language exchange"), L(`엘리와 ${lexj.n}번, 낱말 ${lexj.words.length}개`, `${lexj.n} meetups with Elli, ${lexj.words.length} words`), null]);
      const mtripj = K.mt?.state; if (mtripj?.n) out.push(["🏕️", L("MT", "MT trips"), L(`${mtripj.n}번`, `${mtripj.n} trips`), null]);
      const schj = K.scholarship?.state; if (schj?.total) out.push(["🏅", L("장학금", "Scholarships"), L(`${schj.total.toLocaleString()}원`, `₩${schj.total.toLocaleString()}`), null]);
      const ccj = K.cityCase?.state; if (ccj?.solved) out.push(["🔍", L("시내 사건", "City cases"), L(`${ccj.solved}/4 해결, 한 번에 ${ccj.first}`, `${ccj.solved}/4 solved, ${ccj.first} first try`), null]);
      const shj = K.secondhand?.state; if (shj?.sold) out.push(["🥕", L("중고 직거래", "Secondhand deals"), L(`${shj.sold}번, ${shj.earned.toLocaleString()}원, 매너 ${shj.temp.toFixed(1)}도`, `${shj.sold} sales, ₩${shj.earned.toLocaleString()}, manner ${shj.temp.toFixed(1)}°`), null]);
      const htj = K.hometown?.state; if (htj?.n) out.push(["🚆", L("고향 친구 도윤", "Doyun from home"), L(`${htj.n}번 만남, 친밀도 ${htj.close}`, `${htj.n} visits, closeness ${htj.close}`), null]);
      const spdj = K.sportsDay?.state; if (spdj?.games) out.push(["🏅", L("학과 리그", "Department league"), L(`${spdj.games}경기 ${spdj.wins}승${spdj.trophy ? ", 우승" : ""}`, `${spdj.games} matches, ${spdj.wins} wins${spdj.trophy ? ", champions" : ""}`), null]);
      const volj = K.volunteer?.state; if (volj?.n) out.push(["🤲", L("봉사 활동", "Volunteering"), L(`${volj.n}번, ${volj.hours}시간`, `${volj.n} visits, ${volj.hours} hours`), null]);
      const bbj = K.baseball?.state; if (bbj?.games) out.push(["⚾", L("야구 직관", "Ball games"), L(`${bbj.games}경기 ${bbj.wins}승`, `${bbj.games} games, ${bbj.wins} wins`), null]);
      const catj = K.catDex?.state; if (catj && Object.keys(catj.c).length) out.push(["🐈", L("고양이 도감", "Cat log"), `${Object.keys(catj.c).length}/${K.catStations?.spots?.length || 14}`, () => K.catDex.open()]);
      const grj = K.graduate; if (grj) { const rs = grj.reqs(); out.push(["🎓", L("졸업 요건", "Graduation"), grj.state.done ? L("졸업!", "Graduated!") : `${rs.filter(r => r.v >= r.need).length}/${rs.length}`, () => grj.open()]); }
      const etj = K.endTerm?.state; if (etj?.past?.length) out.push(["🎓", L("학기 성적표", "Report cards"), L(`${etj.past.length}학기`, `${etj.past.length} terms`), () => K.endTerm.open()]);
      const wkj = K.weekly?.state; if (wkj?.past?.length) out.push(["📮", L("지난주 돌아보기", "Weekly reviews"), L(`${wkj.past.length}주 기록`, `${wkj.past.length} weeks`), () => K.weekly.open()]);
      const mrj = K.myRoom; if (mrj && Object.keys(mrj.state.own).length) out.push(["🛏️", L("내 방", "My room"), L(`가구 ${Object.keys(mrj.state.own).length}개, 아늑함 ${mrj.cozy()}, 손님 ${mrj.state.visits}번`, `${Object.keys(mrj.state.own).length} items, coziness ${mrj.cozy()}, ${mrj.state.visits} guests`), () => mrj.open("room")]);
      const brj = K.busRally?.state; if (brj?.total) out.push(["🏁", L("대중교통 랠리", "Transit rally"), L(`${brj.total}번 완주, 최고 ${brj.best}분`, `${brj.total} finished, best ${brj.best} min`), null]);
      const tpj = K.teamProj?.state; if (tpj?.total) out.push(["👥", L("팀 프로젝트", "Team projects"), L(`${tpj.total}번, 최고 ${tpj.best}`, `${tpj.total} done, best ${tpj.best}`), null]);
      const bkj = K.books?.state; if (bkj?.total || bkj?.cur) out.push(["📚", L("도서관 책", "Library books"), L(`${bkj.total}권 읽음${bkj.late ? `, 연체 ${bkj.late}번` : ""}`, `${bkj.total} read${bkj.late ? `, ${bkj.late} late` : ""}`), () => K.books.openShelf()]);
      const sosj = K.sos?.state; if (sosj?.total) out.push(["🆘", L("친구 SOS", "Friend SOS"), L(`${sosj.total}번 달려감`, `Answered ${sosj.total}`), null]);
      const cdj = K.cards?.state; if (cdj && Object.keys(cdj.got).length) out.push(["🃏", L("인물 카드", "Cards"), L(`${Object.keys(cdj.got).length}장, ${cdj.win}승 ${cdj.lose}패`, `${Object.keys(cdj.got).length} cards, ${cdj.win}W ${cdj.lose}L`), () => K.cards.open()]);
      const nej = K.noteErrand?.state; if (nej?.total) out.push(["✉️", L("쪽지 심부름", "Note deliveries"), L(`${nej.total}번 전함`, `${nej.total} delivered`), null]);
      const gtj = K.gathering?.state; if (gtj?.total) out.push(["🍻", L("친구 모임", "Gatherings"), L(`${gtj.total}번, 처음 만난 쌍 ${Object.keys(gtj.met || {}).length}`, `${gtj.total} held, ${Object.keys(gtj.met || {}).length} new pairs`), () => K.gathering.open()]);
      const mtj = K.mentee?.state; if (mtj?.n) out.push(["🐣", L("후배 멘토링", "Mentoring"), mtj.end ? L(...K.mentee.ENDS[mtj.end].t) : `${mtj.n}/${K.mentee.total}`, null]);
      const esj = K.escort?.state; if (esj?.total) out.push(["🚶", L("같이 걷기", "Walks together"), L(`${esj.total}번, ${(esj.m | 0).toLocaleString()}m`, `${esj.total} walks, ${(esj.m | 0).toLocaleString()}m`), null]);
      const dy = K.daily?.state; if (dy) out.push(["📅", L("오늘의 KAIST", "Today's KAIST"), L(`연속 ${dy.streak | 0}일`, `${dy.streak | 0}-day streak`), () => K.daily.open?.()]);
      return out;
    }
    let dialog = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const css = document.createElement("style");
    css.textContent = "#journal ul{outline:none;list-style:none;padding:0;margin:8px 0;max-height:62vh;overflow:auto}#journal li{display:flex;align-items:center;gap:10px;padding:8px 10px;margin:0 0 6px;border-radius:10px;background:#1d2a3e}" +
      "#journal li .i{font-size:22px;width:28px;text-align:center}#journal li .t{flex:1;min-width:0}#journal li b{display:block;font-size:14px}#journal li span.v{color:#bcd0e4;font-size:13px}#journal li button{flex:none}";
    document.head.append(css);
    function open() {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "journal"; dialog.setAttribute("aria-labelledby", "journal-title");
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
        document.body.append(dialog);
      }
      const h = el("h2", null, "📔 " + L("나의 KAIST 기록", "My KAIST record")); h.id = "journal-title";
      const ul = el("ul");
      for (const [ic, t, v, fn] of rows()) {
        const li = el("li"), tx = el("div", "t"); tx.append(el("b", null, t), el("span", "v", v));
        li.append(el("span", "i", ic), tx);
        if (fn) { const b = el("button", null, L("열기", "Open")); b.type = "button"; b.onclick = () => { dialog.close(); fn(); }; li.append(b); }
        ul.append(li);
      }
      const row = el("div", "row"), c = el("button", null, L("닫기", "Close")); c.type = "button"; c.onclick = () => dialog.close(); row.append(c);
      dialog.replaceChildren(h, ul, row);
      if (!dialog.open) dialog.showModal();
    }
    if (K.addButton) K.addButton("journal", "📔", L("나의 KAIST 기록", "My KAIST record"), open);
    try { K.dock?.assign?.("journal", "me"); } catch (e) {}
    K.journal = { open, rows: () => rows().map(r => [r[0], r[1], r[2]]) };
  });
})();
