/* KAIST loading screen, inspired by gwanak-rpg/loading.js. No external assets. */
(function(){
"use strict";
const box=document.getElementById("loading"), msg=document.getElementById("loadmsg"), fill=document.getElementById("loadbar");
if(!box||!msg||!fill)return;
const L=(ko,en)=>I18N.L(ko,en);
const gags=[
["오리연못 거위들의 통행권 검토 중... 인간은 기다리세요.","Checking pond geese's right of way... humans must wait."],
["OTL 시간표 최적화 중... 공강은 어디로 갔을까요?","Optimizing the OTL timetable... where did the free period go?"],
["넙죽이의 연구 계획서 검토 중... 간식 예산만 통과.","Reviewing Neopjuki's proposal... only the snack budget passed."],
["마징가탑 기동 여부 확인 중... 오늘도 대기 모드.","Checking the Mazinger Tower... still on standby."],
["논문 최종_진짜최종_v7.pdf 저장 중...","Saving paper_final_really_final_v7.pdf..."],
["수강신청 서버에 마음속으로 응원 보내는 중...","Sending moral support to the course registration server..."],
["뉴턴의 사과에 중력 적용 중... 학점에는 적용 금지.","Applying gravity to Newton's apple... not to grades."],
["거위 군집 알고리즘 계산 중... 꽥 한 번이면 충분.","Computing goose swarm algorithms... one honk should do."],
["석림의 종 음정 조율 중... 거위는 합창 금지.","Tuning the campus bells... no goose choir allowed."],
["새벽 연구실의 커피 농도 계산 중... 단위 초과.","Calculating late-night lab coffee concentration... out of range."],
["카포전 응원 에너지 충전 중...","Charging up KAIST-POSTECH cheer energy..."],
["건물 번호 해독 중... 지도는 거짓말하지 않습니다. 아마도.","Decoding building numbers... the map never lies. Probably."]
];
const tips=[
["WASD 또는 방향키로 움직이고 Shift로 달릴 수 있어요.","Move with WASD or arrow keys; hold Shift to run."],
["건물 근처에서 E를 누르면 건물 정보를 볼 수 있어요.","Press E near a building to see its information."],
["새 건물을 발견하면 경험치를 얻어요.","Discover buildings to earn XP."],
["마우스 드래그로 시점을 돌리고 휠로 확대할 수 있어요.","Drag to orbit the camera and scroll to zoom."],
["오리연못 주변에서는 물새를 관찰할 수 있어요.","Watch the waterbirds around the pond."],
["휴대폰에서는 화면의 조이스틱으로 움직여요.","Use the on-screen joystick on mobile."]
];
const css=document.createElement("style");
css.textContent=`
#loading.kaist-splash{gap:14px;background:radial-gradient(ellipse at 50% 105%,#17566a,#102e51 50%,#091b35 85%);overflow:hidden;text-align:center;padding:20px;box-sizing:border-box}
#loading .ks-bg{position:absolute;inset:0;pointer-events:none;opacity:.8}
#loading .ks-bg svg{position:absolute;bottom:0;left:0;width:100%;height:32%}
#loading .ks-star{position:absolute;width:2px;height:2px;border-radius:50%;background:#d8efff;animation:ks-twinkle 3s infinite alternate}
@keyframes ks-twinkle{to{opacity:.2}}
#loading .lt,#loading .ks-icon,#loading .ks-gag,#loading .bar,#loading .ks-row,#loading #loadmsg{position:relative;z-index:1}
#loading .lt{font-size:clamp(28px,6vw,44px);letter-spacing:.08em}
.ks-icon{width:96px;height:96px;animation:ks-spin 3.2s linear infinite;filter:drop-shadow(0 0 16px #86d7ff88)}
@keyframes ks-spin{to{transform:rotateY(360deg)}}
.ks-gag{font-size:clamp(17px,3.5vw,24px);line-height:1.45;max-width:560px;min-height:2.9em;word-break:keep-all;margin:4px 0}
#loading.kaist-splash .bar{width:min(480px,85vw);height:12px;border-radius:99px;background:#ffffff24}
#loading.kaist-splash .bar i{background:linear-gradient(90deg,#409bff,#74e4df);border-radius:99px}
.ks-row{display:flex;justify-content:space-between;width:min(480px,85vw);font-size:13px;color:#b9d3ec}
#loading.kaist-splash #loadmsg{display:none}
#loading.kaist-splash.ks-error #loadmsg{display:block;color:#ffb8b8;max-width:85vw;overflow-wrap:anywhere}
.ks-tip{position:absolute;z-index:1;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:min(580px,88vw);box-sizing:border-box;padding:12px 16px;background:#07162caa;border:1px solid #ffffff18;border-radius:12px;text-align:left;font-size:14px;line-height:1.5;color:#d0e6f6}
.ks-tip b{color:#78e1df;margin-right:8px}
#loading.ks-out{opacity:0;transition:opacity .35s}
@media(max-height:540px){.ks-icon{width:50px;height:50px}.ks-tip{display:none}#loading.kaist-splash{gap:6px}}
@media(prefers-reduced-motion:reduce){.ks-icon,.ks-star{animation:none}#loading.ks-out,#loading .bar i{transition:none}}
`;
document.head.appendChild(css);box.classList.add("kaist-splash");
const bg=document.createElement("div");bg.className="ks-bg";bg.setAttribute("aria-hidden","true");
for(let i=0;i<42;i++){const star=document.createElement("i");star.className="ks-star";star.style.cssText="left:"+Math.random()*100+"%;top:"+Math.random()*65+"%;animation-delay:"+Math.random()*3+"s";bg.appendChild(star);}
bg.insertAdjacentHTML("beforeend",'<svg viewBox="0 0 1000 240" preserveAspectRatio="none"><path fill="#153b51" d="M0 125H95V90H170V140H250V65H320V125H405V90H490V155H560V45H610V155H690V85H780V140H865V105H940V135H1000V240H0Z"/><path fill="#0b263e" d="M0 180Q250 120 500 184T1000 175V240H0Z"/><path fill="#387b8d" opacity=".4" d="M190 210Q500 145 810 210Q500 250 190 210Z"/></svg>');
box.prepend(bg);
const icon=document.createElement("div");icon.className="ks-icon";icon.setAttribute("aria-hidden","true");
icon.innerHTML='<svg viewBox="0 0 100 100" width="100%" height="100%"><ellipse cx="46" cy="71" rx="33" ry="19" fill="#eaf6ff"/><path d="M64 71Q60 48 65 28Q69 12 82 20Q91 24 85 36L76 42L76 71Z" fill="#eaf6ff"/><circle cx="80" cy="27" r="2.5" fill="#102b49"/><path d="M85 29L98 34L85 39Z" fill="#ffb550"/><path d="M30 86L26 95M51 86L55 95" stroke="#ffb550" stroke-width="5" stroke-linecap="round"/><path d="M25 70Q40 51 58 68Q46 80 25 70" fill="#bfd6ed"/></svg>';
box.insertBefore(icon,box.querySelector(".lt"));
const gag=document.createElement("p");gag.className="ks-gag";box.insertBefore(gag,msg);
const row=document.createElement("div");row.className="ks-row";const stage=document.createElement("span"),pct=document.createElement("span");row.append(stage,pct);box.appendChild(row);
const tip=document.createElement("div");tip.className="ks-tip";box.appendChild(tip);
const track=fill.parentElement;track.setAttribute("role","progressbar");track.setAttribute("aria-label",L("로딩 진행률","Loading progress"));track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax","100");
let gi=Math.floor(Math.random()*gags.length),ti=Math.floor(Math.random()*tips.length),shown=0,ended=false,closed=false;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
function nextGag(){gag.textContent=L(...gags[gi]);gi=(gi+1)%gags.length;}
function nextTip(){const b=document.createElement("b");b.textContent=L("꿀팁","TIP");tip.replaceChildren(b,document.createTextNode(L(...tips[ti])));ti=(ti+1)%tips.length;}
function render(v,label){shown=Math.max(shown,Math.min(100,v));fill.style.width=shown+"%";pct.textContent=shown+"%";track.setAttribute("aria-valuenow",String(shown));if(label)stage.textContent=label;}
nextGag();nextTip();render(0,L("캠퍼스 지도 받는 중","Fetching campus map"));
const a=setInterval(nextGag,2600),b=setInterval(nextTip,7000);
function stop(){clearInterval(a);clearInterval(b);}
window.KaistLoading={
 progress(v,label){if(!ended)render(Math.min(99,v),label);},
 fail(){ended=true;stop();box.classList.add("ks-error");gag.textContent=L("캠퍼스를 불러오지 못했어요.","Could not load the campus.");stage.textContent=L("불러오기 실패","Loading failed");},
 finish(cb){if(ended)return;ended=true;stop();render(99,L("거의 다 됐어요","Almost there"));gag.textContent=L("99%... 거위에게 마지막 통행 허가 받는 중!","99%... waiting for final goose clearance!");
 let timer;
 function close(e){if(closed)return;closed=true;clearTimeout(timer);removeEventListener("keydown",close,true);box.removeEventListener("pointerdown",close);if(e){e.preventDefault();e.stopPropagation();}render(100,L("입장!","Enter!"));gag.textContent=L("오늘도 즐거운 캠퍼스 생활!","Enjoy your campus adventure!");box.classList.add("ks-out");setTimeout(cb,reduce?0:350);}
 addEventListener("keydown",close,true);box.addEventListener("pointerdown",close);timer=setTimeout(close,reduce?0:900);
 }
};
})();
