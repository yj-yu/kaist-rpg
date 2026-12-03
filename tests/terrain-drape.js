/* node tests/terrain-drape.js
   OSM-derived parking rows: © OpenStreetMap contributors, ODbL 1.0.
   https://www.openstreetmap.org/copyright
   The synthetic grids below are regression fixtures, not measured KAIST terrain. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const window = {};
new Function("window", fs.readFileSync(path.join(root, "campus-surface-mesh.js"), "utf8"))(window);
const rows = JSON.parse(fs.readFileSync(path.join(root, "content/ground/parking-rows.json"), "utf8"));
const cross = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const area = p => {let a=0; for(let i=1;i+1<p.length;i++) a+=cross(p[0],p[i],p[i+1]); return a/2;};
function check(poly, bounds, nx, nz, expected) {
  const parts = [];
  window.KaistSurfaceMesh.terrain(bounds,{parameters:{widthSegments:nx,heightSegments:nz}})(poly,p=>parts.push(p));
  let total=0;
  for(const p of parts) {
    assert.ok(p.length>=3 && Math.abs(area(p))>1e-11,"zero-area polygon");
    for(let i=1;i+1<p.length;i++) assert.ok(Math.abs(cross(p[0],p[i],p[i+1]))>1e-12,"degenerate fan triangle");
    for(let i=0;i<p.length;i++) {
      const a=p[i],b=p[(i+1)%p.length];
      assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])>1e-9,"duplicate edge");
      assert.ok(a[0]>=bounds[0]-1e-8 && a[0]<=bounds[2]+1e-8 && a[1]>=bounds[1]-1e-8 && a[1]<=bounds[3]+1e-8,"outside grid");
    }
    total+=area(p);
  }
  assert.ok(Math.abs(total-expected)<1e-7*Math.max(1,Math.abs(expected)),"area changed: "+total+" vs "+expected);
  return parts.length;
}
assert.equal(check([[0,0],[1,0],[1,1],[0,1]],[0,0,2,2],2,2,1),2);
check([[0,0],[1,0],[0,1]],[0,0,2,2],2,2,.5);
check([[0,1],[1,1],[1,0],[0,0]],[0,0,2,2],2,2,-1);
check([[-1,0],[0,0],[0,1],[-1,1]],[0,0,2,2],2,2,0);
check([[-1,.25],[.5,.25],[.5,.75],[-1,.75]],[0,0,2,2],2,2,.25);
for(const [ax,az,bx,bz,depth] of rows) {
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
  const p=[[ax,az],[bx,bz],[bx+nx*depth,bz+nz*depth],[ax+nx*depth,az+nz*depth]];
  if(depth<0)p.reverse();
  const x=Math.floor(Math.min(...p.map(v=>v[0]))/5)*5-5,z=Math.floor(Math.min(...p.map(v=>v[1]))/5)*5-5;
  const w=Math.ceil((Math.max(...p.map(v=>v[0]))-x)/5)+1,h=Math.ceil((Math.max(...p.map(v=>v[1]))-z)/5)+1;
  check(p,[x,z,x+5*w,z+5*h],w,h,Math.abs(depth)*len);
}
console.log("terrain drape: 5 synthetic cases and "+rows.length+" OSM-derived parking rows passed");
