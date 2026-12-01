// Structural regression checks for the procedural human hand rig.
"use strict";
const fs = require("fs");
const assert = require("assert");
const player = fs.readFileSync("player.js", "utf8");
const combat = fs.readFileSync("combat.js", "utf8");

assert.match(player, /const wrist = new T\.Group\(\); wrist\.name = "wrist"/);
assert.match(player, /wristJoint\.name = "wrist-joint"/);
assert.match(player, /fingerLengths = \[\.068,\.083,\.079,\.064\]/);
assert.match(player, /root\.name = "finger-" \+ \(i\+1\)/);
assert.match(player, /distal\.name = "distal-joint"/);
assert.match(player, /thumb\.name = "thumb-root"/);
assert.match(player, /fingerRootsRight:/);
assert.doesNotMatch(player, /r\.wrists\?\.forEach/);

// Combat's reach calculation intentionally keeps the palm mesh at elbow child #2
// (index 1); articulated fingers live below the palm and cannot shift that contract.
assert.match(player, /elbow\.add\(cuff, hand\); armL\.add\(sleeve, elbow\);/);
assert.match(combat, /fist = elbow\.children\[1\]/);
console.log("PASS human rig: wrist, four articulated fingers, thumb, mirrored hand and combat fist contract");
