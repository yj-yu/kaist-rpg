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
    "let jumpVelocity = 0;\n" + source.slice(start, end) + "\nreturn () => jumpVelocity;");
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
