/* Node smoke tests for the independent KAIST world clock. */
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const source=fs.readFileSync("campus-clock.js","utf8");
const handlers=[];
const K={onBuilt(fn){handlers.push(fn);}};
const store=new Map();
const sandbox={
 window:{KRPG:K},
 I18N:{L(ko){return ko;}},
 localStorage:{getItem(k){return store.get(k)||null;},setItem(k,v){store.set(k,v);}},
 console
};
vm.runInNewContext(source,sandbox,{timeout:1000});
assert.ok(K.clock,"clock API installed");
assert.equal(K.clock.label,"08:20");
assert.equal(K.clock.hour,8+20/60);
assert.equal(K.clock.speed,1);
assert.equal(K.clock.night,false);
K.clock.advance(100);
assert.equal(K.clock.label,"10:00");
K.clock.setSpeed(2);
assert.equal(K.clock.speed,2);
K.clock.pause();
assert.equal(K.clock.speed,0);
K.clock.resume();
assert.equal(K.clock.speed,2,"resume restores previous speed");
K.clock.setSpeed(8);
K.clock.stepSpeed(-1);
assert.equal(K.clock.speed,4);
K.clock.setTime(22,15);
assert.equal(K.clock.night,true);
assert.equal(K.clock.label,"22:15");
K.clock.setTime(6,0);
assert.equal(K.clock.night,false);
K.clock.save();
assert.ok(store.has("kaist.worldclock.v1"));
assert.equal(JSON.parse(store.get("kaist.worldclock.v1")).minute,K.clock.minutes);
assert.equal(handlers.length,1,"visual clock is registered for world build");
console.log("KAIST world clock smoke tests passed (15 assertions).");
