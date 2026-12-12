// Invert one screen ray against the same vertical plane as project.cjs.
// Distances are metres from the photographed wall's left edge and its base.
const fs = require("node:fs");
const path = require("node:path");
const buildings = new Map(require("../../content/districts/map.json").b.map(b => [b.osm,b]));

function wallPoint(view,px,py){
  const {osm,edge,x,z,eye,fov,bearing,pitch}=view;
  if(view.fovAxis!=="vertical" || !buildings.has(osm) || edge?.length!==2 ||
     ![x,z,eye,fov,bearing,pitch,px,py].every(Number.isFinite) ||
     fov<=0 || fov>=180 || px<0 || py<0 || px>1280 || py>720)return null;
  const [right,left]=edge.map(i=>buildings.get(osm).p[i]);
  if(!left || !right)return null;
  const dx=right[0]-left[0],dz=right[1]-left[1],length=Math.hypot(dx,dz);
  const rad=Math.PI/180,pan=bearing*rad,tilt=pitch*rad;
  const f=360/Math.tan(fov*rad/2),vertical=360-py;
  const forward=f*Math.cos(tilt)-vertical*Math.sin(tilt);
  const rx=forward*Math.sin(pan)+(px-640)*Math.cos(pan);
  const rz=-forward*Math.cos(pan)+(px-640)*Math.sin(pan);
  const determinant=dx*rz-dz*rx;
  if(Math.abs(determinant)<1e-8)return null;
  const distance=((x-left[0])*dz-(z-left[1])*dx)/determinant;
  if(distance<=0)return null;
  const fraction=((x-left[0])*rz-(z-left[1])*rx)/determinant;
  const height=eye+distance*(f*Math.sin(tilt)+vertical*Math.cos(tilt));
  return {offset:fraction*length,height,inside:fraction>=0&&fraction<=1&&height>=0&&height<=view.height};
}
module.exports=wallPoint;

if(require.main===module){
  const [dir,name,...values]=process.argv.slice(2);
  if(!dir||!name||!values.length||values.length%2)throw Error("Expected directory, camera name, then x y pairs in 1280x720 pixels");
  const {shots}=JSON.parse(fs.readFileSync(path.join(dir,"summary.json"),"utf8"));
  const view=shots.find(s=>s.name===name);
  if(!view)throw Error("Camera not found");
  const results=[];
  for(let i=0;i<values.length;i+=2)results.push(wallPoint(view,Number(values[i]),Number(values[i+1])));
  console.log(JSON.stringify(results,null,2));
}
