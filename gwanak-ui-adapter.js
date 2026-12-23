/* Gwanak-style HUD dock, student-book menu and campus map adapted to KAIST APIs. */
(function(){
"use strict";
const K=window.KRPG,L=(a,b)=>I18N.L(a,b),$=id=>document.getElementById(id);
K.onBuilt(()=>{
 const hud=$("hud"),overview=$("overview"),mini=$("mini"),oldMenu=$("menu");
 if(!hud||!overview||!mini)return;
 // Right-side minimap, in-game clock and speed controls.
 const miniPanel=document.createElement("section");miniPanel.id="gk-mini-panel";miniPanel.className="gk-panel";
 const head=document.createElement("div");head.className="gk-mini-head";
 const mapTitle=document.createElement("strong");mapTitle.textContent=L("캠퍼스","Campus");
 const expand=document.createElement("button");expand.type="button";expand.textContent=L("지도 크게","Map");expand.setAttribute("aria-label",L("큰 지도 열기","Open large map"));
 head.append(mapTitle,expand);
 const mapWrap=document.createElement("div");mapWrap.className="gk-mini-wrap";mapWrap.append(mini);
 miniPanel.append(head,mapWrap);
 const time=$("gk-time");if(time)miniPanel.append(time);
 hud.append(miniPanel);
 if(oldMenu)oldMenu.hidden=true;
 // Book-style menu with only features that exist in KAIST RPG.
 const menu=document.createElement("dialog");menu.id="gm-menu";menu.className="gm-ov";menu.setAttribute("role","dialog");menu.setAttribute("aria-modal","true");menu.setAttribute("aria-label",L("게임 메뉴","Game menu"));
 const tabs=[["char","🎓",L("캐릭터","Character")],["quests","📜",L("퀘스트","Quests")],["campus","🗺️",L("캠퍼스","Campus")],["arcade","🎮",L("미니게임","Arcade")],["clubs","🏠",L("동아리","Clubs")],["labs","🧪",L("연구실","Research labs")],["online","🌐",L("함께하기","Online")],["settings","⚙️",L("설정","Settings")]];
 menu.innerHTML='<div class="book"><nav class="gm-tabs" role="tablist" aria-label="'+L("게임 메뉴","Game menu")+'"></nav><section class="gm-page" role="tabpanel"><header class="gm-head"><h2 id="gk-menu-title"></h2><span class="sub" id="gk-menu-sub"></span><span class="sp"></span><button type="button" class="gm-x" id="gk-menu-close" aria-label="'+L("닫기","Close")+'">✕</button></header><div class="gm-body" id="gk-menu-body"></div></section></div>';
 const tabHost=menu.querySelector(".gm-tabs");for(const [id,icon,label] of tabs){const b=document.createElement("button");b.type="button";b.role="tab";b.dataset.tab=id;b.id="gk-tab-"+id;b.innerHTML='<span aria-hidden="true">'+icon+'</span><span>'+label+'</span>';b.addEventListener("click",()=>showTab(id));tabHost.append(b);}
 document.body.append(menu);
 let storyCategory="",storyFilter="available",storyPage=0,storyQuery="";
 let selectedClub="",clubFilter="all",selectedLab="",labFilter="all",labDept="all",labSearch="";
 let currentTab="char",resumeSpeed=K.clock?.speed||1,overlayPaused=false;
 const body=$("gk-menu-body");
 function button(label,fn,primary=false){const b=document.createElement("button");b.type="button";b.textContent=label;if(primary)b.classList.add("pri");b.addEventListener("click",fn);return b;}
 function section(title,detail){const box=document.createElement("section");box.className="gm-sec";const h=document.createElement("h3");h.textContent=title;box.append(h);if(detail){const p=document.createElement("p");p.textContent=detail;box.append(p);}body.append(box);return box;}
 function showTab(id){
  currentTab=tabs.some(t=>t[0]===id)?id:"char";body.replaceChildren();
  tabHost.querySelectorAll("button").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===currentTab)));
  $("gk-menu-title").textContent=tabs.find(t=>t[0]===currentTab)[2];$("gk-menu-sub").textContent="";
  const R=K.rpg,S=R.state,lv=R.level(),quests=R.quests||[];
  if(currentTab==="char"){
   const card=section(L("캠퍼스 탐험가","Campus explorer"),R.titleOf(lv));
   const stats=document.createElement("dl");stats.className="gm-kv";
   for(const [a,b] of [[L("레벨","Level"),"Lv. "+lv],[L("경험치","Experience"),S.xp+" XP"],[L("발견한 건물","Buildings found"),Object.keys(S.seen).length+"/"+(R.total||K.buildings.length)],[L("게임 날짜","Game date"),K.clock?.date||""],[L("게임 시각","Game time"),K.clock?.label||""]]){const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=a;dd.textContent=b;stats.append(dt,dd);}
   card.append(stats);
   const progress=document.createElement("div");progress.className="gm-xp";const fill=document.createElement("i");const lo=R.need(lv),hi=R.need(lv+1);fill.style.width=Math.round((S.xp-lo)/(hi-lo)*100)+"%";progress.append(fill);card.append(progress);
   body.append(button(L("캠퍼스 지도 열기","Open campus map"),openMap,true));
   if(K.avatar?.open)body.append(button(L("👕 외모 바꾸기","👕 Change look"),()=>{closeMenu();K.avatar.open();}));
  }else if(currentTab==="quests"){
   const stories=K.campusStories,st=stories?.status();
   if(st){
    const sec=section(L("📚 KAIST 캠퍼스 스토리 (창작)","📚 KAIST campus stories (fictional)"),st.ready?L("완료 ","Completed ")+st.completed+"/"+st.total:L("이야기를 불러오는 중","Loading stories"));
    if(st.active){
     const a=st.active,p=document.createElement("p");p.textContent=a.title+" ("+(a.step+1)+"/"+a.total+") / "+a.location;sec.append(p);
     const d=document.createElement("p");d.textContent=a.npc+": "+a.text;sec.append(d);
     const game=a.game?K.arcade?.game(a.game):null;
     sec.append(button(L("목적지 지도","Destination map"),()=>game?.point?focusDestination(null,game.point,game.location):focusDestination(a.building,a.building.c,a.location),true));
     const hint=document.createElement("p");hint.textContent=game?(game.outdoor?L("목적지 건물 옆 E 카드 또는 미니게임 메뉴에서 챌린지를 시작하세요.","Start the challenge beside the destination through E or the arcade menu."):L("실내 미니게임에서 성공해야 다음 이야기로 진행됩니다. 입구로 들어가 E를 눌러 주세요.","Win the indoor mini-game to continue. Enter the building and press E.")):L("목적지 건물 옆에서 E를 눌러 NPC와 대화하세요.","Press E beside the destination building to talk.");sec.append(hint);
     sec.append(button(L("진행 저장하고 보류","Save and pause"),()=>{
      storyCategory="";storyQuery="";storyPage=0;storyFilter="available";stories.pause();
     }));
     sec.append(button(L("포기 (진행 초기화)","Abandon (reset progress)"),()=>{if(confirm(L("이 이야기의 진행을 초기화할까요?","Reset progress in this story?")))stories.cancel();}));
    }
    if(st.ready){
     const cat=document.createElement("select");cat.setAttribute("aria-label",L("스토리 유형","Story category"));
     for(const [id,label] of Object.entries({"":["모든 유형","All categories"],...stories.categories})){const o=document.createElement("option");o.value=id;o.textContent=L(...label);cat.append(o);}
     cat.value=storyCategory;cat.onchange=()=>{storyCategory=cat.value;storyPage=0;showTab("quests");};
     const filter=document.createElement("select");filter.setAttribute("aria-label",L("퀘스트 상태","Quest status"));
     for(const [id,label] of [["available",L("진행 가능","Available")],["paused",L("보류한 이야기","Paused stories")+" ("+st.paused+")"],["all",L("모든 이야기","All stories")],["done",L("완료한 이야기","Completed")]]){const o=document.createElement("option");o.value=id;o.textContent=label;filter.append(o);}
     filter.value=storyFilter;filter.onchange=()=>{storyFilter=filter.value;storyPage=0;showTab("quests");};sec.append(cat,filter);
     const lookup=document.createElement("input");lookup.type="search";lookup.id="gk-story-search";
     lookup.placeholder=L("이야기, NPC, 건물 검색","Search stories, NPCs or buildings");lookup.setAttribute("aria-label",lookup.placeholder);
     lookup.value=storyQuery;const rows=document.createElement("div");rows.id="gk-story-results";sec.append(lookup,rows);
     const candidates=stories.list(storyCategory).filter(q=>{
      if(storyFilter==="paused")return q.pausedStep!=null;
      if(storyFilter==="done")return q.done;
      return storyFilter==="all"||(q.unlocked&&!q.done);
     });
     if(storyFilter==="available")candidates.sort((a,b)=>Number(b.pausedStep!=null)-Number(a.pausedStep!=null));
     lookup.oninput=()=>{storyQuery=lookup.value;storyPage=0;drawStories();};
     function drawStories(){
      rows.replaceChildren();
      const needle=storyQuery.trim().toLocaleLowerCase(),all=candidates.filter(q=>!needle||
       [q.title,q.npc,q.location,q.building?.b?.d,q.building?.b?.n,q.building?.b?.en].some(value=>value?.toLocaleLowerCase().includes(needle)));
      const pageSize=6;storyPage=Math.min(storyPage,Math.max(0,Math.ceil(all.length/pageSize)-1));
      for(const q of all.slice(storyPage*pageSize,(storyPage+1)*pageSize)){
       const row=document.createElement("article");row.className="gm-q"+(q.done?" done":"");
       const title=document.createElement("b");title.textContent=(q.done?"✓ ":q.unlocked?"":"🔒 ")+q.title;
       const intro=document.createElement("p");intro.textContent=q.intro;
       const meta=document.createElement("small");const stages=q.pausedStep==null?q.total:L("보류 ","Paused ")+(q.pausedStep+1)+"/"+q.total;meta.textContent=q.npc+" / "+q.location+" / "+stages+L(" 단계"," stages")+" / "+q.xp+" XP";row.append(title,intro,meta);
       if(q.decision){const choice=document.createElement("small");choice.textContent=q.decision;row.append(choice);}
       if(!q.unlocked){const prereq=document.createElement("small");prereq.textContent=L("선행: ","Requires: ")+q.requires.join(", ");row.append(prereq);}
       else if(!q.done&&!q.active){const start=button(q.pausedStep==null?L("퀘스트 수락","Accept quest"):L("이어서 하기","Resume story"),()=>stories.start(q.id),true);start.disabled=!!st.active;row.append(start,button(q.pausedStep==null?L("시작 장소 지도","Start location map"):L("재개 장소 지도","Resume location map"),()=>focusDestination(q.building,q.building.c,q.location)));}
       rows.append(row);
      }
      if(!all.length){const empty=document.createElement("p");empty.textContent=L("이 조건의 이야기가 없어요. 다른 유형이나 상태를 선택해 보세요.","No matching stories. Try another category or status.");rows.append(empty);}
      if(all.length>pageSize){const prev=button(L("이전","Previous"),()=>{storyPage--;drawStories();}),next=button(L("다음","Next"),()=>{storyPage++;drawStories();});prev.disabled=storyPage===0;next.disabled=(storyPage+1)*pageSize>=all.length;const page=document.createElement("small");page.textContent=(storyPage+1)+"/"+Math.ceil(all.length/pageSize);rows.append(prev,page,next);}
     }
     drawStories();
    }
   }
   const gs=K.waterbirds?.gooseStatus?.();
   if(gs){const sec=section(L("🪿 QUACKIST (창작)","🪿 QUACKIST (fictional)"),L("오리연못 주변 거위 12m 안에서 G로 빙의하세요. 두 동료를 모아 캠퍼스 연구에 도전하세요.","Press G within 12 m of a goose near the pond. Recruit two companions to tackle campus research."));const p=document.createElement("p");p.textContent=L("점령 ","Captured ")+gs.captured+" / "+L("보급소 ","Supply stations ")+gs.supplies+" / "+(gs.peace?L("평화 협정 완료","Peace treaty signed"):gs.degree?L("꽥꽥 공학사","Honk Engineering degree"):L("식당, 강의동, 도서관 학위","Degree: food, lecture, library"));sec.append(p);sec.append(button(L("가까운 거위 지도","Nearest goose map"),()=>{const c=K.waterbirds.nearestGoosePoint?.();if(c)focusDestination(null,c,L("가까운 거위 (현재 위치, 이동할 수 있음)","Nearest goose (current position, may move)"));else K.toast?.(L("빙의 가능한 거위가 없어요.","No available goose."));}));}
   const event=K.campusEvents?.current();
   if(event){
    const ev=section(L("캠퍼스 이벤트 (창작)","Campus event (fictional)"),event.title+" / "+event.hours);
    const p=document.createElement("p");p.textContent=event.location+" — "+event.hint+" / "+event.xp+" XP";ev.append(p);
    const status=document.createElement("p");status.textContent=event.claimed?L("오늘 보상 수령 완료","Reward collected today"):event.active?L("건물 옆에서 E로 방문하면 완료","Visit the building with E to complete"):L("시작 예정","Upcoming");ev.append(status);
    ev.append(button(L("목적지 지도","Destination map"),()=>focusDestination(event.building,event.building.c,event.location)));
   }
   const berry=K.strawberryParty?.status();
   if(berry){
    const sec=section(L("🍓 딸기파티 (창작)","🍓 Strawberry Party (fictional)"),berry.done?L("배달 완료! 120 XP","Delivery complete! 120 XP"):berry.active?(berry.step+1)+"/4 "+berry.title:L("캠퍼스에 딸기를 배달해 보세요.","Deliver strawberries around campus."));
    if(!berry.done&&!berry.active)sec.append(button(L("배달 시작","Start delivery"),()=>K.strawberryParty.start(),true));
    else{
     sec.append(button(L("목적지 지도","Destination map"),()=>focusDestination(berry.building,berry.point,berry.title)));
     if(berry.done||berry.step===3){
      const action=button(berry.done?L("딸기왕 도전 (60 XP)","Berry champion (60 XP)"):L("피크닉 열기","Start picnic"),()=>{if(berry.done){closeMenu();K.strawberryParty.openContest();}else K.strawberryParty.advance();},true);
      action.disabled=!berry.near;sec.append(action);
      if(!berry.near){const p=document.createElement("p");p.textContent=L("잔디밭에 도착한 뒤 다시 열어 주세요.","Return to this menu when you reach the lawn.");sec.append(p);}
      if(berry.champion){const p=document.createElement("p");p.textContent=L("✓ 딸기왕 보상 수령 완료","✓ Champion reward collected");sec.append(p);}
     }else{const p=document.createElement("p");p.textContent=L("건물 옆에서 E로 방문하세요.","Visit the building with E.");sec.append(p);}
    }
   }
   const research=K.nupzukiResearch?.status();
   if(research){
    const sec=section(L("🧪 넙죽이 공동연구 (창작)","🧪 Nupzuki research (fictional)"),research.claimed?L("오늘 보고서 제출 완료","Today's report submitted"):research.active?research.partner+" / "+research.step+"/2":L("동료 넙죽이와 두 연구 장소의 관측 기록을 모아 보세요.","Collect observations at two sites with a Nupzuki companion."));
    if(!research.claimed&&!research.active){
     const start=button(L("공동연구 시작","Start research"),()=>K.nupzukiResearch.start(),true);start.disabled=!research.hasPartner;sec.append(start);
     if(!research.hasPartner)sec.append(button(L("넙죽이 동료 고르기","Choose companion"),()=>{closeMenu();K.nupzuki?.open();}));
    }else if(research.active){
     const p=document.createElement("p");p.textContent=research.location+(research.partnerReady?"":L(" / 처음 동료와 다시 동행하세요."," / Reinvite your original companion."));sec.append(p);
     sec.append(button(L("목적지 지도","Destination map"),()=>focusDestination(research.building,research.point,research.location)));
     if(research.step===2){
      const question=document.createElement("p");question.textContent=L("재현 가능한 연구를 위해 어떤 기록을 남겨야 할까요?","What should you keep to make research reproducible?");sec.append(question);
      research.choices.forEach((label,i)=>{const b=button(label,()=>K.nupzukiResearch.answer(i));b.disabled=!research.canReport;sec.append(b);});
     }else{const p=document.createElement("p");p.textContent=L("건물 옆에서 E로 방문해 관측을 기록하세요.","Visit with E to record your observation.");sec.append(p);}
    }
   }
   const list=section(L("탐험 퀘스트","Exploration quests"),L("건물과 캠퍼스를 돌아다니며 경험치를 모아 보세요.","Explore buildings and collect experience."));
   for(const q of quests){const n=R.progress(q),done=!!S.done[q.id],row=document.createElement("article");row.className="gm-q"+(done?" done":"");const title=document.createElement("b"),desc=document.createElement("small"),bar=document.createElement("div"),fill=document.createElement("i");title.textContent=(done?"✓ ":"")+q.t;desc.textContent=n+"/"+q.goal+"  /  "+q.xp+" XP";bar.className="pg";fill.style.width=Math.min(100,n/q.goal*100)+"%";bar.append(fill);row.append(title,desc,bar);list.append(row);}
  }else if(currentTab==="arcade"){
   const games=(K.arcade?.list()||[]).filter(g=>!g.club&&!g.lab);
   const intro=section(L("🎮 캠퍼스 실내·야외 미니게임","🎮 Indoor and outdoor campus arcade"),L("실내는 입장 후 E, 야외는 해당 건물 옆 E 카드에서 실행합니다. 첫 성공 12~18 XP, 반복 성공 3~5 XP(게임당 하루 2회, 하루 총 반복 30 XP 제한).","Press E inside for indoor games, or use the building card beside outdoor stations. First win 12–18 XP; repeat wins 3–5 XP (two per game day, 30 repeat XP per day total)."));
   intro.append(button(L("동아리 전용 미니게임 64종 →","64 club challenges →"),()=>showTab("clubs"),true),button(L("연구실 전용 미니게임 ","Research lab challenges ")+(K.arcade?.labs?.().length||0)+" →",()=>showTab("labs"),true));
   for(const g of games){
    if(!g.exists)continue;
    const row=document.createElement("article");row.className="gm-q";
    const title=document.createElement("b");title.textContent=g.icon+" "+g.title;
    const desc=document.createElement("p");desc.textContent=g.hint;
    const meta=document.createElement("small");meta.textContent=(g.outdoor?L("야외 · ","Outdoor · "):L("실내 · ","Indoor · "))+g.location+" / "+L("완료 ","Clears ")+g.clears+" / "+g.first+" XP";
    row.append(title,desc,meta,button(g.outdoor?L("건물 지도","Building map"):L("입구 지도","Entrance map"),()=>g.outdoor?focusDestination(g.building,g.point,g.location):focusDestination(null,g.point,g.location)));
    const play=button(L("플레이","Play"),()=>{closeMenu();K.arcade.openGame(g.id);},true);play.disabled=!g.near;row.append(play);intro.append(row);
   }
  }else if(currentTab==="clubs"){
   const clubs=K.arcade?.clubs?.()||[],stories=K.campusStories?.list("clubroom")||[],active=K.campusStories?.status().active;
   const intro=section(L("🏠 KAIST 동아리 체험 지도","🏠 KAIST club activity directory"),L("공개 자료에 있는 동방 건물·호실과 출처를 안내합니다. 실내 방 배치도는 확인되지 않아 게임은 해당 건물 앞에서 가상 체험으로 실행됩니다. 동방이 공개되지 않은 팀은 동연 안내 거점의 가상 부스로 표시합니다.","Published club locations and sources are shown. The floor plans are unverified, so activities run virtually at the building exterior. Clubs without published rooms use a fictional fair booth at the Clubs Union information hub."));
   const filters=document.createElement("select");filters.id="ka-club-filter";filters.setAttribute("aria-label",L("위치 확인 상태","Location evidence"));
   for(const [id,label] of [["all",L("전체 동아리·학생단체","All clubs and student groups")],["published",L("건물·층·호실 공개 자료","Published building/floor/room")],["fair",L("동방 미확인: 가상 부스","Unverified rooms: fictional booths")],["near",L("현재 위치 주변","Near me")]]){const opt=document.createElement("option");opt.value=id;opt.textContent=label;filters.append(opt);}filters.value=clubFilter;
   const select=document.createElement("select");select.id="ka-menu-club";select.setAttribute("aria-label",L("동아리 선택","Select a club"));
   const details=document.createElement("div");details.className="ka-club-card-list";
   const render=()=>{
    details.replaceChildren();const c=clubs.find(x=>x.id===select.value);if(!c)return;
    selectedClub=c.id;const name=document.createElement("h3");name.textContent=c.name+" · "+c.activity;
    const loc=document.createElement("p");loc.textContent=c.site+" "+c.roomLabel;
    const precision=document.createElement("small");precision.textContent=c.precision==="room"?L("공식/동아리 공개 호실 (이전 여부는 재확인 필요)","Published room (relocation not independently checked)"):c.precision==="floor"?L("건물·층 확인, 호수 미공개","Building and floor published; room number unpublished"):c.precision==="building"?L("건물 확인, 호수 미공개","Building published; room number unpublished"):c.precision==="reported"?L("학생 위키 기록; 최신 배정 미확인","Student wiki record; current allocation unverified"):L("실제 동방 미확인 — 동연 안내 거점의 창작 부스","Actual room unverified — fictional booth at the Clubs Union hub");
    const source=document.createElement("a");source.textContent=L("위치·활동 출처 확인","Check location/activity source");source.href=c.source;source.target="_blank";source.rel="noopener noreferrer";
    details.append(name,loc,precision,source,button(L("건물 지도","Building map"),()=>focusDestination(c.building,c.point,c.site+" "+c.name+" / "+c.roomLabel)));
    for(const g of c.games){
     const row=document.createElement("article");row.className="gm-q ka-club-game";row.dataset.gameId=g.id;
     const title=document.createElement("b");title.textContent=g.icon+" "+g.title;
     const hint=document.createElement("p");hint.textContent=g.hint;
     const meta=document.createElement("small");meta.textContent=L("성공 횟수 ","Clears ")+g.clears+" / "+L("최초 ","First ")+g.first+" XP / "+L("반복 ","Repeat ")+g.repeat+" XP";
     const play=button(L("미니게임 시작","Play mini-game"),()=>{closeMenu();K.arcade.openGame(g.id);},true);play.disabled=!g.near;
     row.append(title,hint,meta,play);const q=stories.find(q=>q.id===g.id);
     if(q){const qtext=document.createElement("p");qtext.textContent=q.intro;row.append(qtext);
      if(q.done){const done=document.createElement("small");done.textContent=L("✓ 스토리 완료","✓ Story completed");row.append(done);}
      else if(q.active){row.append(button(L("진행 중인 스토리","Active story"),()=>showTab("quests")));}
      else{const start=button(!q.unlocked?L("첫 스토리 완료 후 해금","Unlocked after first story"):q.pausedStep!=null?L("이어서 하기","Resume story"):L("스토리 수락","Accept story"),()=>{if(K.campusStories.start(q.id)){storyCategory="clubroom";storyPage=0;showTab("quests");}},true);start.disabled=!q.unlocked||!!active;row.append(start);}
     }
     details.append(row);
    }
   };
   const populate=()=>{select.replaceChildren();const pool=clubs.filter(c=>clubFilter==="all"||(clubFilter==="published"&&c.precision!=="fair")||(clubFilter==="fair"&&c.precision==="fair")||(clubFilter==="near"&&c.near));
    for(const c of pool){const opt=document.createElement("option");opt.value=c.id;opt.textContent=c.name+" / "+c.site+(c.precision==="fair"?L(" (가상 부스)"," (fictional booth)"):"");select.append(opt);}
    if(pool.some(c=>c.id===selectedClub))select.value=selectedClub;else if(pool.length)select.value=pool[0].id;
    if(pool.length)render();else{details.replaceChildren();const p=document.createElement("p");p.textContent=L("해당 조건의 동아리가 없습니다.","No clubs match this filter.");details.append(p);}
   };
   filters.onchange=()=>{clubFilter=filters.value;populate();};select.onchange=render;intro.append(filters,select,details);populate();
  }else if(currentTab==="labs"){
   const labs=K.arcade?.labs?.()||[],stories=K.campusStories?.list("lab")||[],active=K.campusStories?.status().active;
   const lookup=new Map(stories.map(q=>[q.id,q]));
   const intro=section(L("🧪 KAIST 연구실 탐험 도감","🧪 KAIST research lab atlas"),L("연구실 이름·공개 연구 분야·위치 자료를 기반으로 한 가상 체험입니다. 공개 사무실은 실험실 호실과 구분하며, 개별 위치 미확인 연구실은 학과 안내 거점에 연결됩니다. 모든 게임은 건물 밖에서 진행합니다.","Fictional activities based on published lab names, research areas and locations. Published offices are distinguished from lab rooms; unverified lab locations use department hubs. Activities run outside buildings."));
   const stats=document.createElement("p");stats.textContent=L("연구실 ","Labs ")+labs.length+" / "+L("연구 스토리 완료 ","Research stories cleared ")+stories.filter(q=>q.done).length+"/"+stories.length;intro.append(stats);
   const depts=document.createElement("select");depts.id="ka-lab-dept";depts.setAttribute("aria-label",L("학과 선택","Choose department"));
   const opt=(select,value,label)=>{const o=document.createElement("option");o.value=value;o.textContent=label;select.append(o);};
   opt(depts,"all",L("전체 학과","All departments"));for(const d of [...new Set(labs.map(l=>l.department))].sort((a,b)=>a.localeCompare(b)))opt(depts,d,d);depts.value=labDept;if(!depts.value)depts.value=labDept="all";
   const filters=document.createElement("select");filters.id="ka-lab-filter";filters.setAttribute("aria-label",L("위치 확인 상태","Location evidence"));
   for(const [v,t] of [["all",L("모든 연구실","All labs")],["published",L("개별 위치 공개","Individual location published")],["hub",L("학과 안내 거점","Department hub only")],["near",L("현재 위치 주변","Near me")]])opt(filters,v,t);filters.value=labFilter;
   const search=document.createElement("input");search.type="search";search.id="ka-lab-search";search.placeholder=L("연구실·분야·건물 검색","Search lab, field, building");search.setAttribute("aria-label",search.placeholder);search.value=labSearch;
   const select=document.createElement("select");select.id="ka-menu-lab";select.setAttribute("aria-label",L("연구실 선택","Choose research lab"));
   const details=document.createElement("div");details.className="ka-club-card-list";
   const sourceLink=(url,label)=>{const a=document.createElement("a");a.href=url;a.textContent=label;a.target="_blank";a.rel="noopener noreferrer";return a;};
   const render=()=>{
    details.replaceChildren();const l=labs.find(x=>x.id===select.value);if(!l)return;selectedLab=l.id;
    const name=document.createElement("h3");name.textContent=l.name+" · "+l.department;
    const field=document.createElement("p");field.textContent=L("연구 분야: ","Research area: ")+l.field;
    const loc=document.createElement("p");loc.textContent=l.location;
    details.append(name,field,loc,sourceLink(l.source,L("공개 연구실·위치 자료","Public lab/location source")));
    if(l.homepage){const hs=l.homepageStatus==="read"?L("홈페이지 내용 확인","Homepage content reviewed"):l.homepageStatus==="partial"?L("홈페이지 일부만 확인 · 학과 자료 보완","Homepage partly readable; department source supplemented"):L("홈페이지 열람 불가 · 학과 공개 자료 사용","Homepage unavailable; department source used");const note=document.createElement("small");note.textContent=hs;details.append(note,sourceLink(l.homepage,L("연구실 자체 홈페이지","Lab homepage")));}
    if(l.locationSource)details.append(sourceLink(l.locationSource,L("학과 안내 자료","Department reference")));
    if(l.nameSource)details.append(sourceLink(l.nameSource,L("연구실 이름 자료","Lab name reference")));
    const mapBtn=button(L("건물 지도","Building map"),()=>focusDestination(l.building,l.point,l.name+" / "+l.location));mapBtn.disabled=!l.building;details.append(mapBtn);
    const g=l.game,q=lookup.get(g.id),row=document.createElement("article");row.className="gm-q ka-lab-game";row.dataset.gameId=g.id;
    const title=document.createElement("b");title.textContent=g.icon+" "+g.title;
    const hint=document.createElement("p");hint.textContent=g.hint;
    const meta=document.createElement("small");meta.textContent=L("성공 횟수 ","Clears ")+g.clears+" / "+g.first+" XP / "+L("반복 ","Repeat ")+g.repeat+" XP";
    const play=button(L("연구 미니게임 시작","Play research game"),()=>{closeMenu();K.arcade.openGame(g.id);},true);play.disabled=!g.near;row.append(title,hint,meta,play);
    if(q){const p=document.createElement("p");p.textContent=q.intro;row.append(p);if(q.done){const d=document.createElement("small");d.textContent=L("✓ 연구 스토리 완료","✓ Research story completed");row.append(d);}else if(q.active)row.append(button(L("진행 중인 연구","Active research"),()=>showTab("quests")));else{const start=button(q.pausedStep!=null?L("이어서 하기","Resume story"):L("연구 퀘스트 수락","Accept research quest"),()=>{if(K.campusStories.start(q.id)){storyCategory="lab";storyPage=0;showTab("quests");}},true);start.disabled=!q.unlocked||!!active;row.append(start);}}
    details.append(row);
   };
   const populate=()=>{const term=labSearch.trim().toLowerCase(),pool=labs.filter(l=>(labDept==="all"||l.department===labDept)&&(labFilter==="all"||(labFilter==="published"&&l.precision!=="hub")||(labFilter==="hub"&&l.precision==="hub")||(labFilter==="near"&&l.near))&&(!term||[l.name,l.department,l.field,l.location,l.id].join(" ").toLowerCase().includes(term)));
    select.replaceChildren();for(const l of pool)opt(select,l.id,l.name+" / "+l.location);
    if(pool.some(l=>l.id===selectedLab))select.value=selectedLab;else if(pool.length)select.value=pool[0].id;
    if(pool.length)render();else{details.replaceChildren();const p=document.createElement("p");p.textContent=L("해당 조건의 연구실이 없습니다.","No matching labs.");details.append(p);}
   };
   depts.onchange=()=>{labDept=depts.value;populate();};filters.onchange=()=>{labFilter=filters.value;populate();};search.oninput=()=>{labSearch=search.value;populate();};select.onchange=render;intro.append(depts,filters,search,select,details);populate();
   const legacy=section(L("기존 연구 콘텐츠","Existing research activities"),L("기존 넙죽이 공동연구와 캠퍼스 연구 스토리도 계속 플레이할 수 있습니다.","The existing Neopjuki research and campus research stories remain playable."));
   legacy.append(button(L("공동연구·기존 연구 퀘스트","Joint research and existing research quests"),()=>{storyCategory="research";storyPage=0;showTab("quests");}));
  }else if(currentTab==="campus"){
   const count=Object.keys(S.seen).length;
   section(L("KAIST 캠퍼스","KAIST campus"),L("실제 캠퍼스 건물과 학생 문화를 바탕으로 만든 오픈월드입니다.","An open world inspired by the real campus and student culture."));
   body.append(button(L("큰 캠퍼스 지도","Open campus map"),openMap,true),button(L("연구실 탐험 도감","Research lab atlas"),()=>showTab("labs")));
   if(K.nupzuki){const st=K.nupzuki.status();body.append(button(L("넙죽이 도감","Neopjuki collection")+" "+st.collected+"/"+st.total,()=>{closeMenu();K.nupzuki.open();}));}
   body.append(button(L("로어 수첩 열기 (L)","Open lore journal (L)"),()=>{closeMenu();dispatchEvent(new KeyboardEvent("keydown",{code:"KeyL",key:"l",bubbles:true}));}));
   const p=document.createElement("p");p.className="gm-note";p.textContent=L("발견한 건물 "+count+"곳. 새로운 장소를 방문하면 경험치를 얻습니다.","Buildings discovered: "+count+". Visit new places to earn XP.");body.append(p);
  }else if(currentTab==="online"){
   section(L("친구와 같은 캠퍼스에서","Meet friends on campus"),L("광장 방에 들어가면 이 캠퍼스에 온 사람들을 바로 만나요. 친구끼리만 놀려면 새 방을 만들어 초대 링크를 보내세요.","Join the plaza to meet everyone on this campus right away. For just your friends, make a new room and send the invite link."));
   if(!K.net?.online&&K.play)body.append(button(L("👥 광장에 들어가기","👥 Join the plaza"),()=>{closeMenu();K.play.joinPlaza();},true));
   body.append(button(L("멀티플레이 창 열기","Open multiplayer"),()=>{closeMenu();$("b-multi")?.click();},!(!K.net?.online&&K.play)));
   const status=document.createElement("p");status.className="gm-note";status.textContent=K.net?.online?L("온라인 연결됨","Connected"):L("현재 오프라인 플레이 중","Currently playing offline");body.append(status);
  }else{
   section(L("게임 설정","Game settings"),L("게임 시계는 현실 시계와 독립적으로 흐릅니다.","The game clock runs independently of real-world time."));
   if(window.Panels){body.append(button(L("UI 배치 편집 (F2)","Edit UI layout (F2)"),()=>{closeMenu();Panels.edit(true);}),button(L("UI 배치 초기화","Reset UI layout"),()=>Panels.resetAll()),button(L("목표 패널 열기","Show goals"),()=>{Panels.get("tracker")?.open();closeMenu();}));}
   body.append(button(L("언어 전환","Switch language"),()=>{$("b-lang")?.click();}));
   body.append(button(L("조작 도움말","Controls and help"),()=>{closeMenu();$("b-help")?.click();}));
   for(const b of oldMenu.querySelectorAll("button:not(#b-multi):not(#b-help):not(#b-lang)"))body.append(button(b.getAttribute("aria-label")||b.title||b.textContent,()=>{closeMenu();b.click();}));
  }
 }
 function pauseOverlay(){if(overlayPaused)return;const current=K.clock?.speed;resumeSpeed=Number.isFinite(current)?current:1;K.clock?.pause();overlayPaused=true;}
 function resumeOverlay(){if(!overlayPaused)return;K.clock?.setSpeed(resumeSpeed);overlayPaused=false;}
 function openMenu(tab="char"){if(!menu.open&&document.querySelector("dialog[open]"))return;K.player?.clearInput?.();K.closeCard?.();pauseOverlay();if(!menu.open)menu.showModal();showTab(tab);document.body.classList.add("gk-menu-open");$("gk-menu-close").focus();}
 function closeMenu(){if(menu.open)menu.close();document.body.classList.remove("gk-menu-open");if(!map.open)resumeOverlay();}
 menu.addEventListener("close",()=>{if(!menu.open&&!map.open){document.body.classList.remove("gk-menu-open");resumeOverlay();}});
 $("gk-menu-close").addEventListener("click",closeMenu);menu.addEventListener("click",e=>{if(e.target===menu)closeMenu();});
 // Large map based on the same public campus.json geometry used by the 3D world.
 const map=document.createElement("dialog");map.id="kaist-map";map.setAttribute("aria-label",L("KAIST 캠퍼스 지도","KAIST campus map"));
 map.innerHTML='<div class="map-head"><strong id="gk-map-title">'+L("KAIST 캠퍼스 안내도","KAIST campus map")+'</strong><input id="gk-map-search" type="search" placeholder="'+L("건물, 번호, 주소, 대전 장소, 역, 가게 검색","Search buildings, addresses, Daejeon places, stations, shops")+'"><button type="button" id="gk-map-interiors" aria-pressed="false">'+L("실내 입장","Enterable")+'</button><button type="button" id="gk-map-close" autofocus aria-label="'+L("지도 닫기","Close map")+'">✕</button></div><div class="map-results" id="gk-map-results"></div><canvas id="gk-map-canvas"></canvas><p class="gm-note" id="gk-map-status">'+L("드래그하거나 지도에 초점을 두고 방향키로 이동하세요. 두 손가락이나 휠로 확대할 수 있습니다.","Drag to pan, or focus the map and use the arrow keys. Pinch or scroll to zoom.")+'</p>';
 document.body.append(map);const cv=$("gk-map-canvas"),ctx=cv.getContext("2d"),results=$("gk-map-results"),search=$("gk-map-search");
 const interiorsButton=$("gk-map-interiors");
 const entrances=new Map(K.interiors.entries.map(e=>[e.building,e]));
 const mapTools=document.createElement("div");
 mapTools.className="gk-map-tools";
 for(const [sign,factor,label] of [["−",1/1.4,L("지도 축소","Zoom out")],["+",1.4,L("지도 확대","Zoom in")]]){
  const control=button(sign,()=>zoomMap(factor));control.setAttribute("aria-label",label);control.title=label;mapTools.append(control);
 }
 // 대전 어디서든 지도를 멀리 옮긴 뒤 내 자리로 돌아오는 단추.
 {const label=L("내 위치로","Centre on me"),control=button("⌖",()=>{if(!view)initView();view.x=K.player.pos.x;view.z=K.player.pos.z;view.s=Math.max(view.s,.35);requestMapDraw();});control.setAttribute("aria-label",label);control.title=label;mapTools.append(control);}
 for(const [type,label] of [["steps",L("계단","Stairs")],["cycle",L("자전거길","Cycleway")]]){
  const key=document.createElement("span");key.className=type;key.textContent=label;mapTools.append(key);
 }
 cv.before(mapTools);
 const mapInstructions=$("gk-map-status").textContent;
 const nav=window.KaistWayfinding(K,entrances);K.wayfinding=nav;
 const status=$("gk-map-status"),footer=document.createElement("div");
 footer.className="gk-map-footer";status.replaceWith(footer);footer.append(status);
 const cityDirectory = document.createElement("a");
 const cityDirectoryURL = new URL("daejeon.html",location.href);
 const currentParams = new URLSearchParams(location.search);
 for (const key of ["lang","gfx"]) if(currentParams.has(key)) cityDirectoryURL.searchParams.set(key,currentParams.get(key));
 cityDirectory.href = cityDirectoryURL.href;
 cityDirectory.textContent = L("대전 시내 둘러보기","Explore Daejeon");
 footer.append(cityDirectory);
 let selection=null;
 const guide=button(L("여기로 안내","Guide me here"),()=>{if(selection){nav.pin(selection);map.close();updateGuide();}});
 const clearGuide=button(L("지정 해제","Clear pin"),()=>{nav.clear();selection=null;selected=null;selectedPoint=null;showGuideOnMap();if(selectedPoint&&view){[view.x,view.z]=selectedPoint;}updateGuide();requestMapDraw();});
 guide.id="gk-guide-start";clearGuide.id="gk-guide-clear";footer.append(guide,clearGuide);
 const guideInfo=button("",()=>{const t=nav.current();if(t)focusDestination(t.building,t.point,t.label);});
 guideInfo.id="gk-guide-info";miniPanel.append(guideInfo);
 let view=null,drag=null,selected=null,selectedPoint=null;
 function updateGuide(){
  const t=nav.current();guideInfo.hidden=!t;if(!t)return;
  const d=nav.distance(t,K.player.pos);
  const dist=d<=8?L("도착","Arrived"):d>=1000?(d/1000).toFixed(1)+" km":Math.round(d)+" m";
  const msg="⚑ "+dist+" / "+t.label;
  if(guideInfo.textContent!==msg){guideInfo.textContent=msg;guideInfo.title=msg;}
 }
 function showGuideOnMap(){
  const t=nav.current();guide.hidden=!selection;clearGuide.hidden=!nav.manual;
  status.textContent=selection?.label||t?.label||mapInstructions;
  if(!selection&&t){selected=t.building;selectedPoint=t.point;}
 }
 function choose(B,c,label){
  selection=nav.destination(B,c,label);if(!selection)return;
  selected=B||null;selectedPoint=selection.point;if(!view)initView();
  view.x=selectedPoint[0];view.z=selectedPoint[1];view.s=Math.max(view.s,1);
  showGuideOnMap();requestMapDraw();
 }
 updateGuide();let guideElapsed=0;
 K.onFrame(dt=>{guideElapsed+=dt;if(guideElapsed>=.25){guideElapsed=0;updateGuide();}});

 let drawCampusLayer,cityLayer;
 let mapDrawQueued=false;
 function requestMapDraw(){
  if(!map.open || mapDrawQueued)return;
  mapDrawQueued=true;
  requestAnimationFrame(()=>{
   mapDrawQueued=false;
   drawMap();
  });
 }
 function outsideCampus(){const b=K.bounds,p=K.player.pos;return K.player.inCity||p.x<b[0]||p.x>b[2]||p.z<b[1]||p.z>b[3];}
 function initView(){
  const b=K.bounds,p=K.player.pos;
  // 시내에 나가 있으면 캠퍼스 대신 내 자리를 가운데에 둔다.
  if(outsideCampus()){view={x:p.x,z:p.z,s:.35};return;}
  view={x:(b[0]+b[2])/2,z:(b[1]+b[3])/2,s:Math.min(cv.clientWidth/(b[2]-b[0]),cv.clientHeight/(b[3]-b[1]))*.92};
 }
 function drawMap(){
  if(!map.open)return;const rect=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),w=Math.max(1,rect.width),h=Math.max(1,rect.height);
  const bitmapWidth=Math.round(w*dpr),bitmapHeight=Math.round(h*dpr);
  if(cv.width!==bitmapWidth)cv.width=bitmapWidth;
  if(cv.height!==bitmapHeight)cv.height=bitmapHeight;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.fillStyle="#e3e7da";ctx.fillRect(0,0,w,h);if(!view)initView();
  const X=x=>(x-view.x)*view.s+w/2,Z=z=>(z-view.z)*view.s+h/2;
  const path=pts=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(X(p[0]),Z(p[1])):ctx.moveTo(X(p[0]),Z(p[1])));};
  cityLayer ||= K.cityMapLayer ||= window.KaistCityMap?.(K,requestMapDraw);
  cityLayer?.drawBase(ctx,view,w,h);
  drawCampusLayer ||= window.KaistMapLayer(K.D,K.buildings,{labels:true});
  drawCampusLayer(ctx,view,w,h);
  cityLayer?.drawLabels(ctx,view,w,h);
  const p=K.player.pos;ctx.fillStyle="#df655f";ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(X(p.x),Z(p.z),6,0,Math.PI*2);ctx.fill();ctx.stroke();
  // 보는 방향 화살표(미니맵과 같은 회전)
  ctx.save();ctx.translate(X(p.x),Z(p.z));ctx.rotate(Math.PI-K.player.yaw);ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(5.5,-7);ctx.lineTo(-5.5,-7);ctx.closePath();ctx.fillStyle="#df655f";ctx.fill();ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
  if(selected?.p?.length){ctx.strokeStyle="#f0b33a";ctx.lineWidth=3;for(const ring of [selected.p,...(selected.holes||[])]){path(ring);ctx.closePath();ctx.stroke();}}
  if(selectedPoint){ctx.fillStyle="#f34d75";ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(X(selectedPoint[0]),Z(selectedPoint[1]),8,0,Math.PI*2);ctx.fill();ctx.stroke();}
 }
 function openMap(){if(!map.open){$("gk-map-title").textContent=outsideCampus()?L("대전 시내 지도","Daejeon city map"):L("KAIST 캠퍼스 안내도","KAIST campus map");if(document.querySelector("dialog[open]:not(#gm-menu)"))return;K.player?.clearInput?.();K.closeCard?.();closeMenu();pauseOverlay();map.showModal();view=null;selection=null;selected=null;selectedPoint=null;search.value="";interiorsButton.setAttribute("aria-pressed","false");results.replaceChildren();showGuideOnMap();}requestMapDraw();}
 function focusDestination(B,c,label){openMap();if(map.open&&c)choose(B,c,label);}
 $("gk-map-close").addEventListener("click",()=>map.close());map.addEventListener("close",()=>{if(map.open)return;selected=null;selectedPoint=null;drag=null;if(!menu.open)resumeOverlay();});
 expand.addEventListener("click",openMap);mini.addEventListener("click",openMap);
 cv.tabIndex=0;
 cv.setAttribute("aria-label",L("캠퍼스 지도, 방향키로 이동","Campus map, use arrow keys to pan"));
 cv.setAttribute("aria-keyshortcuts","ArrowLeft ArrowRight ArrowUp ArrowDown");
 const panKeys=new Map([["ArrowLeft",[-1,0]],["ArrowRight",[1,0]],["ArrowUp",[0,-1]],["ArrowDown",[0,1]]]);
 cv.addEventListener("keydown",e=>{
  const step=panKeys.get(e.key);
  if(!step || !map.open || e.ctrlKey || e.altKey || e.metaKey)return;
  e.preventDefault();
  if(!view)initView();
  const distance=64/view.s;
  view.x+=step[0]*distance;view.z+=step[1]*distance;
  requestMapDraw();
 });
 cv.addEventListener("pointerdown",e=>{
  if(!map.open || e.button!==0)return;
  const finger={id:e.pointerId,type:e.pointerType,x:e.clientX,y:e.clientY};
  if(!drag){
   if(!view)initView();
   drag=finger;
  }else if(drag.type==="touch" && finger.type==="touch" && !drag.other){
   drag.other=finger;
  }else return;
  cv.setPointerCapture(e.pointerId);
 });
 cv.addEventListener("pointermove",e=>{
  if(!drag)return;
  const finger=e.pointerId===drag.id?drag:drag.other;
  if(!finger || e.pointerId!==finger.id)return;
  const dx=e.clientX-finger.x,dy=e.clientY-finger.y;
  if(drag.other){
   const fixed=finger===drag?drag.other:drag;
   const before=Math.hypot(finger.x-fixed.x,finger.y-fixed.y);
   const after=Math.hypot(e.clientX-fixed.x,e.clientY-fixed.y);
   const mx=(fixed.x+finger.x)/2,my=(fixed.y+finger.y)/2;
   // Follow the midpoint as well as its scale, even when zoom has reached its limit.
   zoomMap(before>1 && after>1 ? after/before : 1,mx,my,mx+dx/2,my+dy/2);
  }else{
   view.x-=dx/view.s;view.z-=dy/view.s;requestMapDraw();
  }
  finger.x=e.clientX;finger.y=e.clientY;
 });
 const endMapDrag=e=>{
  if(drag?.id===e.pointerId)drag=drag.other||null;
  else if(drag?.other?.id===e.pointerId)delete drag.other;
 };
 cv.addEventListener("pointerup",endMapDrag);cv.addEventListener("pointercancel",endMapDrag);cv.addEventListener("lostpointercapture",endMapDrag);
 cv.addEventListener("wheel",e=>{
  if(!map.open || !e.deltaY)return;
  e.preventDefault();zoomMap(e.deltaY>0?.86:1.16,e.clientX,e.clientY);
 },{passive:false});
 function zoomMap(factor,fromX,fromY,toX=fromX,toY=fromY){
  if(!view)initView();
  const next=Math.max(.012,Math.min(8,view.s*factor));
  if(fromX!==undefined){
   const r=cv.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
   view.x+=(fromX-cx)/view.s-(toX-cx)/next;
   view.z+=(fromY-cy)/view.s-(toY-cy)/next;
  }
  view.s=next;requestMapDraw();
 }
 addEventListener("resize",()=>{if(map.open){drag=null;requestMapDraw();}});
 function mapSearchText(value){
  return String(value||"").trim().toLowerCase().replace(/\s+/g,"");
 }
 const mapTerms=new WeakMap();
 function showMapResults(){
  // Accept street addresses copied with their city and district prefixes.
  const query=search.value.trim().replace(/^(?:대전광역시|대전)\s+/,"").replace(/^유성구\s+/,"");
  const q=mapSearchText(query),indoors=interiorsButton.getAttribute("aria-pressed")==="true";
  results.replaceChildren();
  if(!q && !indoors)return;
  const exact=[],partial=[];
  for(const B of K.buildings){
   const b=B.b,entry=entrances.get(b);
   if(indoors && !entry)continue;
   let terms=mapTerms.get(b);
   if(!terms){
    terms=[b.n,b.en,b.d,b.address,entry?.code,...(entry?.venue||[])].filter(Boolean).map(mapSearchText);
    mapTerms.set(b,terms);
   }
   if(q && terms.includes(q))exact.push(B);
   else if((indoors || partial.length<12) && (!q || terms.some(t=>t.includes(q))))partial.push(B);
  }
  const matches=exact.concat(partial);
  for(const B of indoors?matches:matches.slice(0,12)){
   const b=B.b,entry=entrances.get(b);
   const label=[b.d||entry?.code,(I18N.lang==="en"&&b.en)||b.n||b.en].filter(Boolean).join(" ");
   const address=b.address && b.address!==label ? b.address : "";
   const place=[label,address].filter(Boolean).join(" / ");
   const name=entry?.venue ? place+" ("+L(...entry.venue)+")" : place;
   results.append(button(name,()=>choose(B,B.c,entry?name+L(", 현관",", Entrance"):name)));
  }
  // 대전 시내 장소(동네, 명소, 역, 건물, 정류장, 가게). 목록은 처음 칠 때 받고, 받으면 다시 보여 준다.
  const cityMap=q && !indoors && (K.cityMapLayer||=globalThis.KaistCityMap?.(K,requestMapDraw));
  if(!cityMap)return;
  const room=Math.max(4,12-results.childElementCount),city=cityMap.search(query,room,K.player.pos);
  if(city===null){cityMap.loadSearch()?.then(()=>{if(search.value.trim()&&mapSearchText(search.value.trim().replace(/^(?:대전광역시|대전)\s+/,"").replace(/^유성구\s+/,""))===q)showMapResults();});return;}
  for(const c of city){
   const name=c.name+" ("+c.kind+")";
   results.append(button(name,()=>choose(null,c.point,c.name)));
  }
 }
 search.addEventListener("input",showMapResults);
 search.addEventListener("focus",()=>{(K.cityMapLayer||=window.KaistCityMap?.(K,requestMapDraw))?.loadSearch();});
 interiorsButton.addEventListener("click",()=>{
  interiorsButton.setAttribute("aria-pressed",String(interiorsButton.getAttribute("aria-pressed")!=="true"));
  showMapResults();
 });
 // Action dock, keeping legacy buttons in DOM for other modules.
 const dock=document.createElement("nav");dock.id="hx-bar";dock.setAttribute("aria-label",L("게임 행동 메뉴","Game actions"));
 const items=[["menu","☰",L("메뉴","Menu"),()=>openMenu("char")],["map","🗺️",L("지도","Map"),openMap],["quest","📜",L("퀘스트","Quests"),()=>openMenu("quests")],["arcade","🎮",L("미니게임","Arcade"),()=>openMenu("arcade")],["nupzuki","🟦",L("넙죽이","Neopjuki"),()=>K.nupzuki?.open()],["goose","🪿",L("거위 (G)","Goose (G)"),()=>{if(!document.querySelector("dialog[open]")&&$("card").hidden)K.waterbirds?.toggleGoose?.();}],["online","🌐",L("함께","Online"),()=>{$("b-multi")?.click();}],["more","⋯",L("더보기","More"),()=>openMenu("settings")]];
 for(const [id,icon,label,fn] of items){const b=document.createElement("button");b.type="button";b.id="hx-"+id;b.innerHTML='<span class="i" aria-hidden="true">'+icon+'</span><span>'+label+'</span>';b.addEventListener("click",fn);dock.append(b);}
 hud.append(dock);
 // Gwanak panel module is shared; only KAIST-specific handles and quest data are adapted.
 const panelHead=document.createElement("div");panelHead.className="gk-status-head";panelHead.textContent="KAIST Online";$("stat").prepend(panelHead);
 const tracker=document.createElement("section");tracker.id="qn-tracker";tracker.className="panel";const qhead=document.createElement("div");qhead.className="qh";const qtitle=document.createElement("b");qtitle.textContent=L("🎯 목표","🎯 Goals");qhead.append(qtitle);tracker.append(qhead);const list=document.createElement("div");tracker.append(list);hud.append(tracker);
 let goalsExpanded=false;
 let goalsBusy=false,goalsAgain=false;
 function refreshGoals(){
  // 목표 고리 안에서 다시 refreshGoals가 불리면 줄이 두 번 붙던 문제: 그리는 중이면 끝난 뒤 한 번 더 그린다
  if(goalsBusy){goalsAgain=true;return;}goalsBusy=true;try{
  list.replaceChildren();const R=K.rpg,event=K.campusEvents?.current(),berry=K.strawberryParty?.status(),research=K.nupzukiResearch?.status(),story=K.campusStories?.status().active,extra=[];for(const h of K.goalHooks||[]){try{const g=h();if(g)extra.push(g);}catch(e){console.error(e);}}const rank=g=>g.main?-1:g.urgent?0:g.later?2:1;extra.sort((a,b)=>rank(a)-rank(b));/* 메인 이야기, 급한 일(urgent), 보통, 나중(later) 순 */const qs=(R.quests||[]).filter(q=>!R.state.done[q.id]).slice(0,Math.max(0,3-(event?1:0)-(berry?.active?1:0)-(research?.active?1:0)-(story?1:0)-extra.length));
  if(story){
   const row=document.createElement("div");row.className="qr on";
   const ic=document.createElement("span");ic.className="ic";ic.textContent="📚";
   const tx=document.createElement("div");tx.className="tx";const t=document.createElement("div");t.className="t";t.textContent=story.title+" "+(story.step+1)+"/"+story.total;
   const m=document.createElement("div");m.className="m";m.textContent=story.location;tx.append(t,m);
   const go=button("▶",()=>{const g=story.game&&K.arcade?.game(story.game);if(g?.point)focusDestination(null,g.point,g.location);else focusDestination(story.building,story.building.c,story.location);});go.className="go";go.title=L("목적지 지도","Destination map");row.append(ic,tx,go);list.append(row);
  }
  if(event){
   const row=document.createElement("div");row.className="qr on";row.style.setProperty("--qc","var(--teal)");
   const ic=document.createElement("span");ic.className="ic";ic.textContent="🎉";
   const tx=document.createElement("div");tx.className="tx";
   const t=document.createElement("div");t.className="t";t.textContent=event.title;
   const m=document.createElement("div");m.className="m";m.textContent=event.claimed?L("✓ 완료","✓ Complete"):event.location+" / "+event.hours;
   tx.append(t,m);const go=button("▶",()=>openMenu("quests"));go.className="go";go.title=L("이벤트 보기","View event");row.append(ic,tx,go);list.append(row);
  }
  if(berry?.active){
   const row=document.createElement("div");row.className="qr on";row.style.setProperty("--qc","#f34d75");
   const ic=document.createElement("span");ic.className="ic";ic.textContent="🍓";
   const tx=document.createElement("div");tx.className="tx";const t=document.createElement("div");t.className="t";t.textContent=L("딸기파티","Strawberry Party")+" "+(berry.step+1)+"/4";
   const m=document.createElement("div");m.className="m";m.textContent=berry.title;tx.append(t,m);const go=button("▶",()=>openMenu("quests"));go.className="go";go.title=L("딸기파티 보기","View strawberry party");row.append(ic,tx,go);list.append(row);
  }
  if(research?.active){
   const row=document.createElement("div");row.className="qr on";row.style.setProperty("--qc","#89bdf2");
   const ic=document.createElement("span");ic.className="ic";ic.textContent="🧪";
   const tx=document.createElement("div");tx.className="tx";const t=document.createElement("div");t.className="t";t.textContent=L("넙죽이 공동연구","Nupzuki research")+" "+research.step+"/2";
   const m=document.createElement("div");m.className="m";m.textContent=research.step===2?L("보고서 제출","Submit report"):research.location;tx.append(t,m);
   const go=button("▶",()=>openMenu("quests"));go.className="go";go.title=L("공동연구 보기","View research");row.append(ic,tx,go);list.append(row);
  }
  // 놀이 모듈이 많아 목표 줄이 길어지면 앞의 몇 줄만 보이고 나머지는 '더 보기'로 접는다(메인 이야기가 맨 앞)
  const goalCap=matchMedia("(max-width:760px)").matches?3:5,hidden=goalsExpanded?0:Math.max(0,extra.length-goalCap);
  for(const [gi,g] of extra.entries()){
   if(hidden&&gi>=goalCap)break;
   const row=document.createElement("div");row.className="qr on";if(g.color)row.style.setProperty("--qc",g.color);
   const ic=document.createElement("span");ic.className="ic";ic.textContent=g.ic||"⭐";
   const tx=document.createElement("div");tx.className="tx";const t=document.createElement("div");t.className="t";t.textContent=g.t;
   const m=document.createElement("div");m.className="m";m.textContent=g.m||"";tx.append(t,m);
   const go=button("▶",()=>{if(g.go)g.go();else if(g.x!=null)focusDestination(g.building||null,[g.x,g.z],g.place||g.t);});go.className="go";go.title=L("목적지 보기","Show destination");row.append(ic,tx,go);list.append(row);
  }
  if(extra.length>goalCap){
   const row=document.createElement("button");row.type="button";row.className="qr goals-more";row.dataset.goalsMore=goalsExpanded?"less":"more";
   row.textContent=goalsExpanded?L("▲ 접기","▲ Show less"):L(`▼ 할 일 ${hidden}개 더 보기`,`▼ ${hidden} more`);
   row.style.cssText="width:100%;justify-content:center;font:inherit;font-size:12px;cursor:pointer;background:transparent;border:0;color:inherit;opacity:.8";
   row.onclick=()=>{goalsExpanded=!goalsExpanded;refreshGoals();};list.append(row);
  }
  for(const [i,q] of qs.entries()){
   const row=document.createElement("div");row.className="qr"+(i===0?" on":"");
   const ic=document.createElement("span");ic.className="ic";ic.textContent="📖";
   const tx=document.createElement("div");tx.className="tx";const t=document.createElement("div");t.className="t";t.textContent=q.t;
   const m=document.createElement("div");m.className="m";m.textContent=R.progress(q)+"/"+q.goal+" / "+q.xp+" XP";tx.append(t,m);
   const go=button("▶",()=>openMenu("quests"));go.className="go";go.title=L("퀘스트 열기","Open quests");row.append(ic,tx,go);list.append(row);
  }
  if(!list.childElementCount){const p=document.createElement("div");p.className="qempty";p.textContent=L("탐험 목표 완료","Exploration goals complete");list.append(p);}
  }finally{goalsBusy=false;}if(goalsAgain){goalsAgain=false;refreshGoals();}
 }
 K.refreshGoals=refreshGoals;refreshGoals();K.on("xp",refreshGoals);K.on("quest",refreshGoals);K.on("campusevent",()=>{refreshGoals();if(menu.open&&currentTab==="quests")showTab("quests");});
 K.on("strawberry",()=>{refreshGoals();if(menu.open&&currentTab==="quests")showTab("quests");});
 K.on("nupzukiResearch",()=>{refreshGoals();if(menu.open&&currentTab==="quests")showTab("quests");});
 K.on("campusStory",()=>{refreshGoals();if(menu.open&&["quests","labs"].includes(currentTab))showTab(currentTab);});
 const original=$("quest");if(original)original.hidden=true;
 if(window.Panels){
  Panels.make($("stat"),{id:"status",title:L("상태판","Status"),icon:"📊",handle:panelHead,min:true,close:false});
  Panels.make(miniPanel,{id:"mini",title:L("미니맵","Minimap"),icon:"🗺️",handle:head,min:true,close:false});
  Panels.make(tracker,{id:"tracker",title:L("목표","Goals"),icon:"🎯",handle:qhead,min:true,close:true,defMin:{desk:false,phone:true}});
 }
 const grip=document.createElement("span");grip.className="pn-grip";grip.textContent="⠿";dock.prepend(grip);
 if(window.Panels)Panels.make(dock,{id:"bar",title:L("행동 버튼","Actions"),icon:"⌨️",handle:grip,min:false,close:false});
 // Reserve the real wrapped attribution height, including font and viewport changes.
 const credits=document.getElementById("attr");
 const syncCredits=()=>{if(credits)document.documentElement.style.setProperty("--gk-credits-h",Math.ceil(credits.getBoundingClientRect().height)+"px");};
 addEventListener("resize",syncCredits);
 if(credits&&window.ResizeObserver)new ResizeObserver(syncCredits).observe(credits);
 syncCredits();
 // Keep portrait notifications below the real status/job stack, including changes in its height.
 const syncToasts=()=>{hud.style.setProperty("--gk-toast-top",Math.ceil(overview.getBoundingClientRect().bottom)+8+"px");};
 addEventListener("resize",syncToasts);
 if(window.ResizeObserver)new ResizeObserver(syncToasts).observe(overview);
 window.Panels?.on("change",syncToasts);syncToasts();
 const syncTracker=()=>{
  const r=miniPanel.getBoundingClientRect();
  if(hud.hidden)return;
  const column=Math.min(innerWidth-24,innerWidth<=760?170:262);
  const defaultTop=r.right>innerWidth-column-18&&r.width>0?Math.max(10,Math.round(r.bottom)+8):10;
  document.documentElement.style.setProperty("--gk-map-bottom",defaultTop+"px");
 };
 addEventListener("resize",syncTracker);
 // The tracker is observed too. Changing its max-height during the
 // minimap's resize delivery can leave a notification undelivered.
 if(window.ResizeObserver){
  let pending=false;
  new ResizeObserver(()=>{
   if(pending)return;
   pending=true;
   requestAnimationFrame(()=>{pending=false;syncTracker();});
  }).observe(miniPanel);
 }
 window.Panels?.on("change",syncTracker);syncTracker();

 // Legacy controls remain available through the Gwanak-style "more" page.
 addEventListener("keydown",e=>{
  // The startup choice is a non-native modal; window capture runs before its Tab trap.
  if(K.play?.asking||K.gooseCinema?.active||e.repeat||e.target.matches?.("input,textarea,select,[contenteditable=true]"))return;
  // Let search and other dialogs keep their keyboard input. M toggles only this map.
  if(e.ctrlKey || e.metaKey || e.altKey)return;
  if(map.open && e.target.closest?.("dialog")===map && e.code==="KeyM"){
   e.preventDefault();e.stopImmediatePropagation();map.close();return;
  }
  const activeDialog=document.querySelector("dialog[open]");if(activeDialog)return;
  if(hud.hidden||!$("card").hidden)return;
  
  if(e.code==="Tab"){e.preventDefault();e.stopImmediatePropagation();if(!menu.open)openMenu("char");else closeMenu();}
  else if(e.code==="KeyM"){e.preventDefault();e.stopImmediatePropagation();openMap();}
  else if(e.code==="KeyQ"){e.preventDefault();e.stopImmediatePropagation();openMenu("quests");}
  else if(e.code==="Escape"){if(menu.open)closeMenu();else if(map.open)map.close();}
 },true);
 K.gwanakUI={guideToStop(stop){nav.pin(nav.destination(null,[stop.x,stop.z],L(stop.name,stop.en)));K.closeCard();updateGuide();},openMenu,openClub:id=>{selectedClub=id;clubFilter="all";openMenu("clubs");},openLab:id=>{selectedLab=id;labFilter="all";labDept="all";labSearch="";openMenu("labs");},closeMenu,openMap,closeMap:()=>map.close(),refresh:()=>showTab(currentTab)};
 K.on("xp",()=>{if(menu.open&&currentTab==="char")showTab("char");});
 K.on("quest",()=>{if(menu.open&&currentTab==="quests")showTab("quests");});
});
})();
