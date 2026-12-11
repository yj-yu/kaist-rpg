// node tests/player-keyboard-focus.test.cjs
const fs = require("node:fs"), assert = require("node:assert/strict");
const source = fs.readFileSync(require("node:path").join(__dirname, "..", "player.js"), "utf8");
function run(source, assert) {
  // Execute the actual keydown handler without WebGL or character assets.
  const start = source.indexOf('    addEventListener("keydown", e => {');
  const end = source.indexOf('    addEventListener("keyup", e => {', start);
  assert(start >= 0 && end > start, "player input handler must exist");
  const register = new Function("addEventListener", "document", "card", "K", "P", "keys",
    "fleetKeys", "recordInput", "toggleGoose", "interact", "punch",
    "let jumpVelocity = 0; const fleetKeyVehicles = {};\n" + source.slice(start, end) + "\nreturn () => jumpVelocity;");
  function press(code, {focused=false, vehicle=false, modal=false, cardHidden=true, repeat=false, input=false, goose=false} = {}) {
    let handler, prevented=false, recorded=0, acted=0, emitted=[], specials=[], keys={};
    const K = {vehicles:{active:vehicle, transition:false, setSpecial:(...a)=>specials.push(a)},
      combat:{down:false, recovering:false}, waterbirds:{possessed:goose}, emit:x=>emitted.push(x)};
    const jump=register((type,fn)=>{if(type==="keydown")handler=fn;},
      {querySelector:()=>modal?{}:null}, {hidden:cardHidden}, K, {jumping:false}, keys,
      {Space:"lift",ControlLeft:"boost",ControlRight:"boost",KeyR:"roof"}, ()=>recorded++,
      ()=>acted++, ()=>acted++, ()=>acted++);
    handler({code,repeat,timeStamp:1,preventDefault(){prevented=true;},
      target:{matches:()=>input,closest:()=>focused?{}:null}});
    return {jump:jump(),prevented,recorded,acted,emitted,specials,keys};
  }
  let n=0;
  const check=(ok,msg)=>{assert(ok,msg);n++;};
  let s=press("Space",{focused:true});
  check(!s.prevented && !s.jump && !s.recorded && !s.keys.Space,"focused button Space must not jump or consume default");
  s=press("Space",{focused:true,vehicle:true});
  check(!s.prevented && !s.specials.length && !s.keys.Space,"focused button Space must not activate vehicle lift");
  s=press("Enter",{focused:true});
  check(!s.acted && !s.prevented && !s.keys.Enter,"focused control Enter remains native");
  s=press("Space",{focused:true,cardHidden:false});
  check(!s.prevented && !s.recorded && !s.jump,"card control Space remains native");
  s=press("Space");
  check(s.prevented && s.jump===5.2,"game surface Space still jumps");
  s=press("Space",{vehicle:true});
  check(s.prevented && s.specials.length===1 && s.specials[0][0]==="lift","game surface vehicle Space still lifts");
  s=press("Enter");
  check(s.acted===1,"game surface Enter still interacts");
  s=press("KeyW");
  check(s.keys.KeyW && s.recorded===1,"movement still recorded");
  s=press("Space",{modal:true});
  check(!s.prevented && !s.jump && !s.recorded,"modal blocks game input");
  s=press("Space",{input:true});
  check(!s.prevented && !s.jump,"text input Space remains native");
  s=press("Space",{goose:true});
  check(!s.jump,"goose cannot jump");
  s=press("Space",{repeat:true});
  check(!s.jump,"repeat does not jump");
  s=press("Escape");
  check(s.emitted[0]==="close","Escape still closes");
  return n;
}
console.log(run(source,assert)+" player keyboard focus checks passed");


function checkFocusTransitions(source, assert, modernOrientation = true) {
  const start = source.indexOf("    const keys = {};");
  const end = source.indexOf("    /* 이동 + 충돌", start);
  assert(start >= 0 && end > start, "player input section must exist");
  const register = new Function("document", "addEventListener", "K", "P", "matchMedia", "tilt", "zoom", "jumpVelocity", "screen", "jumpHeight = 0",
    source.slice(start, end) + "\nreturn {keys, changes, readInput, foot:()=>footInput, brake:()=>touchBrake, syncBrake:()=>syncTouchBrake(K.vehicles.active,K.vehicles.transition), syncSpecials:()=>{if(typeof syncFleetSpecials===\"function\")syncFleetSpecials(K.vehicles.active,K.vehicles.transition);}};");
  const element = () => ({events:{}, hidden:true, firstElementChild:{style:{}},
    addEventListener(type, fn){(this.events[type] ||= []).push(fn);},
    fire(type, e){
      // Real primary mouse, pen and touch presses carry button zero.
      if(type==="pointerdown") e={button:0,...e};
      for(const fn of this.events[type] || []) fn(e);
    },
    setPointerCapture(){}, getBoundingClientRect(){return {left:0,top:0,width:100,height:100};}});
  const windowEvents = element(), doc = element(), canvas = element(), orientation = element();
  const elements = Object.fromEntries(["card","stick","b-punch","b-act"].map(id=>[id,element()]));
  const specials = {}; let punches=0, honks=0, sieges=0, acts=0;
  doc.getElementById=id=>elements[id];
  doc.querySelector=()=>null;
  const boost=element(), lift=element(), roof=element();
  boost.dataset={fleet:"boost"}; lift.dataset={fleet:"lift"}; roof.dataset={fleet:"roof"};
  doc.querySelectorAll=()=>[boost,lift,roof];
  const K = {renderer:{domElement:canvas}, mobile:true,
    vehicles:{active:true,setSpecial:(control,on)=>{specials[control]=on;}},
    combat:{punch(){punches++;}}, waterbirds:{honk(){if(this.possessed){honks++;return true;}return false;}, beginSiege(){sieges++;}}, emit(type){if(type==="act")acts++;}};
  const P = {cam:{yaw:0}};
  const zooms = [];
  const state = register(doc, windowEvents.addEventListener.bind(windowEvents), K, P, ()=>({matches:true}), ()=>{}, v=>zooms.push(v), 0,
    modernOrientation ? {orientation} : undefined);
  const game = {matches:()=>false,closest:()=>null};
  const editor = {matches:()=>true,closest:()=>({})};
  const key = (code, repeat=false, target=game)=>windowEvents.fire("keydown",{code,repeat,target,timeStamp:1,preventDefault(){}});
  const focus = target=>doc.fire("focusin",{target});
  const zero = ()=>{const i=state.readInput(); return !i.x && !i.z && !i.run;};
  let n=0;
  const check=(ok,msg)=>{assert(ok,msg);n++;};
  key("KeyW"); key("ShiftLeft"); key("ControlLeft");
  elements.stick.fire("pointerdown",{pointerId:1,clientX:100,clientY:50,timeStamp:2});
  elements["b-punch"].fire("pointerdown",{pointerId:2});
  check(!zero() && state.brake() && specials.boost && state.changes.length>0,"held keyboard and touch controls established");
  focus(editor);
  check(zero(),"focusing non-modal chat must stop movement and sprint");
  check(!state.brake() && specials.boost===false && specials.lift===false,"focusing editor releases vehicle controls");
  check(!state.changes.length && !state.foot().x && !state.foot().z,"focus clears buffered movement");
  check(elements.stick.firstElementChild.style.transform==="","focus resets joystick display");
  elements.stick.fire("pointermove",{pointerId:1,clientX:0,clientY:50,timeStamp:3});
  check(zero(),"old joystick pointer cannot revive cleared input");
  key("KeyW",true,editor);
  check(zero(),"typing in editor cannot revive movement");
  key("KeyW",true);
  check(zero() && !state.keys.KeyW && !state.changes.length,"held-key repeat after focus must not restart driving");
  key("KeyW");
  check(state.readInput().z===-1 && state.changes.length===1,"fresh movement press works after closing editor");
  focus(game);
  check(state.readInput().z===-1,"ordinary non-editor focus does not reset movement");
  windowEvents.fire("keyup",{code:"KeyW",timeStamp:4});
  check(zero(),"normal release stops movement");
  elements.stick.fire("pointerdown",{pointerId:3,clientX:100,clientY:50,timeStamp:5});
  check(state.readInput().x===1,"fresh touch works after closing editor");
  elements.stick.fire("pointercancel",{pointerId:3,timeStamp:6});
  check(zero(),"cancel still stops joystick");
  key("KeyW"); key("ControlLeft");
  elements.stick.fire("pointerdown",{pointerId:4,clientX:100,clientY:50,timeStamp:7});
  elements["b-punch"].fire("pointerdown",{pointerId:5});
  check(!zero() && state.brake() && specials.boost,"rotation starts with held movement and vehicle controls");
  windowEvents.fire("resize",{});
  check(!zero() && state.brake(),"ordinary viewport resize must not reset input");
  if (modernOrientation) orientation.fire("change",{});
  else windowEvents.fire("orientationchange",{});
  check(zero() && !state.brake() && specials.boost===false && specials.lift===false,"rotation must release movement and vehicle controls");
  check(!state.changes.length && !state.foot().x && !state.foot().z && elements.stick.firstElementChild.style.transform==="","rotation clears queued movement and joystick display");
  elements.stick.fire("pointermove",{pointerId:4,clientX:0,clientY:50,timeStamp:8});
  key("KeyW",true);
  check(zero(),"old touch and held key cannot restart movement after rotation");
  elements.stick.fire("pointerdown",{pointerId:6,clientX:100,clientY:50,timeStamp:9});
  check(state.readInput().x===1,"fresh touch works after rotation");
  elements.stick.fire("pointerup",{pointerId:6,timeStamp:10});
  key("KeyW");
  check(state.readInput().z===-1,"fresh keyboard press works after rotation");
  const brake=elements["b-punch"], vehicle={modelId:"ioniq5"};
  K.vehicles.active=vehicle;
  brake.fire("pointerdown",{pointerId:11});
  check(state.brake(),"first brake pointer engages");
  brake.fire("pointerdown",{pointerId:12});
  brake.fire("pointerup",{pointerId:12});
  brake.fire("lostpointercapture",{pointerId:12});
  check(state.brake(),"second finger must not release the first finger's brake");
  brake.fire("pointercancel",{pointerId:11});
  check(!state.brake(),"owner cancellation releases brake immediately");
  brake.fire("pointerdown",{pointerId:13});
  brake.fire("lostpointercapture",{pointerId:11});
  check(state.brake(),"late capture loss cannot release the next brake press");
  brake.fire("pointerup",{pointerId:13});
  check(!state.brake(),"owner pointerup releases brake immediately");
  brake.fire("pointerdown",{pointerId:14});
  brake.fire("lostpointercapture",{pointerId:14});
  check(!state.brake(),"owner capture loss releases brake");
  brake.fire("pointerdown",{pointerId:15});
  K.vehicles.active=null; K.vehicles.transition={vehicle,exiting:true}; state.syncBrake();
  check(!state.brake(),"leaving a vehicle clears held touch brake");
  brake.fire("pointerdown",{pointerId:16});
  check(!state.brake(),"no brake is acquired during exit");
  K.vehicles.transition=null; K.vehicles.active=vehicle; state.syncBrake();
  check(!state.brake(),"reentering the same vehicle requires a new brake press");
  brake.fire("pointerdown",{pointerId:17});
  brake.fire("lostpointercapture",{pointerId:15});
  check(state.brake(),"old vehicle pointer cannot release a fresh press");
  K.vehicles.active={modelId:"sl63"}; state.syncBrake();
  check(!state.brake(),"switching vehicles clears the previous brake");
  brake.fire("pointerdown",{pointerId:18});
  focus(editor);
  check(!state.brake(),"editor clears brake ownership");
  brake.fire("pointerdown",{pointerId:19});
  brake.fire("lostpointercapture",{pointerId:18});
  check(state.brake(),"old editor-cleared pointer cannot release new brake");
  brake.fire("pointerup",{pointerId:19});
  K.vehicles.active=null; state.syncBrake();
  brake.fire("pointerdown",{pointerId:20});
  check(!state.brake(),"on-foot punch cannot acquire a vehicle brake");
  const roadster={modelId:"roadster"};
  K.vehicles.active=roadster; K.vehicles.transition=null;
  for (const [button,control,code] of [[boost,"boost","ControlLeft"],[lift,"lift","Space"]]) {
    button.fire("pointerdown",{pointerId:21});
    check(specials[control]===true,control+" owner engages");
    button.fire("pointerdown",{pointerId:22});
    button.fire("lostpointercapture",{pointerId:22});
    check(specials[control]===true,control+" second finger cannot release owner");
    button.fire("pointerup",{pointerId:21});
    check(specials[control]===false,control+" owner pointerup releases");
    button.fire("pointerdown",{pointerId:23});
    button.fire("pointercancel",{pointerId:23});
    check(specials[control]===false,control+" cancel releases");
    button.fire("pointerdown",{pointerId:24});
    button.fire("lostpointercapture",{pointerId:23});
    check(specials[control]===true,control+" stale capture loss ignored");
    key(code);
    button.fire("pointerup",{pointerId:24});
    check(specials[control]===true,control+" keyboard retains control after touch release");
    button.fire("pointerdown",{pointerId:25});
    windowEvents.fire("keyup",{code,timeStamp:30});
    check(specials[control]===true,control+" touch retains control after keyboard release");
    button.fire("lostpointercapture",{pointerId:25});
    check(specials[control]===false,control+" last owner releases");
    button.fire("pointerdown",{pointerId:26});
    focus(editor);
    check(specials[control]===false,control+" editor clears owner");
    button.fire("pointerdown",{pointerId:27});
    button.fire("lostpointercapture",{pointerId:26});
    check(specials[control]===true,control+" stale editor pointer ignored");
    K.vehicles.active=null; K.vehicles.transition={vehicle:roadster,exiting:true}; state.syncSpecials();
    check(specials[control]===false,control+" exit clears owner");
    button.fire("pointerdown",{pointerId:28});
    check(specials[control]===false,control+" transition blocks new touch");
    K.vehicles.active=roadster; K.vehicles.transition=null; state.syncSpecials();
    button.fire("pointerdown",{pointerId:29});
    button.fire("lostpointercapture",{pointerId:27});
    check(specials[control]===true,control+" reentry requires fresh owner");
    K.vehicles.active={modelId:"roadster"}; state.syncSpecials();
    check(specials[control]===false,control+" vehicle switch clears owner");
    K.vehicles.active=roadster;
  }
  key("ControlLeft"); key("ControlRight");
  windowEvents.fire("keyup",{code:"ControlLeft",timeStamp:31});
  check(specials.boost===true,"other Control key retains boost");
  windowEvents.fire("keyup",{code:"ControlRight",timeStamp:32});
  check(specials.boost===false,"last Control key releases boost");
  key("ControlLeft");
  K.vehicles.active=null; state.syncSpecials();
  K.vehicles.active=roadster; state.syncSpecials();
  boost.fire("pointerdown",{pointerId:31});
  boost.fire("pointerup",{pointerId:31});
  check(specials.boost===false,"keyboard held from previous vehicle cannot keep touch boost on");
  windowEvents.fire("keyup",{code:"ControlLeft",timeStamp:33});
  // Both entering and leaving goose form call the real P.clearInput().
  const finger=(identifier,clientX,clientY=0)=>({identifier,clientX,clientY});
  const touch=(type,...changedTouches)=>canvas.fire(type,{changedTouches});
  const near=(a,b)=>Math.abs(a-b)<1e-9;
  K.vehicles.active=null; P.clearInput();
  touch("touchstart",finger(101,10));
  K.waterbirds.possessed={}; P.clearInput();
  touch("touchstart",finger(102,0),finger(103,100));
  const yaw=P.cam.yaw, before=zooms.length;
  touch("touchmove",finger(101,30));
  check(zooms.length===before && P.cam.yaw===yaw,"discarded human finger cannot move the goose camera");
  touch("touchmove",finger(103,120));
  check(zooms.length===before+1 && near(zooms.at(-1),100/120) && P.cam.yaw===yaw,"discarded human finger must not become a third pinch contact");
  touch("touchend",finger(101,30));
  touch("touchmove",finger(103,140));
  check(zooms.length===before+2 && near(zooms.at(-1),120/140),"discarded human touchend must not reset the active pinch");
  K.waterbirds.possessed=null; P.clearInput();
  touch("touchstart",finger(104,0),finger(105,100));
  touch("touchmove",finger(102,50),finger(105,125));
  check(zooms.length===before+3 && near(zooms.at(-1),100/125) && P.cam.yaw===yaw,"mixed stale goose and fresh human touches preserve two-finger zoom");
  touch("touchcancel",finger(103,140));
  touch("touchmove",finger(105,150));
  check(zooms.length===before+4 && near(zooms.at(-1),125/150),"discarded goose touchcancel must not reset the human pinch");
  touch("touchend",finger(104,0));
  touch("touchmove",finger(105,160));
  check(near(P.cam.yaw,yaw-.06) && zooms.length===before+4,"remaining tracked finger resumes normal camera pan");
  touch("touchcancel",finger(105,160));
  const stopped=P.cam.yaw;
  touch("touchmove",finger(105,180),finger(102,80));
  check(P.cam.yaw===stopped && zooms.length===before+4,"cancelled fingers cannot pan or zoom");
  touch("touchstart",finger(106,0),finger(107,100));
  touch("touchmove",finger(107,110));
  check(zooms.length===before+5 && near(zooms.at(-1),100/110),"fresh pinch after cancellation works");
  // Native click follows pointerup and can arrive after P.clearInput().
  const act=elements["b-act"];
  const pressAction=(button,id)=>button.fire("pointerdown",{pointerId:id,button:0});
  const releaseAction=(button,id)=>button.fire("pointerup",{pointerId:id});
  const clickAction=(button,id)=>button.fire("click",{pointerId:id,detail:1});
  K.waterbirds.possessed=null; P.clearInput();
  pressAction(brake,201);
  K.waterbirds.possessed={}; P.clearInput();
  releaseAction(brake,201); clickAction(brake,201);
  check(honks===0 && punches===0,"human attack press must not honk after possession");
  pressAction(brake,202); releaseAction(brake,202);
  brake.fire("lostpointercapture",{pointerId:202}); clickAction(brake,202);
  check(honks===1,"fresh goose action survives normal implicit capture release");
  pressAction(act,203); releaseAction(act,203);
  K.waterbirds.possessed=null; P.clearInput();
  clickAction(act,203);
  check(acts===0 && sieges===0,"completed goose press must not interact after human return");
  pressAction(act,204); releaseAction(act,204); clickAction(act,204);
  check(acts===1,"fresh human interaction works");
  clickAction(act,204);
  check(acts===1,"duplicate click must not repeat action");
  pressAction(brake,205); brake.fire("pointercancel",{pointerId:205}); clickAction(brake,205);
  check(punches===0,"cancelled physical press must not attack");
  pressAction(brake,206); brake.fire("lostpointercapture",{pointerId:206}); releaseAction(brake,206); clickAction(brake,206);
  check(punches===0,"capture loss before release invalidates the attack");
  pressAction(brake,207); pressAction(brake,208); releaseAction(brake,208); clickAction(brake,208);
  check(punches===0,"second pointer cannot trigger first pointer action");
  releaseAction(brake,207); clickAction(brake,207);
  check(punches===1,"first pointer retains action ownership");
  pressAction(act,209); P.clearInput(); pressAction(act,210); releaseAction(act,210); clickAction(act,209);
  check(acts===1,"stale pointer click cannot consume a new completed action");
  clickAction(act,210);
  check(acts===2,"new action remains usable after stale pointer click");
  pressAction(act,211); releaseAction(act,211); act.fire("click",{detail:1});
  check(acts===3,"legacy MouseEvent click without pointerId works");
  act.fire("click",{detail:0}); brake.fire("click",{detail:0});
  check(acts===4 && punches===2,"native keyboard and assistive clicks remain available");
  pressAction(act,212); releaseAction(act,212); focus(editor); clickAction(act,212);
  check(acts===4,"chat focus invalidates delayed interaction");
  return n;
}
console.log(checkFocusTransitions(source,assert)+" player input transition checks passed (Screen Orientation API)");
console.log(checkFocusTransitions(source,assert,false)+" player input transition checks passed (legacy orientationchange)");
