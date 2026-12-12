// Run from the repository root with ImageMagick and originals from photos/README.md.
// Control points use image widths of 900 (office) or 800 (other sources).
const { execFileSync } = require("node:child_process");
const { join } = require("node:path");
const dir = process.argv[2];
if(!dir) throw Error("Pass the directory containing the four source JPEGs");
function rectify(name,source,scale,w,h,corners,options=[]){
  const targets=[[0,0],[w,0],[w,h],[0,h]];
  const pairs=corners.map(([x,y],i)=>[x*scale,y*scale,...targets[i]].join(",")).join(" ");
  execFileSync("convert",[join(dir,source+".jpg"),"-virtual-pixel","edge",
    "-define","distort:viewport="+w+"x"+h+"+0+0","-distort","Perspective",pairs,
    "+repage",...options,"-strip","-quality","91","content/districts/photos/"+name+".webp"]);
}
rectify("office","office",2560/900,1080,640,[[332,344],[697,332],[713,562],[319,566]],["-gamma","1.55"]);
rectify("law","14",3648/800,1536,680,[[104,122],[530,207],[530,358],[104,402]]);
rectify("primary","54",5,2048,422,[[21,96],[799,105],[799,265],[10,263]]);
rectify("middle","53",3880/800,2048,462,[[126,125],[661,126],[672,251],[117,251]]);
// Supplementary details replace unused portions of the rectified texture, keeping
// one draw call per building. Coordinates are in the same reference units.
function inset(name,source,scale,w,box,dest){
  const f="content/districts/photos/"+name+".webp";
  const s=w/800;
  const rect=([x,y,a,b],k)=>[Math.round(a*k),Math.round(b*k),Math.round(x*k),Math.round(y*k)];
  const [x,y,r,b]=box;
  const [cw,ch,cx,cy]=rect([x,y,r-x,b-y],scale),[dw,dh,dx,dy]=rect(dest,s);
  execFileSync("convert",[f,"(",join(dir,source+".jpg"),"-crop",cw+"x"+ch+"+"+cx+"+"+cy,
    "+repage","-resize",dw+"x"+dh+"!",")","-geometry","+"+dx+"+"+dy,"-composite","-strip","-quality","94",f]);
}
inset("law","14",3648/800,1536,[329,106,391,156],[679,282,119,68]);
inset("middle","53",3880/800,2048,[332,95,421,125],[1,105,148,50]);
inset("primary","54",5,2048,[325,94,432,110],[2,126,156,31]);
inset("office","office",2560/900,1080,[684,462,841,476],[1,395,381,42]);
inset("primary","54",5,2048,[512,227,586,237],[525,136,160,24]);
inset("middle","53",3880/800,2048,[454,228,530,241],[532,140,160,24]);
// Isolate cloud luminance and N12 glazing as separate reusable material samples.
execFileSync("convert",[join(dir,"office.jpg"),"-crop","2370x680+90+44","+repage",
  "-resize","1536x440!","-colorspace","Gray","-level","48%,94%","-strip","-quality","87","content/districts/photos/clouds.webp"]);
const law="content/districts/photos/law.webp";
const tiles=[[105,59],[201,119],[524,59],[432,178]];
execFileSync("convert", [...tiles.flatMap(([x,y])=>["(",law,"-crop","134x55+"+Math.round(1.92*x)+"+"+Math.round(1.92*y),
  "+repage","-resize","128x64!",")"]),"+append","-strip","-quality","92","content/districts/photos/panes.webp"]);
