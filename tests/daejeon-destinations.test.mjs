import assert from "node:assert/strict";
import {cityURL, loadPlaces, publishedPlaces, publishedWalks} from "../daejeon-destinations.mjs";

const place = (id,x,z) => ({id,x,z,label:"권역",en:"District"});
const station = place("daejeon-station",20,20);
const manifest = {regions:[{chunks:[{bounds:[0,0,50,50]},{bounds:[50,0,100,50]}]}],preview:[station]};
const nearby = place("other",50,0);
assert.deepEqual(publishedPlaces(manifest,[nearby,place("outside",100,10),place("bad",NaN,20)]),[nearby,station]);
assert.deepEqual(publishedPlaces(manifest,[place(station.id,10,0)]),[station]);
const url = cityURL("other","https://example.org/kaist-rpg/daejeon.html?gfx=low&lang=en&room=private");
assert.equal(url.pathname,"/kaist-rpg/");
assert.equal(url.search,"?lang=en&gfx=low&city=other&server=off");
console.log("Available districts, tile edges, legacy spawn and city link passed");

const walk = {route:{tiles:[[2,3],[3,3],[4,3]]}};
const tiles = [2,3,4].map(tx => ({tx,tz:3}));
assert.deepEqual(publishedWalks({regions:[{chunks:tiles}]},[walk]),[walk]);
assert.deepEqual(publishedWalks({regions:[{chunks:[tiles[0],tiles[2]]}]},[walk]),[]);

const southern = {...place("giseong-southern-road",10,10),route:{tiles:[[63,304],[62,304]]}};
const catalogURL = "data:application/json,"+encodeURIComponent(JSON.stringify({schema:1,places:[],localWalks:[southern]}));
const first = {tx:63,tz:304,bounds:[0,0,50,50]}, last = {tx:62,tz:304,bounds:[-50,0,0,50]};
assert.deepEqual(await loadPlaces({regions:[{chunks:[first]}]},catalogURL),[]);
assert.deepEqual(await loadPlaces({regions:[{chunks:[first,last]}]},catalogURL),[southern]);
