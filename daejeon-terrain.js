// Regional DEM. Heights are metres above the source sea-level datum until bind()
// converts them to the KAIST world's vertical origin.
(() => {
  "use strict";
  const script = document.currentScript?.src || document.baseURI;
  const asset = new URL("content/city/daejeon-dem.bin.gz", script);
  asset.search = new URL(script).search;
  let pending;

  function cell(axis, position) {
    let lo = 0, hi = axis.length - 1;
    while (hi-lo > 1) {
      const mid = (lo+hi) >> 1;
      if (axis[mid] <= position) lo = mid;
      else hi = mid;
    }
    return lo;
  }

  function interpolate(value, ix, iz, u, v) {
    if (u+v <= 1) return value(ix,iz)*(1-u-v) + value(ix+1,iz)*u + value(ix,iz+1)*v;
    return value(ix+1,iz+1)*(u+v-1) + value(ix+1,iz)*(1-v) + value(ix,iz+1)*(1-u);
  }

  function axisPosts(start, count, spacing, a, b, legacyCount) {
    const axis = Array.from({length:count}, (_,i)=>start+i*spacing);
    const end = axis[count-1];
    // Include the original edge and its height posts so the seam follows the existing triangulation.
    for (let i=0; i<legacyCount; i++) {
      const n = i===legacyCount-1 ? b : a+(b-a)*i/(legacyCount-1);
      if (n>=start && n<=end) axis.push(n);
    }
    return [...new Set(axis)].sort((x,y)=>x-y);
  }

  // Clip a triangle to one axis-aligned plane, interpolating the original height along each cut edge.
  function clip(poly, axis, edge, greater) {
    const output=[];
    for (let i=0; i<poly.length; i++) {
      const a=poly[(i+poly.length-1)%poly.length], b=poly[i];
      const da=(a[axis]-edge)*(greater?1:-1), db=(b[axis]-edge)*(greater?1:-1);
      if ((da<0 && db>0) || (da>0 && db<0)) {
        const t=da/(da-db), p=a.map((n,j)=>n+(b[j]-n)*t);
        p[axis]=edge;output.push(p);
      }
      if (db>=0) output.push(b);
    }
    return output;
  }

  function decode(buffer) {
    const v=new DataView(buffer);
    if (v.byteLength<36 || v.getUint32(0)!==0x4b44454d || v.getUint16(4,true)!==1) throw Error("Invalid Daejeon DEM header");
    const cols=v.getUint16(6,true), rows=v.getUint16(8,true), spacing=v.getUint16(10,true);
    if (cols<2 || rows<2 || !spacing || v.byteLength!==36+2*cols*rows) throw Error("Incomplete Daejeon DEM grid");
    const x0=v.getInt32(12,true), z0=v.getInt32(16,true), x1=x0+(cols-1)*spacing, z1=z0+(rows-1)*spacing;
    const bounds=[x0,z0,x1,z1], origin=[v.getFloat64(20,true),v.getFloat64(28,true)];
    const contains=(x,z)=>x>=x0 && x<=x1 && z>=z0 && z<=z1;
    const post=(c,r)=>v.getInt16(36+2*(r*cols+c),true)/10;
    const grids=new WeakMap();

    function elevation(x,z) {
      if (!contains(x,z)) return null;
      const u=(x-x0)/spacing, w=(z-z0)/spacing;
      const c=Math.min(cols-2,Math.floor(u)), r=Math.min(rows-2,Math.floor(w));
      return interpolate(post,c,r,u-c,w-r);
    }

    function bind(K) {
      const [west,north,east,south]=K.bounds, campusHeight=K.hAt, base=K.BASE;
      const hm=K.D.hm;
      const xs=axisPosts(x0,cols,spacing,west,east,hm.n), zs=axisPosts(z0,rows,spacing,north,south,hm.rows||hm.n);
      const values=new Float32Array(xs.length*zs.length).fill(NaN);
      function node(i,j) {
        const n=j*xs.length+i;
        if (Number.isNaN(values[n])) {
          const x=xs[i], z=zs[j], cx=Math.max(west,Math.min(x,east)), cz=Math.max(north,Math.min(z,south));
          const t=Math.min(1,Math.hypot(cx-x,cz-z)/spacing);
          let h=elevation(x,z)-base;
          if (t<1) {const fade=t*t*(3-2*t); h=(1-fade)*campusHeight(cx,cz)+fade*h;}
          values[n]=h;
        }
        return values[n];
      }
      function heightAt(x,z) {
        if (x>=west && x<=east && z>=north && z<=south) return campusHeight(x,z);
        if (!contains(x,z)) return null;
        const i=cell(xs,x), j=cell(zs,z);
        return interpolate(node,i,j,(x-xs[i])/(xs[i+1]-xs[i]),(z-zs[j])/(zs[j+1]-zs[j]));
      }
      grids.set(heightAt,{xs,zs,node,west,north,east,south});
      return heightAt;
    }

    // Split a surveyed road face on the same grid edges and NE-to-SW diagonal as createGround.
    // The two horizontal components are copied through each clip; heights come from the bound grid.
    function drapeTriangle(face, heightAt, emit) {
      const {xs,zs}=grids.get(heightAt);
      const xCoords=face.map(p=>p[0]), zCoords=face.map(p=>p[2]);
      const xEnd=cell(xs,Math.max(...xCoords)), zEnd=cell(zs,Math.max(...zCoords));
      for(let j=cell(zs,Math.min(...zCoords));j<=zEnd;j++) {
        for(let i=cell(xs,Math.min(...xCoords));i<=xEnd;i++) {
          let poly=clip(face,0,xs[i],true);
          poly=clip(poly,0,xs[i+1],false);
          poly=clip(poly,2,zs[j],true);
          poly=clip(poly,2,zs[j+1],false);
          if(poly.length<3)continue;
          const diagonal=poly.map(([x,,z])=>[x,
            (x-xs[i])/(xs[i+1]-xs[i])+(z-zs[j])/(zs[j+1]-zs[j])-1,z]);
          for(const side of [false,true]) {
            const part=clip(diagonal,1,0,side);
            for(let k=1;k<part.length-1;k++) {
              const [a,b,c]=[part[0],part[k],part[k+1]];
              if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))<1e-8)continue;
              for(const [x,,z] of [a,b,c])emit(x,heightAt(x,z),z);
            }
          }
        }
      }
    }

    function createGround(K, box, heightAt) {
      const grid=grids.get(heightAt);
      if (!grid) throw Error("Pass the bound city height sampler to createGround");
      const {xs,zs,node,west,north,east,south}=grid;
      const l=Math.max(x0,box[0]), t=Math.max(z0,box[1]), r=Math.min(x1,box[2]), b=Math.min(z1,box[3]);
      if (!(r>l && b>t) || (l>=west && r<=east && t>=north && b<=south)) return null;
      const vertices=[], normals=[], indices=[], known=new Map();
      function index(p) {
        const key=p[0].toFixed(6)+","+p[2].toFixed(6);
        if (known.has(key)) return known.get(key);
        const n=vertices.length/3;known.set(key,n);vertices.push(...p);
        const dx=((heightAt(p[0]-1,p[2])??p[1])-(heightAt(p[0]+1,p[2])??p[1]))/2;
        const dz=((heightAt(p[0],p[2]-1)??p[1])-(heightAt(p[0],p[2]+1)??p[1]))/2;
        const scale=1/Math.hypot(dx,1,dz);normals.push(dx*scale,scale,dz*scale);return n;
      }
      function triangle(poly,cut) {
        if (cut) {
          poly=clip(poly,0,l,true);poly=clip(poly,0,r,false);
          poly=clip(poly,2,t,true);poly=clip(poly,2,b,false);
        }
        if (poly.length<3) return;
        const first=index(poly[0]);
        for(let k=1;k<poly.length-1;k++) {
          const j=index(poly[k]), n=index(poly[k+1]);
          if(first!==j && first!==n && j!==n)indices.push(first,j,n);
        }
      }
      const endX=cell(xs,r),endZ=cell(zs,b);
      for(let iz=cell(zs,t);iz<=endZ;iz++)for(let ix=cell(xs,l);ix<=endX;ix++){
        const xa=xs[ix],xb=xs[ix+1],za=zs[iz],zb=zs[iz+1];
        if(xa>=r || za>=b || (xa>=west && xb<=east && za>=north && zb<=south))continue;
        const nw=[xa,node(ix,iz),za],ne=[xb,node(ix+1,iz),za];
        const sw=[xa,node(ix,iz+1),zb],se=[xb,node(ix+1,iz+1),zb];
        const cut=xa<l || xb>r || za<t || zb>b;
        triangle([nw,sw,ne],cut);triangle([ne,sw,se],cut);
      }
      if (!indices.length) return null;
      const T=K.T,g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
      g.setAttribute("normal",new T.Float32BufferAttribute(normals,3));
      g.setIndex(indices);g.computeBoundingSphere();
      const mat=new T.MeshLambertMaterial({color:0xb4b0a3});
      mat.onBeforeCompile=s=>K.citySurfaces?.finish(s,{stone:"1.",contact:true,paving:true});
      const mesh=new T.Mesh(g,mat);
      mesh.name="daejeon-dem-ground";mesh.receiveShadow=true;
      return mesh;
    }
    return {bounds,origin,spacing,contains,elevation,bind,createGround,drapeTriangle,
      disposeGround(mesh) {if(mesh){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();}}};
  }

  async function load() {
    if (!pending) pending=(async()=>{
      const response=await fetch(asset);
      if(!response.ok)throw Error("Daejeon DEM HTTP "+response.status);
      let bytes=await response.arrayBuffer();
      // Some hosts apply Content-Encoding; handle both already-decoded and literal gzip files.
      if(new Uint8Array(bytes)[0]===0x1f)bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
      return decode(bytes);
    })().catch(e=>{pending=null;throw e;});
    return pending;
  }
  window.KaistCityTerrain={load,decode};
})();
