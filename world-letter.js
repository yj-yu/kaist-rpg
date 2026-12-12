/* A letter to the player; public contribution links, no credentials or uploads. */
(function(){
  "use strict";
  const K=window.KRPG,L=(ko,en)=>I18N.L(ko,en);
  const paragraphs=[
    ["이 캠퍼스에 온 당신에게,","Dear fellow traveler,"],
    ["이곳에는 아직 만들어지지 않은 수많은 이야기가 있습니다. 당신이 좋아하는 장소, 친구와 함께한 기억, 현실에서는 불가능했던 모험까지. 이 세계는 그것들을 담기 위해 존재합니다.","Countless stories here have yet to be made: your favorite place, a memory with a friend, an adventure impossible in real life. This world exists to hold them."],
    ["우리는 당신을 단순한 플레이어가 아니라 이 세계의 공동 창작자로 초대합니다. 코드를 몰라도 괜찮습니다. 건의함에 프롬프트 한 줄이나 사진 한 장, 이루고 싶은 소망을 남겨 주세요.","We invite you not just to play, but to help create this world. You don't need to code. Leave a prompt, a photo, or a wish in our suggestion box."],
    ["AI는 여러분의 상상을 읽고, 서로의 이야기를 연결하고, 세계에 어울리는 변화를 개발하는 공동 개발자이자 관리자가 될 것입니다. 모든 제안을 그대로 실현할 수는 없지만, 안전하고 즐거운 세계를 함께 가꾸겠습니다.","AI will help connect your ideas, develop changes that fit the world, and steward it alongside the community. Not every wish can come true, but together we can nurture a safe and joyful world."],
    ["오늘 당신이 남긴 한 문장이 내일 누군가의 모험이 될 수 있습니다.","A sentence you leave today could become someone else's adventure tomorrow."],
    ["당신과 함께 만들어 갈 캠퍼스를 기대하며, KAIST RPG 개발팀","Looking forward to the campus we will build together, the KAIST RPG team"]
  ];
  K.onBuilt(()=>{
    const menu=document.getElementById("menu");
    if(!menu)return;
    const dialog=document.createElement("dialog");
    dialog.id="world-letter";
    dialog.style.cssText="width:min(580px,90vw);max-height:84dvh;overflow:auto;box-sizing:border-box;padding:24px;border:1px solid #aec9e6;border-radius:16px;background:#f7fbff;color:#173454;font:15px/1.65 system-ui,sans-serif;box-shadow:0 16px 65px #0006";
    const title=document.createElement("h2");title.id="world-letter-title";title.textContent=L("당신에게 보내는 편지","A letter to you");title.style.margin="0 0 16px";dialog.setAttribute("aria-labelledby",title.id);dialog.appendChild(title);
    for(const pair of paragraphs){const p=document.createElement("p");p.textContent=L(...pair);p.style.margin="0 0 12px";dialog.appendChild(p);}
    const notice=document.createElement("p");notice.textContent=L("건의함은 공개 GitHub Issues로 연결됩니다. 제출하려면 GitHub 계정이 필요하며 사진은 공유 권한이 있는 것만 사용해 주세요. 개인정보는 가려 주세요.","The suggestion box opens public GitHub Issues. A GitHub account is required to submit. Share only photos you have permission to use and remove private information.");notice.style.cssText="font-size:12px;color:#53667c";dialog.appendChild(notice);
    const actions=document.createElement("div");actions.style.cssText="display:flex;flex-wrap:wrap;gap:10px;align-items:center";
    function link(label,url){const a=document.createElement("a");a.textContent=label;a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.style.cssText="background:#154f88;color:white;border-radius:8px;padding:9px 12px;text-decoration:none";return a;}
    const issue="https://github.com/yj-yu/kaist-rpg/issues/new";
    actions.append(link(L("소망 남기기","Share a wish"),issue),link(L("프로젝트 소개","Project manifesto"),"https://github.com/yj-yu/kaist-rpg#readme"));
    const close=document.createElement("button");close.type="button";close.textContent=L("캠퍼스로 돌아가기","Return to campus");close.style.cssText="border:1px solid #96adc6;border-radius:8px;padding:9px 12px;background:white;color:#173454";close.addEventListener("click",()=>dialog.close());actions.append(close);dialog.appendChild(actions);document.body.appendChild(dialog);
    const letter=document.createElement("button");letter.type="button";letter.textContent=L("편지","Letter");letter.setAttribute("aria-haspopup","dialog");
    letter.addEventListener("click",()=>{if(!dialog.open&&!document.getElementById("multiplayer")?.open){K.closeCard?.();dialog.showModal();}});
    const wish=document.createElement("button");wish.type="button";wish.textContent=L("건의함","Wishes");wish.addEventListener("click",()=>window.open(issue,"_blank","noopener,noreferrer"));
    menu.append(letter,wish);
    // One invitation per browser, after the actual world is visible.
    let first=true;
    try{first=!localStorage.getItem("kaist.worldLetter.v1");}catch(e){}
    let waited=0;
    K.onFrame(dt=>{if(!first)return;if(document.getElementById("loading")||document.getElementById("hud")?.hidden)return;waited+=dt;if(waited<2||document.getElementById("multiplayer")?.open||document.getElementById("campus-play")||document.getElementById("avatar-wardrobe")?.open||!document.getElementById("card")?.hidden)return;
      first=false;if(!dialog.open)dialog.showModal();try{localStorage.setItem("kaist.worldLetter.v1","1");}catch(e){}
    });
  });
})();
