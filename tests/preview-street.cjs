// Private review only. Never add unverified street photos to the shipped game.
const fs=require("node:fs"),path=require("node:path");
module.exports=async function preview(page,folder,names){
  const rows=JSON.parse(fs.readFileSync(path.join(folder,"manifest.json")));
  for(const r of rows){
    if(!names.some(v=>v.osm===r.osm))continue;
    if(!/^[a-zA-Z0-9_-]+\.webp$/.test(r.filename))throw Error("Unsafe filename");
    const url="data:image/webp;base64,"+fs.readFileSync(path.join(folder,r.filename)).toString("base64");
    await page.evaluate(async ({r,url})=>{
      const K=window.__g,T=K.T,B=K.buildings.find(b=>b.b.osm===r.osm);
      if(!B)throw Error("Missing wall "+r.osm);
      const [right,left]=r.wall,[u0,v0,u1,v1]=r.estimated.rect;
      const dx=right[0]-left[0],dz=right[1]-left[1],length=Math.hypot(dx,dz);
      function at(u,v){
        return [left[0]+dx*u-.22*dz/length,B.top-(1-v)*r.estimated.height,left[1]+dz*u+.22*dx/length];
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute("position",new T.Float32BufferAttribute([
        ...at(u0,v0),...at(u1,v0),...at(u1,v1),...at(u0,v1)],3));
      geo.setAttribute("uv",new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
      geo.setIndex([0,1,2,0,2,3]);
      const map=await new T.TextureLoader().loadAsync(url);
      map.colorSpace=T.SRGBColorSpace;
      const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide}));
      mesh.name="review-"+r.osm;
      K.scene.add(mesh);
    },{r,url});
  }
};
