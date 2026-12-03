// Run with node tests/run.js tests/enterable-floor-area.js.
// Count only 20 cm squares a pedestrian can reach from a working entrance.
const assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
  const page=await browser.newPage();
  try{
    await page.goto(base+"?gfx=low");
    await page.waitForFunction(()=>window.__g?.player);
    const coverage=await page.evaluate(async()=>{
      const K=__g,cell=.2,areas={};
      await K.ground.userData.ready;
      for(const e of K.interiors.entries){
        if(!await K.interiors.load(e))throw Error("Could not load "+e.id);
        const [left,right,front,back]=e.extent;
        const u0=Math.floor(left/cell)*cell,d0=Math.floor(front/cell)*cell;
        const width=Math.ceil((right-u0)/cell),height=Math.ceil((back-d0)/cell);
        const free=new Uint8Array(width*height);
        let available=0;
        for(let row=0;row<height;row++)for(let col=0;col<width;col++){
          const u=u0+(col+.5)*cell,d=d0+(row+.5)*cell;
          const x=e.x+e.nz*u-e.nx*d,z=e.z-e.nx*u-e.nz*d;
          if(K.interiors.roomAt(x,z)===e && !K.player.blocked(x,z)){
            free[row*width+col]=1;available++;
          }
        }
        const queue=new Int32Array(free.length);
        let head=0,tail=0;
        function visit(index){
          if(free[index]){free[index]=0;queue[tail++]=index;}
        }
        for(const opening of e.openings){
          visit(Math.floor((.8-d0)/cell)*width+Math.floor((opening.x-u0)/cell));
        }
        while(head<tail){
          const index=queue[head++],col=index%width;
          if(col>0)visit(index-1);
          if(col+1<width)visit(index+1);
          if(index>=width)visit(index-width);
          if(index+width<free.length)visit(index+width);
        }
        areas[e.id]={walkable:Math.round(tail*cell*cell),isolated:Math.round((available-tail)*cell*cell)};
      }
      return areas;
    });
    // A route to the other end alone could still be a narrow corridor through an empty shell.
    const minimum={library:3000,"international-center":1750,admin:1120,museum:620,
      "student-center":2100,dasom:1050,sports:2800,kaimaru:2100};
    for(const [id,min] of Object.entries(minimum)){
      const {walkable,isolated}=coverage[id];
      assert.ok(walkable>=min,id+" has only "+walkable+" m² reachable from the door");
      assert.ok(isolated<walkable*.01,id+" has "+isolated+" m² cut off from the door");
    }
    console.table(coverage);
  }finally{await page.close();}
};
