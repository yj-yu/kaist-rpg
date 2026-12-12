// Rebuild licensed patches without storing a full street photo in the project.
const {execFileSync}=require("node:child_process");
const fs=require("node:fs"), crypto=require("node:crypto"), assert=require("node:assert/strict");
const source=process.argv[2];
assert(source,"Pass Daejeon, October 2019 13.jpg");
const bytes=fs.readFileSync(source);
assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"),"7f05c430e8ff4157b8ca4b378e7b1e6c708b8fccd8f5ed88448e04cfeaf549b9");
// Four corners, clockwise from top left, on the 1600-wide survey preview
// cropped 250 units below the original top. Do not include trees, cars or faces.
const patches=[
  [[936,272],[1097,285],[1098,464],[943,461]], // pale stone, wide sash
  [[1283,203],[1413,221],[1413,343],[1283,332]], // centre window
  [[1427,226],[1515,237],[1515,336],[1427,329]], // end window
  [[1150,643],[1261,641],[1261,740],[1150,746]], // shop glass
  [[963,269],[1095,282],[1095,331],[963,320]], // stone band
  [[1099,484],[1120,480],[1122,623],[1102,627]], // projecting cafe sign
  [[987,480],[1039,481],[1007,523],[987,523]], // curtain
  [[1082,657],[1096,656],[1096,672],[1082,672]] // number
];
const parts=patches.map(corners=>{
  const pts=corners.map(([x,y],i)=>[x*1.71,(y+250)*1.71,[0,256,256,0][i],i<2?0:256].join(",")).join(" ");
  return execFileSync("convert",["jpeg:-","-define","distort:viewport=256x256+0+0",
    "-distort","Perspective",pts,"+repage","-strip","miff:-"],{input:bytes});
});
execFileSync("montage",["miff:-","-tile","4x2","-geometry","256x256+0+0","-strip",
  "-quality","93","content/districts/photos/daehak.webp"],{input:Buffer.concat(parts)});
