// Renderer and GLSL adapted from Tokyo Platform (src/optics.ts, src/water.ts).
// Copyright (c) 2026 norio. See TOKYO-PLATFORM-LICENSE.txt.
// Only the player camera is postprocessed. The pond mirror, map, avatar and HUD
// keep their own targets and cannot recursively enter this pass.
(() => {
  "use strict";
  const vertexShader=`
  varying vec2 st;
  void main(){ st=uv; gl_Position=vec4(position.xy,0.,1.); }
  `;
  const reconstruct=`
  varying vec2 st;
  uniform highp sampler2D zBuffer;
  uniform mat4 unproject;
  uniform mat4 cameraWorld;
  uniform vec3 sunDir;
  float noise(vec2 p) {return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  vec3 point(vec2 uv) {
    float z=textureLod(zBuffer,uv,0.).r;
    // EXT_clip_control projects directly into [0,1] for reversed depth.
    #ifndef USE_REVERSED_DEPTH_BUFFER
    z=z*2.-1.;
    #endif
    vec4 h=unproject*vec4(uv*2.-1.,z,1.);
    return h.xyz/h.w;
  }
  `;
  const contact=`
  uniform vec2 px;
  float ambientOcclusion(vec2 uv, vec3 p){
    if(-p.z>40.) return 1.;
    vec3 a=point(uv+vec2(px.x,0.))-p;
    vec3 b=p-point(uv-vec2(px.x,0.));
    vec3 c=point(uv+vec2(0.,px.y))-p;
    vec3 d=p-point(uv-vec2(0.,px.y));
    vec3 crossed=cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d);
    vec3 normal=crossed/max(.000001,length(crossed));
    float angle=6.283*noise(gl_FragCoord.xy);
    vec2 dir=vec2(cos(angle),sin(angle));
    float occ=0.;
    float r=min(128.,.38/(-p.z*px.y));
    mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
    for(int j=0;j<12;j++){
      float t=(float(j)+.5)/12.;
      vec2 tap=uv+round(dir*(1.5+r*t*t))*px;
      vec3 v=point(tap)-p;
      float dist=length(v);
      float horizon=max(0.,dot(normal,v)/max(dist,.0001)-.075);
      occ+=horizon*max(0.,1.-dist*dist*3.);
      dir=turn*dir;
    }
    return clamp(1.-occ*.19,.34,1.);
  }

  vec3 contact(vec3 pixel,vec2 uv,vec3 p){
    if(dot(pixel,vec3(.33))>=1.)return pixel;
    float ao=ambientOcclusion(uv,p);
    return pixel*mix(ao,1.,smoothstep(.35,1.,dot(pixel,vec3(.33))));
  }
  `;
  const downsample=`
  varying vec2 st;
  uniform vec2 texel;
  uniform sampler2D frame;
  uniform float threshold;
  vec3 tap(vec2 offset){
    vec3 c=texture2D(frame,st+offset*texel).rgb;
    if(threshold>0.) c=max(min(c,vec3(9.))-vec3(threshold),vec3(0.));
    return c;
  }
  void main(){
    vec3 total=4.*tap(vec2(0.));
    for(int i=0;i<4;i++){
      vec2 d=vec2(i>=2?-1.:1.,i%2==0?-1.:1.);
      total+=2.*tap(d*.95)+tap(d*2.16);
    }
    gl_FragColor=vec4(total/16.,1.);
  }
  `;
  const shafts=reconstruct+`
    uniform highp sampler2DShadow shadowTex;
    uniform mat4 worldToSun;
    uniform float daylight;
    void main(){
      vec3 ray=mat3(cameraWorld)*point(st);
      float d=min(50.,length(ray));
      vec3 view=normalize(ray);
      vec3 start=(worldToSun*cameraWorld[3]).xyz;
      vec3 stepSun=mat3(worldToSun)*view*d/16.;
      vec3 uv=start+stepSun*noise(gl_FragCoord.xy);
      float lit=0.;
      for(int i=0;i<16;i++){
        lit+=textureLod(shadowTex,uv,0.);
        uv+=stepSun;
      }
      float phase=1./(.065+max(0.,1.-dot(view,sunDir)));
      float fog=(lit/16.)*d*(.00034+.00027*phase);
      gl_FragColor=vec4(fog*daylight*vec3(1.,.87,.69),1.);
    }`;
  const reflections=`
    uniform mat4 projection;
    uniform sampler2D roadScan;
    uniform vec2 scanReady;
    vec2 projectView(vec3 v){
      vec4 p=projection*vec4(v,1.);
      return .5+.5*p.xy/p.w;
    }
  vec3 screenReflection(vec3 origin,vec3 dir,vec3 fallback,float spread){
    float last=0.;
    bool inFront=false;
    for(int i=1;i<=40;i++){
      // Short steps next to the waterline, expanding out to about 59 metres.
      float j=float(i);
      float t=.018+j*(.042+j*(.011+j*.00062));
      vec3 q=origin+dir*t;
      if(q.z>=-.05)break;
      vec2 uv=projectView(q);
      if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))break;
      float gap=point(uv).z-q.z;
      if(inFront && gap>=0.){
        // Refine only front-to-back crossings. Reject depth jumps at
        // silhouettes instead of stretching the foreground over the water.
        float lo=last,hi=t;
        for(int k=0;k<5;k++){
          float mid=(lo+hi)*.5;
          vec3 samplePos=origin+dir*mid;
          vec2 sampleUV=projectView(samplePos);
          float dz=point(sampleUV).z-samplePos.z;
          if(dz>=0.){
            hi=mid;
            uv=sampleUV;
            gap=dz;
          }else lo=mid;
        }
        float thickness=.04-.012*(origin.z+dir.z*hi);
        if(gap<thickness){
          vec2 edge=min(uv,1.-uv);
          float weight=smoothstep(.003,.054,min(edge.x,edge.y))*(1.-smoothstep(thickness*.24,thickness,gap));
          vec3 reflected=textureLod(sceneHDR,uv,0.).rgb;
          if(spread>.0){
            vec2 stepUV=px*spread*smoothstep(.1,6.,hi);
            vec2 across=stepUV*vec2(1.06,.42),along=stepUV*vec2(-.36,1.42);
            vec3 taps=textureLod(sceneHDR,uv+across,0.).rgb+textureLod(sceneHDR,uv-across,0.).rgb+
                      textureLod(sceneHDR,uv+along,0.).rgb+textureLod(sceneHDR,uv-along,0.).rgb;
            reflected=reflected*.28+taps*.18;
          }
          return mix(fallback,reflected,weight);
        }
      }
      inFront=gap<0.;
      last=t;
    }
    return fallback;
  }
    vec3 reflectSurface(vec3 p,vec3 fallback,float strength){
      if(strength<.025 || -p.z>64.)return fallback;
      vec3 a=point(st+vec2(px.x,0.))-p,b=p-point(st-vec2(px.x,0.));
      vec3 c=point(st+vec2(0.,px.y))-p,d=p-point(st-vec2(0.,px.y));
      vec3 n=cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d);
      if(dot(n,n)<1e-15)return fallback;
      n=normalize(n);
      float spread=0.;
      if(abs((mat3(cameraWorld)*n).y)>.87){
        // Subpixel ripples are tied to the surface, never to a frame counter.
        vec2 w=(cameraWorld*vec4(p,1.)).xz;
        vec2 ripple=sin(w*vec2(14.,17.)+sin(w.yx*5.))+.48*sin(w.yx*27.);
        spread=clamp(2.35-3.*strength,.55,2.2);
        vec2 slope=ripple*.002;
        if(scanReady.x>.5 && strength<.54){
          vec2 grain=textureLod(roadScan,w*vec2(1.,-1.)/5.6,1.).gb-.5;
          slope+=vec2(grain.x,-grain.y)*.075;
        }
        vec3 perturb=vec3(slope.x,0.,slope.y)*mat3(cameraWorld);
        n=normalize(n+perturb*spread);
      }
      vec3 dir=reflect(normalize(p),n);
      vec3 hit=screenReflection(p+.042*n,dir,fallback,spread);
      float f=1.-clamp(dot(n,-normalize(p)),0.,1.);
      return mix(fallback,hit,strength*(.57+.43*f)*(1.-smoothstep(36.,64.,-p.z)));
    }`;
  const film=`
    uniform sampler2D blur0,blur1,blur2,beams;
    uniform float exposure,haze,dusk;
  vec3 shoulder(vec3 x) {
    // Softly desaturate the shoulder of bright highlights before display encoding.
    x=max(x-vec3(.004),vec3(0.));
    float y=dot(x,vec3(.24,.68,.08));
    x=mix(x,vec3(y),.09*smoothstep(1.,4.,y));
    vec3 f=(x*(2.46*x+.04))/(x*(2.43*x+.76)+.147);
    return clamp(f,0.,1.);
  }
    void main(){
      vec4 src=texture2D(sceneHDR,st);
      vec3 pixel=src.rgb;
      #ifdef DETAIL
        vec3 p=point(st);
        pixel=reflectSurface(p,pixel,1.-src.a);
        pixel=contact(pixel,st,p);
        pixel+=texture2D(beams,st).rgb*haze;
      #endif
      vec3 flare=.38*texture2D(blur0,st).rgb+.34*texture2D(blur1,st).rgb+.28*texture2D(blur2,st).rgb;
      vec2 uv=st*2.-1.;
      pixel=(pixel+(.12+.14*dusk)*flare)*(1.-.078*dot(uv,uv));
      vec3 linear=max(vec3(0.),exposure*pixel);
      vec3 mapped=shoulder(linear);
      // Keep the unlit part of roads legible without clipping bright shop signs.
      float dark=1.-smoothstep(.018,.14,dot(linear,vec3(.23,.69,.08)));
      mapped=mix(mapped,linear*1.34/(1.+linear),dusk*dark*.85);
      float luma=dot(mapped,vec3(.23,.69,.08));
      mapped=mix(vec3(luma),mapped,.95);
      mapped*=mix(vec3(.81,.91,1.035),vec3(1.035,1.012,.98),smoothstep(.04,.6,luma));
      gl_FragColor=vec4(mapped,1.);
      #include <colorspace_fragment>
    }`;

  window.KaistOptics=function(K){
    const {T,renderer:r,scene,sun}=K,high=K.tier==="high";
    const options=new URLSearchParams(location.search);
    const capable=r.extensions.has("EXT_color_buffer_float") || r.extensions.has("EXT_color_buffer_half_float");
    const direct=view=>r.render(scene,view);
    if(K.tier==="low" || !capable || options.get("optics")==="off")
      return Object.assign(direct,{linearHDR:false});
    const source=K.citySurfaces?.probeSource;
    const probes=high && source ? window.KaistLightField(K,source) : null;
    const trace=source?.uniforms.djTrace;
    const gl=r.getContext();
    const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES);
    const msaa=samples?.some(n=>n>=2) ? 2 : 0;
    const stats={hdr:true,high,frames:0,msaa,probes:probes?.stats,ssr:high && options.get("ssr")!=="off"};
    const resources=[],canvas=r.domElement;
    function target(name,depth=false){
      const t=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:depth,
        samples:depth?msaa:0,depthTexture:depth && high?new T.DepthTexture(1,1,T.UnsignedIntType):null});
      t.texture.name=name;resources.push(t);
      return t;
    }
    const frame=target("world-linear-hdr",true);
    const blur=[0,1,2].map(i=>target("city-bloom-"+i));
    const beams=high?target("city-light-shafts"):null;
    const common={zBuffer:{value:frame.depthTexture},unproject:{value:null},projection:{value:null},
      cameraWorld:{value:null},sunDir:{value:new T.Vector3()},px:{value:new T.Vector2()}};
    const geometry=new T.BufferGeometry();
    geometry.setAttribute("position",new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
    geometry.setAttribute("uv",new T.Float32BufferAttribute([0,0,2,0,0,2],2));
    const camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
    function pass(fragmentShader,uniforms){
      const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthWrite:false,
        depthTest:false,toneMapped:false,blending:T.NoBlending});
      const quad=new T.Mesh(geometry,material);quad.frustumCulled=false;resources.push(material);
      return to=>{r.setRenderTarget(to);r.render(quad,camera);};
    }
    const down={texel:{value:new T.Vector2()},frame:{value:null},threshold:{value:.69}};
    const blurPass=pass(downsample,down);
    const volume={...common,worldToSun:{value:sun.shadow.matrix},shadowTex:{value:null},daylight:{value:0}};
    const beamPass=high&&pass(shafts,volume);
    const uniforms={...common,exposure:{value:1},haze:{value:0},dusk:{value:0},sceneHDR:{value:frame.texture},
      roadScan:source?.uniforms.djRoad||{value:null},scanReady:source?.uniforms.djReady||{value:new T.Vector2()},
      blur0:{value:blur[0].texture},blur1:{value:blur[1].texture},blur2:{value:blur[2].texture},
      beams:{value:beams?.texture}};
    const finalPass=pass("uniform sampler2D sceneHDR;\n"+
      (high?"#define DETAIL\n"+reconstruct+contact+reflections:"varying vec2 st;\n")+film,uniforms);
    const dims=new T.Vector2();
    function resize(){
      r.getDrawingBufferSize(dims);
      const w=Math.max(1,dims.x),h=Math.max(1,dims.y);
      if(frame.width===w && frame.height===h)return;
      frame.setSize(w,h);
      for(let i=0;i<3;i++)blur[i].setSize(Math.max(1,w>>(i+1)),Math.max(1,h>>(i+1)));
      beams?.setSize(Math.ceil(w/3),Math.ceil(h/3));common.px.value.set(1/w,1/h);
      stats.width=w;stats.height=h;
    }
    let disposed=false;
    function restore(){probes?.invalidate();}
    canvas.addEventListener("webglcontextrestored",restore);
    function dispose(){
      if(disposed)return;
      canvas.removeEventListener("webglcontextrestored",restore);
      for(const obj of resources)obj.dispose();
      geometry.dispose();probes?.dispose();disposed=true;
    }
    function draw(view){
      if(disposed || r.getRenderTarget() || r.xr.isPresenting)return direct(view);
      const reset=r.info.autoReset;
      try{
        resize();
        probes?.refresh();
        if(reset)r.info.reset();
        r.info.autoReset=false;
        r.setRenderTarget(frame);
        if(trace)trace.value=stats.ssr?1:0;
        direct(view);
        if(trace)trace.value=0;
        common.cameraWorld.value=view.matrixWorld;
        common.unproject.value=view.projectionMatrixInverse;
        common.projection.value=view.projectionMatrix;
        common.sunDir.value.subVectors(sun.position,sun.target.position).normalize();
        const daylight=source?.uniforms.djDay.value||0;
        const shadow=sun.shadow.map?.depthTexture;
        uniforms.haze.value=0;
        if(high && shadow?.compareFunction && daylight>.001 && r.shadowMap.enabled){
          volume.shadowTex.value=shadow;
          volume.daylight.value=daylight;
          beamPass(beams);
          uniforms.haze.value=1;
        }
        const dusk=uniforms.dusk.value=1.-T.MathUtils.smoothstep(sun.intensity,.17,1.15);
        let prev=frame;
        for(let i=0;i<3;i++){
          down.frame.value=prev.texture;down.texel.value.set(1/prev.width,1/prev.height);
          down.threshold.value=i===0?.69-.34*dusk:0;blurPass(blur[i]);prev=blur[i];
        }
        uniforms.exposure.value=r.toneMappingExposure*.87;
        finalPass(null);
        stats.frames++;stats.shafts=uniforms.haze.value===1;
        stats.reversed=!!view.reversedDepth;
      }finally{
        if(trace)trace.value=0;
        r.info.autoReset=reset;
        r.setRenderTarget(null);
      }
    }
    return Object.assign(draw,{linearHDR:true,dispose,stats});
  };
})();
