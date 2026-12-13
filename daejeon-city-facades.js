// Inferred fenestration for streamed city walls. Only the footprint and mixed-source
// extrusion/floor fields come from KoreaWorld; glass, doors and vents are illustrative.
(() => {
  "use strict";
  const styles = {housing:1, apartment:1, shop:2, civic:3, tower:4, utility:5};
  const bayWidth = [0, 3.5, 4.2, 4.0, 3.2, 5.2];
  const tile = 32, rows = 16, scale = 32;

  // One 32 x 512 mipmapped atlas. Each use has a ground-floor and an upper-floor tile.
  function atlas(T) {
    const pixels = new Uint8Array(tile * tile * rows * 4).fill(255);
    const glass = [75,136,175], sky = [139,189,210], frame = [217,219,211];
    const recess = [103,118,124], sill = [195,195,182], fascia = [134,162,156];
    for (let style=1; style<=6; style++) for (let upper=0; upper<=1; upper++) {
      const row = (style-1)*2 + upper;
      function rect(x,y,w,h,rgb) {
        for (let j=y; j<y+h; j++) for (let i=x; i<x+w; i++) {
          const at = ((row*tile+j)*tile+i)*4;
          pixels[at]=rgb[0]; pixels[at+1]=rgb[1]; pixels[at+2]=rgb[2];
          pixels[at+3]=(rgb===glass || rgb===sky)?0:255;
        }
      }
      function windowBay(x,y,w,h) {
        rect(x-1,y-1,w+2,h+2,frame);
        rect(x,y,w,h,glass);
        rect(x,y,w,Math.max(2,Math.floor(h*.28)),sky);
        rect(x+Math.floor(w/2),y,1,h,recess);
        rect(x-2,y+h+1,w+4,1,sill);
      }
      if (style===2 && !upper) { // blank fascia, display pane, recessed entrance
        rect(1,4,30,4,fascia); rect(1,8,30,1,recess);
        windowBay(4,12,14,13); rect(21,10,8,20,frame);
        rect(22,12,6,16,recess); rect(23,13,4,10,glass);
      } else if (style===6 && !upper) { // display-only bay, also used on secondary walls
        rect(1,4,30,4,fascia); rect(1,8,30,1,recess);
        windowBay(4,12,24,13);
      } else if (style===5) {
        rect(8,upper?10:8,16,upper?8:20,sill);
        for (let y=upper?11:10; y<(upper?17:27); y+=3) rect(9,y,14,1,recess);
      } else if (style===3 || style===4) {
        windowBay(3,upper?5:7,26,upper?18:21);
        rect(9,upper?5:7,1,upper?18:21,frame); rect(23,upper?5:7,1,upper?18:21,frame);
        if (style===4) rect(0,27,32,2,sill);
      } else {
        windowBay(5,upper?7:9,style===2 || style===6?22:16,upper?14:13);
      }
    }
    const texture = new T.DataTexture(pixels,tile,tile*rows);
    texture.minFilter=T.LinearMipmapLinearFilter; texture.magFilter=T.LinearFilter;
    texture.generateMipmaps=true; texture.needsUpdate=true;
    return texture;
  }

  function attach(T,geometry,walls,roadStart=0,roadEnd=0) {
    const pos=geometry.getAttribute("position");
    // Signed fixed point packs three values into 6 bytes per vertex, near tiles only.
    const data=new Int16Array(pos.count*3);
    for (const {first,building,top} of walls) {
      const {p,h,fl}=building, style=styles[building.style];
      if (!style || !Number.isInteger(fl) || fl<1 || fl>256) continue;
      const base=top-h, floorHeight=h/fl;
      const lengths=p.map(([x,z],i)=>Math.hypot(p[(i+1)%p.length][0]-x,p[(i+1)%p.length][1]-z));
      const front=style===2 ? lengths.indexOf(Math.max(...lengths)) : -1;
      for (let i=0; i<p.length; i++) {
        const length=lengths[i];
        if (length<2) continue;
        const bays=Math.min(1023,Math.max(1,Math.round(length/bayWidth[style])));
        for (let k=0;k<6;k++) {
          const ix=first+i*6+k;
          data[ix*3]=(k===2 || k>=4)?bays*scale:0;
          data[ix*3+1]=Math.max(-32768,Math.round((pos.getY(ix)-base)/floorHeight*scale));
          data[ix*3+2]=style===2 && i!==front ? 6 : style;
        }
      }
    }
    // Negative style marks only road ribbons. Roofs and bridge markings stay unclassified.
    for(let i=roadStart;i<roadEnd;i++)data[3*i+2]=-1;
    geometry.setAttribute("cityFacade",new T.BufferAttribute(data,3));
  }

  // The far mesh has neither UVs nor a facade attribute. Project a filtered
  // grid onto vertical faces only and blend to this same pattern on near tiles
  // before their 180 m switch. Roofs and roads retain their own vertex colours.
  function distantWalls(shader,near){
    shader.vertexShader="varying vec4 districtWall;\n"+shader.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
      districtWall=vec4(dot(position.xz,vec2(normal.z,-normal.x)),position.y,abs(normal.y),-mvPosition.z);`);
    shader.fragmentShader="varying vec4 districtWall;\n"+shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec2 grid=districtWall.xy/vec2(3.62,3.31);
      vec2 texel=max(vec2(.001),fwidth(grid));
      float band=(1.-step(.09,districtWall.z))*(1.-smoothstep(320.,650.,districtWall.w));
      ${near?"band*=smoothstep(92.,164.,districtWall.w)*step(.5,vCityFacade.z);":""}
      if(band>0.){
        vec2 opening=clamp((vec2(.342,.285)-abs(fract(grid)-.5))/texel+.5,0.,1.);
        float level=fract(sin(dot(floor(grid),vec2(62.89,7.271)))*5391.6);
        float windowMask=mix(opening.x*opening.y,.39,smoothstep(.43,.9,max(texel.x,texel.y)));
        vec3 windowColour=mix(vec3(.27,.38,.46),vec3(.58,.69,.73),level);
        diffuseColor.rgb*=mix(vec3(1.),windowColour,band*windowMask);
      }`);
  }

  function create(T,baseMaterial,K) {
    const texture=atlas(T);
    const pbr=K?.citySurfaces && K.tier!=="low";
    const paint=pbr && window.KaistCityPaint?.create(T,K.tier==="high");
    if(pbr)baseMaterial.onBeforeCompile=shader=>distantWalls(shader,false);
    const material=pbr ? new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}) : baseMaterial.clone();
    material.onBeforeCompile=shader=>{
      shader.uniforms.cityWindowAtlas={value:texture};
      shader.vertexShader=shader.vertexShader.replace("#include <common>",
        "#include <common>\nattribute vec3 cityFacade;\nvarying vec4 vCityFacade;")
        .replace("#include <project_vertex>",
        "#include <project_vertex>\nvCityFacade=vec4(cityFacade.xy/32.,cityFacade.z,-mvPosition.z);");
      shader.fragmentShader=shader.fragmentShader.replace("#include <common>",
        "#include <common>\nuniform sampler2D cityWindowAtlas;\nvarying vec4 vCityFacade;")
        .replace("#include <color_fragment>", `#include <color_fragment>
          // Use continuous gradients, not the jump from one atlas row to the next.
          vec2 fullUV=vCityFacade.xy*vec2(.9375,-.9375/16.);
          vec2 gx=dFdx(fullUV),gy=dFdy(fullUV);
          float pane=0.;
          if (vCityFacade.z>0.5 && vCityFacade.y>=0.0 && vCityFacade.w<${pbr?"164.0":"110.0"}) {
            vec2 bay=fract(vCityFacade.xy);
            float row=(floor(vCityFacade.z+0.5)-1.0)*2.0+step(1.0,vCityFacade.y);
            if (row==2.0 && mod(floor(vCityFacade.x),3.0)>0.5) row=10.0;
            vec2 uv=vec2((bay.x*30.0+1.0)/32.0, (row+(1.0-bay.y)*0.9375+0.03125)/16.0);
            vec4 pixel=textureGrad(cityWindowAtlas,uv,gx,gy);
            vec3 ink=pixel.rgb;
            ${pbr?`
            pane=(1.-pixel.a)*(1.-smoothstep(60.,98.,vCityFacade.w));
            vec2 cell=floor(vCityFacade.xy);
            float blind=fract(sin(dot(cell,vec2(12.9898,78.233)))*4235.);
            float reveal=smoothstep(.02,.19,min(bay.x,1.-bay.x))*smoothstep(.03,.25,1.-bay.y);
            vec3 tint=mix(vec3(.25,.43,.58),vec3(.74,.80,.81),blind*blind);
            ink=mix(ink,ink*tint*(.53+.42*reveal),pane);
            ink*=.8+.2*smoothstep(.0,.52,vCityFacade.y);`:""}
            diffuseColor.rgb*=mix(ink,vec3(1.0),smoothstep(${pbr?"92.0,164.0":"65.0,110.0"},vCityFacade.w));
          }`);
      if(pbr)distantWalls(shader,true);
      if(paint){
        shader.uniforms.districtPaint={value:paint.texture};
        shader.uniforms.districtOrigin={value:paint.origin};
        shader.fragmentShader="uniform sampler2D districtPaint;\nuniform vec2 districtOrigin;\n"+shader.fragmentShader
          .replace("#include <color_fragment>",`#include <color_fragment>
            vec2 roadUV=(djPoint.xz-districtOrigin)/${paint.span.toFixed(1)};
            vec2 paintDX=dFdx(roadUV),paintDY=dFdy(roadUV);
            if(vCityFacade.z<-.5 && vCityFacade.w<64.){
              vec2 ink=textureGrad(districtPaint,roadUV,paintDX,paintDY).rg;
              ink=mix(smoothstep(vec2(.105),vec2(.78),ink),ink,smoothstep(8.,28.,vCityFacade.w));
              float wear=.86*(1.-smoothstep(45.,63.,length(vViewPosition)));
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.74,.64),ink.r*wear);
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.89,.51,.055),ink.g*wear);
            }`);
      }
      K?.citySurfaces?.finish(shader,{
        road:"1.-step(-.5,vCityFacade.z)",
        stone:"step(.5,vCityFacade.z)*(1.-pane)",
        glass:"pane",bay:"vCityFacade.xy",contact:"djRoadMask",water:true
      });
    };
    return {material,paint,dispose(){material.dispose();texture.dispose();if(paint)paint.dispose();}};
  }

  window.KaistCityFacades={attach,create,baySize:style=>bayWidth[styles[style]]};
})();
