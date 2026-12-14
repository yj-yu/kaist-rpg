// Adapted from norio's Tokyo Platform src/batch.ts (MIT, see TOKYO-PLATFORM-LICENSE.txt).
// Original local-space models. One indexed buffer per repeated object, shared PBR program.
(() => {
  "use strict";
  window.KaistCityHardware=T=>{
    const material=new T.MeshStandardMaterial({vertexColors:true});
    material.customProgramCacheKey=()=>"city-hardware-v1";
    material.onBeforeCompile=s=>{
      s.vertexShader="attribute vec3 paint; varying vec2 finishRM;\n"+s.vertexShader
        .replace("#include <color_vertex>",`#include <color_vertex>
          finishRM=paint.rg;
          vColor.rgb=mix(color.rgb,vColor.rgb,paint.b);`);
      s.fragmentShader="varying vec2 finishRM;\n"+s.fragmentShader
        .replace("#include <roughnessmap_fragment>","float roughnessFactor=finishRM.x;")
        .replace("#include <metalnessmap_fragment>","float metalnessFactor=finishRM.y;");
    };
    const box=new T.BoxGeometry(), disk=new T.CylinderGeometry(1,1,1,20);
    const wire=new T.TorusGeometry(1,.024,4,20);
    const p=new T.Vector3(), n=new T.Vector3(), col=new T.Color();
    const scale=new T.Vector3(),position=new T.Vector3(),q=new T.Quaternion();
    const matrix=new T.Matrix4(),normal=new T.Matrix3(),euler=new T.Euler();
    function pack(build) {
      const xyz=[],normals=[],colors=[],paint=[],indices=[];
      // All transforms have positive scale. Inverse transpose preserves normals
      // on the oblique braces and elliptical blade profiles.
      function part(g,x,y,z,w,h,d,tint,r=.66,m=.12,rx=0,rz=0,dyed=false) {
        const base=xyz.length/3,{position:a,normal:b}=g.attributes;
        matrix.compose(position.set(x,y,z),q.setFromEuler(euler.set(rx,0,rz,"ZXY")),scale.set(w,h,d));
        normal.getNormalMatrix(matrix);col.setHex(tint);
        for(let i=0;i<a.count;i++){
          p.fromBufferAttribute(a,i).applyMatrix4(matrix);xyz.push(p.x,p.y,p.z);
          n.fromBufferAttribute(b,i).applyNormalMatrix(normal);
          normals.push(Math.round(n.x*32767),Math.round(n.y*32767),Math.round(n.z*32767));
          colors.push(Math.round(col.r*65535),Math.round(col.g*65535),Math.round(col.b*65535));
          paint.push(Math.round(255*r),Math.round(255*m),dyed?255:0);
        }
        for(const i of g.index.array)indices.push(base+i);
      }
      build(part);
      const g=new T.BufferGeometry();
      g.setIndex(indices);
      g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
      g.setAttribute("normal",new T.Int16BufferAttribute(normals,3,true));
      g.setAttribute("color",new T.Uint16BufferAttribute(colors,3,true));
      g.setAttribute("paint",new T.Uint8BufferAttribute(paint,3,true));
      g.computeBoundingBox();g.computeBoundingSphere();
      return g;
    }

    // Outdoor unit. Dimensions are metric, origin at the mounting wall and foot.
    const steel=0x899396,bright=0xc4cccb,shadow=0x394547;
    const condenser=pack(part=>{
      part(box,0,.395,.232,.91,.59,.36,0xdbdcd6,.52,.20);
      part(box,0,.695,.23,.934,.027,.382,0xe9ebe4,.42,.24);
      for(const x of [-.32,.32]){
        part(box,x,.054,.215,.052,.045,.43,steel,.41,.74);
        part(box,x,.19,.025,.052,.37,.032,steel,.41,.74);
        part(box,x,.088,.24,.11,.034,.23,shadow);
      }
      part(disk,-.114,.399,.415,.254,.014,.254,0x242e30,.86,.02,Math.PI/2);
      for(let i=0;i<5;i++){
        const a=2*Math.PI*i/5;
        part(disk,-.114+Math.cos(a)*.133,.399+Math.sin(a)*.133,.424,.112,.006,.058,0x596368,.64,.14,Math.PI/2,a+.25);
      }
      for(const r of [.081,.124,.17,.213,.252])
        part(wire,-.114,.399,.439,r,r,.19,bright,.41,.63);
      for(let i=0;i<4;i++)
        part(box,-.114,.399,.443,.51,.009,.011,bright,.41,.68,0,i*Math.PI/4);
      part(disk,-.114,.399,.45,.046,.017,.046,steel,.38,.68,Math.PI/2);
      part(box,.175,.382,.414,.008,.547,.009,steel);
      for(let i=0;i<7;i++)part(box,.304,.227+.037*i,.415,.165,.015,.014,steel,.48,.51,-.2);
      part(box,.305,.596,.415,.153,.042,.015,0x3c6172,.47,.10);
    });
    // One-metre span scaled along the wall. Cloth, piping and struts keep
    // separate roughness and metalness despite sharing the same draw call.
    const canopy=pack(part=>{
      const drop=.29,depth=1.03,slope=Math.atan2(drop,depth),length=Math.hypot(depth,drop);
      part(box,0,-drop/2,depth/2,1,.036,length,0xffffff,.91,.01,slope,0,true);
      part(box,0,-drop-.084,depth,1,.18,.029,0xe8e8e8,.88,.02,0,0,true);
      part(box,0,-drop-.14,depth+.017,1,.024,.008,0xe4dabb,.84,.01);
      part(box,0,-.039,.075,1,.098,.116,steel,.48,.60);
      for(let i=-2;i<=2;i++)part(box,i*.195,.020-drop/2,depth/2,.004,.009,length,0xd3d3d3,.92,.01,slope,0,true);
      for(const side of [-.43,.43]){
        part(box,side,-.345,.48,.014,.035,1.02,shadow,.43,.59,-.11);
        part(box,side,-.202,.04,.017,.44,.062,steel,.44,.60);
      }
    });
    const barrier=pack(part=>{
      part(box,0,-.042,.224,1,.084,.46,0xb5b5aa,.81,.01);
      part(box,0,.804,.429,1,.044,.054,bright,.30,.78);
      part(box,0,.095,.429,.992,.030,.034,steel,.36,.72);
      for(let i=0;i<=10;i++)part(box,.097*i-.485,.401,.426,.010,.80,.022,steel,.38,.70);
      for(const side of [-.485,.485])part(box,side,.804,.224,.016,.044,.44,bright,.30,.78);
    });
    box.dispose();disk.dispose();wire.dispose();
    return {material,condenser,canopy,barrier};
  };
})();
