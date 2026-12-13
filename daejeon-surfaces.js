// Shared metre-scale materials for both city loaders. CC0 scan provenance in content/ground/city.
// All samplers belong to the world, never to individual tiles or buildings.
(() => {
  "use strict";
  const scriptURL = globalThis.document?.currentScript?.src;

  // One small camera-local plan. Red is contact attenuation, green and blue
  // encode roof and base elevations above a moving datum, in metres.
  function localPlan(K) {
    const T=K.T, canvas=document.createElement("canvas");
    canvas.width=canvas.height=512;
    const ctx=canvas.getContext("2d",{alpha:false});
    const texture=new T.CanvasTexture(canvas), origin=new T.Vector3();
    texture.flipY=false;
    texture.generateMipmaps=false;
    texture.minFilter=T.LinearFilter;
    let lastX=Infinity,lastZ=Infinity,revision=0,drawn=-1;
    function update(x,z) {
      if(Math.hypot(x-lastX,z-lastZ)<32 && drawn===revision)return;
      lastX=x;lastZ=z;drawn=revision;
      const left=Math.floor(x)-128,north=Math.floor(z)-128;
      const datum=Math.floor(K.player?.pos.y||0)-48;
      origin.set(left,datum,north);
      ctx.setTransform(2,0,0,2,-2*left,-2*north);
      ctx.fillStyle="#ff0000";ctx.fillRect(left,north,256,256);
      const edges=new Path2D(), shapes=[];
      function record(p,holes,base,top) {
        if(!Number.isFinite(top+base))return;
        const path=new Path2D();
        function trace(ring) {
          path.moveTo(...ring[0]);
          for(let i=1;i<ring.length;i++)path.lineTo(...ring[i]);
          path.closePath();
        }
        trace(p);
        for(const hole of holes||[])if(hole.length)trace(hole);
        edges.addPath(path);
        shapes.push({path,top,base});
      }
      function add(list) {
        for(const b of list) {
          const [a,c,d,e]=b.box;
          if(a>left+262||c>north+262||d<left-6||e<north-6)continue;
          record(b.p,b.holes,b.y0,b.top);
        }
      }
      add(K.buildings);
      for(const tile of K.daejeon?.active.values()||[]){
        if(Math.abs(tile.tx*500+250-x)<460 && Math.abs(tile.tz*500+250-z)<460)add(tile.buildings.buildings);
      }
      K.cityWalk?.stream.forNearbyBuildings?.(x,z,record);
      ctx.lineJoin="round";
      for(const [width,value] of [[14,249],[8,236],[5,217],[3,192],[1.5,150],[.7,116]]){
        ctx.lineWidth=width;ctx.strokeStyle="rgb("+value+",0,0)";ctx.stroke(edges);
      }
      for(const {path,top,base} of shapes){
        ctx.fillStyle="rgb(116,"+Math.round(top-datum)+","+Math.round(base-datum)+")";
        ctx.fill(path,"evenodd");
      }
      texture.needsUpdate=true;
    }
    return {texture,origin,update,invalidate(){revision++;}};
  }

  const skyCode=`
    uniform sampler2D djClouds;
    uniform vec3 djSky, djSun;
    uniform float djCover, djDay, djSkyLoaded;
    vec3 djEnvironment(vec3 ray) {
      float up=clamp(ray.y,0.,1.);
      float azimuth=atan(ray.z,ray.x)-atan(djSun.z,djSun.x);
      vec2 st=vec2(.595+azimuth*.159154943,asin(up)*.63661977);
      vec3 field=texture2D(djClouds,st).rgb;
      float cloud=smoothstep(.52,.94,field.r/max(.02,field.b));
      vec3 clear=mix(djSky,vec3(.045,.22,.54),smoothstep(.015,.82,up));
      vec3 light=mix(clear,field*vec3(1.16,1.10,1.03),.40+.57*cloud);
      float sunCos=max(0.,dot(ray,djSun));
      light+=vec3(1.,.84,.61)*(.22*pow(sunCos,14.)+1.5*pow(sunCos,620.));
      light=mix(light,vec3(.46,.52,.58)*(.78+.37*field.r),smoothstep(.24,1.,djCover));
      light*=mix(vec3(1.),djSky/vec3(.485,.687,.863),.67);
      return mix(djSky,light,djDay*djSkyLoaded*smoothstep(.005,.125,up));
    }`;

  function dome(K,uniforms) {
    const T=K.T;
    const mat=new T.ShaderMaterial({
      uniforms,side:T.BackSide,depthWrite:false,
      vertexShader:`
        varying vec3 djRay;
        void main(){
          djRay=position;
          gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
        }`,
      fragmentShader:skyCode+`
        varying vec3 djRay;
        void main(){
          gl_FragColor=vec4(djEnvironment(normalize(djRay)),1.);
          #include <colorspace_fragment>
        }`
    });
    const sky=new T.Mesh(new T.SphereGeometry(1,24,12),mat);
    sky.name="daejeon-day-sky";sky.frustumCulled=false;sky.renderOrder=990;
    K.scene.add(sky);
    return sky;
  }

  const planCode=`
    uniform vec3 djOrigin;
    uniform sampler2D djPlan;
    vec2 djPlanUV(vec3 p){return (p.xz-djOrigin.xz)/256.;}
    float djOcclusion(vec3 p){
      vec2 uv=djPlanUV(p);
      float local=1.-smoothstep(.38,.49,max(abs(uv.x-.5),abs(uv.y-.5)));
      return (1.-texture2D(djPlan,uv).r)*local;
    }`;

  // Approximate the first nearby reflected roofline using the actual resident footprints.
  // Fades out before the edge of the plan. No extra scene render or static Tokyo light bake.
  const reflectionCode=`
    vec3 djReflection(vec3 p,vec3 ray,vec3 wall,float dist) {
      vec3 env=mix(djSky*vec3(.095,.108,.13),djEnvironment(ray),smoothstep(-.08,.045,ray.y));
      #ifdef DJ_NEAR_REFLECTIONS
      if(dist<58. && ray.y>-.45) {
        vec3 start=p+wall*.85;
        float t=1.6;
        for(int i=0;i<11;i++) {
          vec3 hit=start+ray*t;
          vec2 heights=texture2D(djPlan,djPlanUV(hit)).gb*255.+djOrigin.y;
          if(heights.x>hit.y && heights.y<hit.y+1.) {
            float h=hit.y-heights.y;
            float band=smoothstep(.15,.28,fract(h/3.35))*(1.-smoothstep(.67,.76,fract(h/3.35)));
            float edge=smoothstep(0.,1.1,heights.x-hit.y);
            vec3 opposite=djSky*mix(vec3(.33,.27,.22),vec3(.083,.13,.17),band);
            env=mix(env,opposite,edge*(1.-smoothstep(32.,58.,dist))*(1.-smoothstep(33.,60.,t)));
            break;
          }
          t=t*1.19+1.24;
        }
      }
      #endif
      return env;
    }`;

  // A scan is read in the plane of the surface. Use signed tangent directions
  // so slopes and opposite-facing walls do not invert a normal map.
  const scanCode=`
    uniform sampler2D djRoad, djStone;
    uniform vec2 djReady;
    uniform float djWet;
    varying vec3 djPoint;
    void djFinish(inout vec3 albedo,inout vec3 n,inout float rough,float asphalt,float concrete,float fade){
      vec3 N=normalize(n*mat3(viewMatrix));
      vec3 tangent=abs(N.y)>.72 ? normalize(cross(vec3(0.,0.,-1.),N)) : normalize(cross(vec3(0.,1.,0.),N));
      vec3 bitangent=cross(N,tangent);
      vec2 uv=abs(N.y)>.72 ? vec2(djPoint.x,-djPoint.z) : vec2(dot(tangent,djPoint),djPoint.y);
      vec4 tile=texture2D(djStone,uv/3.8);
      vec4 road=texture2D(djRoad,uv/5.6);
      // Decorrelate the scan's long cracks without stretching the grain at tile boundaries.
      vec4 second=texture2D(djRoad,vec2(-uv.y,uv.x)/7.63);
      second.gb=vec2(second.b,1.-second.g);
      float phase=sin(uv.x*.31+uv.y*.24)+.58*sin(uv.y*.47-uv.x*.085);
      road=mix(road,second,smoothstep(-.86,.79,phase));
      float a=asphalt*djReady.x*fade,b=concrete*djReady.y*fade;
      float grain=clamp((road.r-.349)*3.20,-.57,.49);
      float pores=clamp((tile.r-.543)*2.95,-.41,.39);
      albedo*=1.+a*(grain-.095)+b*(pores-.026);
      float film=djWet*smoothstep(.0,.9,N.y);
      albedo*=1.-(.39*a+.19*b)*film;
      rough=mix(rough,clamp(road.a-.075-.49*film,.13,.98),a);
      rough=mix(rough,clamp(tile.a-.04-.28*film,.22,.98),b);
      vec2 slope=((road.gb-.5)*a*1.48+(tile.gb-.5)*b*1.68)*(1.-film*.68);
      n=normalize(n+mat3(viewMatrix)*(tangent*slope.x+bitangent*slope.y));
    }`;

  window.KaistCitySurfaces=function(K) {
    const root=new URL("content/ground/city/",scriptURL||document.baseURI);
    const T=K.T, low=K.tier==="low", high=K.tier==="high";
    const plan=low?null:localPlan(K),loader=new T.TextureLoader();
    const uniforms={
      djSun:{value:new T.Vector3()},djSky:{value:K.scene.background},djClouds:{value:null},
      djCover:{value:0},djDay:{value:0},djSkyLoaded:{value:0},djWet:{value:0},
      djRoad:{value:null},djStone:{value:null},djReady:{value:new T.Vector2()},
      djPlan:{value:plan?.texture},djOrigin:{value:plan?.origin}
    };
    const sky=dome(K,uniforms);
    sky.visible=false;
    const loaded={};
    async function load(name,slot,channel) {
      try {
        const url=new URL(name+".webp",root);
        if(scriptURL)url.search=new URL(scriptURL).search;
        const t=await loader.loadAsync(url.href);
        t.wrapS=T.RepeatWrapping;
        if(channel){
          t.wrapT=T.RepeatWrapping;
          t.anisotropy=Math.min(high?8:4,K.renderer.capabilities.getMaxAnisotropy());
          uniforms.djReady.value[channel]=1;
        }else{
          t.colorSpace=T.SRGBColorSpace;
          uniforms.djSkyLoaded.value=1;
        }
        uniforms[slot].value=t;
        loaded[name]=true;
      }catch(_){loaded[name]=false;}
      return loaded[name];
    }
    const skyReady=load("daylight","djClouds");
    const ready=Promise.all(low?[skyReady]:[skyReady,load("asphalt","djRoad","x"),load("concrete","djStone","y")]);
    function update(x,z) {
      const {sun,scene}=K;
      uniforms.djSun.value.subVectors(sun.position,sun.target.position).normalize();
      uniforms.djDay.value=T.MathUtils.smoothstep(sun.intensity,.25,1.45)*T.MathUtils.smoothstep(scene.fog?.far??1500,180,700);
      uniforms.djCover.value=K.weather?.cloud??((K.liveEnvironment?.weather?.cloud_cover||0)/100);
      uniforms.djWet.value=K.weather?.wet||0;
      sky.visible=!!loaded.daylight && uniforms.djDay.value>.001;
      plan?.update(x,z);
    }
    // Hook after each native shader's atlas/paint logic, before direct lighting.
    function finish(shader,{road="0.",stone="0.",glass,contact=false,water=false}) {
      if(low)return;
      Object.assign(shader.uniforms,uniforms);
      shader.vertexShader="varying vec3 djPoint;\n"+shader.vertexShader.replace("#include <project_vertex>",
        "#include <project_vertex>\ndjPoint=(modelMatrix*vec4(transformed,1.)).xyz;");
      const reflective=glass||water;
      const head=scanCode+planCode+(reflective?skyCode:"")+(glass?reflectionCode:"");
      shader.fragmentShader=(high?"#define DJ_NEAR_REFLECTIONS\n":"")+head+"\n"+shader.fragmentShader
        .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
          float djDistance=length(vViewPosition);
          float djFade=1.-smoothstep(35.,96.,djDistance);
          float djGlass=${glass||"0."};
          vec3 djN=inverseTransformDirection(normal,viewMatrix);
          float djRoadMask=${road};
          float djStoneMask=${stone};
          float djRough=.93;
          #ifdef STANDARD
            djRough=roughnessFactor;
          #endif
          djFinish(diffuseColor.rgb,normal,djRough,djRoadMask,djStoneMask,djFade);
          #ifdef STANDARD
            roughnessFactor=mix(djRough,.19,djGlass);
          #endif`)
        .replace("#include <opaque_fragment>",`
          ${contact?`outgoingLight*=1.-djOcclusion(djPoint)*vec3(.91,.87,.78)*djFade*${contact===true?"1.":contact};`:""}
          ${glass?`if(djGlass>.01 && djFade>0.) {
            vec3 eye=normalize(vViewPosition);
            vec3 reflected=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
            float f=pow(1.-clamp(dot(normal,eye),0.,1.),5.);
            float fresnel=.155+.845*f;
            vec3 view=djReflection(djPoint,reflected,djN,djDistance);
            outgoingLight=mix(outgoingLight,view,djDay*djGlass*djFade*fresnel);
          }`:""}
          ${water?`if(djWet>.01 && djRoadMask>0. && djFade>0.) {
            vec3 eye=normalize(vViewPosition);
            vec3 dir=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
            float edge=pow(1.-clamp(dot(normal,eye),0.,1.),5.);
            outgoingLight=mix(outgoingLight,djEnvironment(dir),(.025+.53*edge)*djFade*djRoadMask*djWet*djDay);
          }`:""}
          #include <opaque_fragment>`);
    }
    return {ready,loaded,skyReady,update,finish,invalidate(){plan?.invalidate();}};
  };
})();
