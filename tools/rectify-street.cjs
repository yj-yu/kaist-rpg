// Local, review-only batch. See docs/realism/neighborhoods/rectify-street.md.
const fs = require("node:fs");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const {createHash} = require("node:crypto");
const assert = require("node:assert/strict");
const buildings = new Map(require("../content/districts/map.json").b.map(b=>[String(b.osm),b]));
const sha256 = buf => createHash("sha256").update(buf).digest("hex");

function prepare(job, base) {
  const {osm,edge,size,referenceWidth,corners,source,exclude=[],observed={},estimated={}}=job;
  const b=buildings.get(String(osm));
  assert(b,"Unknown district footprint "+osm);
  assert(Array.isArray(edge) && edge.length===2 && edge.every(i=>Number.isInteger(i)&&b.p[i]),"Invalid wall indices");
  const [i,j]=edge;
  assert([1,b.p.length-1].includes(Math.abs(i-j)),"Wall endpoints must be adjacent");
  assert(Array.isArray(size)&&size.length===2&&size.every(n=>Number.isInteger(n)&&n>=16&&n<=4096),"Invalid output size");
  const [w,h]=size;
  for(const key of ["file","credit","license","origin"])assert(typeof source[key]==="string"&&source[key].trim(),"Missing source "+key);
  for(const fields of [observed,estimated])assert(fields&&typeof fields==="object"&&!Array.isArray(fields),"Expected annotation object");
  for(const key of Object.keys(observed))assert(!Object.hasOwn(estimated,key),"Ambiguous observation "+key);
  const bytes=fs.readFileSync(path.resolve(base,source.file)), digest=sha256(bytes);
  if(source.sha256!==undefined)assert.equal(digest,source.sha256,"Source digest mismatch");
  const format=bytes.readUInt16BE(0)===0xffd8?"jpeg":bytes.readUInt32BE(0)===0x89504e47?"png":null;
  assert(format,"Expected local JPEG or PNG");
  const convert=args=>execFileSync("convert",[format+":-",...args],{input:bytes,maxBuffer:64*1024*1024});
  const [width,height]=convert(["-format","%w %h","info:"]).toString().split(" ").map(Number);
  assert(Number.isFinite(referenceWidth)&&referenceWidth>0,"Invalid annotation width");
  assert(Array.isArray(corners)&&corners.length===4,"Supply TL, TR, BR, BL");
  const points=corners.map(p=>{
    assert(Array.isArray(p)&&p.length===2&&p.every(Number.isFinite),"Malformed corner");
    const [x,y]=p.map(n=>n*width/referenceWidth);
    assert(x>=0&&x<=width&&y>=0&&y<=height,"Corner outside source");
    return [x,y];
  });
  const targets=[[0,0],[w,0],[w,h],[0,h]];
  const pairs=points.map(([x,y],k)=>{
    const [u,v]=points[(k+1)%4],[a,c]=points[(k+2)%4];
    assert((u-x)*(c-y)-(v-y)*(a-x)>1,"Expected a clockwise convex quadrilateral");
    return [x,y,...targets[k]].join(",");
  });
  const masks=[];
  assert(Array.isArray(exclude),"Expected an array of exclusion rectangles");
  for(const box of exclude){
    assert(Array.isArray(box)&&box.length===4&&box.every(Number.isInteger),"Invalid exclusion rectangle");
    const [l,t,r,bottom]=box;
    assert(0<=l&&l<r&&r<=w&&0<=t&&t<bottom&&bottom<=h,"Exclusion outside output");
    masks.push("-draw","rectangle "+l+","+t+" "+(r-1)+","+(bottom-1));
  }
  const filename=b.osm+"-"+i+"-"+j+".webp";
  const record={osm:b.osm,edge,wall:edge.map(k=>b.p[k]),size,filename,
    source:{credit:source.credit,origin:source.origin,license:source.license,captured:source.captured??null,sha256:digest,width,height},
    referenceWidth,corners,exclude,observed,estimated,approved:false};
  function bake(){
    const result=convert(["-virtual-pixel","edge","-define","distort:viewport="+w+"x"+h+"+0+0",
      "-distort","Perspective",pairs.join(" "),"+repage","-colorspace","sRGB",
      "-fill","black",...masks,"-strip","-quality","91","webp:-"]);
    record.textureSha256=sha256(result);
    return result;
  }
  return {record,bake};
}

module.exports={prepare};
function main(manifest,output){
  assert(manifest&&output,"Usage: node tools/rectify-street.cjs jobs.json new-directory");
  const rows=JSON.parse(fs.readFileSync(manifest,"utf8"));
  assert(Array.isArray(rows)&&rows.length,"Expected a non-empty array");
  const records=[],names=new Set();
  assert(!fs.existsSync(output),"Choose a new output directory");
  const tmp=fs.mkdtempSync(path.resolve(output)+"-");
  try{
    for(const row of rows){
      const {record,bake}=prepare(row,path.dirname(manifest));
      assert(!names.has(record.filename),"Duplicate wall");
      names.add(record.filename);
      fs.writeFileSync(path.join(tmp,record.filename),bake());
      records.push(record);
    }
    fs.writeFileSync(path.join(tmp,"manifest.json"),JSON.stringify(records,null,2)+"\n");
    fs.renameSync(tmp,output);
  }catch(e){
    fs.rmSync(tmp,{recursive:true,force:true});
    throw e;
  }
  console.log("Rectified",records.length,"walls for review in",output);
}
if(require.main===module){
  try{main(...process.argv.slice(2));}
  catch(e){console.error(e.message);process.exitCode=1;}
}
