// Shared contact shading for the street surface and the ground underneath it.
// The map records distance to built edges, independent of the sun shadow cascade.
window.KaistDistrictDaylight=function(K){
  if(!K.D.districtStarts || K.tier==="low")return;
  const samples={value:null},ready={value:0};
  K.districtPaneReady=new K.T.TextureLoader().loadAsync("content/districts/photos/panes.webp").then(texture=>{
    texture.colorSpace=K.T.SRGBColorSpace;
    texture.anisotropy=Math.min(4,K.renderer.capabilities.getMaxAnisotropy());
    samples.value=texture;ready.value=1;
    return true;
  }).catch(()=>false);
  // The four small swatches supply optical detail within existing openings only.
  K.districtGlazing=shader=>{
    shader.uniforms.paneSamples=samples;
    shader.uniforms.paneReady=ready;
    shader.fragmentShader=`
      uniform sampler2D paneSamples;
      uniform float paneReady;
      vec3 districtPane(vec3 base,vec2 uv,float seed,float amount){
        float cell=floor(fract(seed)*4.);
        vec2 st=vec2((cell+.025+.95*uv.x)*.25,.045+.91*uv.y);
        vec3 photo=texture2D(paneSamples,st).rgb;
        return mix(base,photo*1.32,amount*paneReady);
      }
    `+shader.fragmentShader;
  };
  const T=K.T,canvas=document.createElement("canvas");
  canvas.width=canvas.height=2048;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="white";
  ctx.fillRect(0,0,2048,2048);
  ctx.translate(1850,880);
  ctx.lineJoin="round";
  ctx.beginPath();
  for(const B of K.buildings){
    if(B.b.district==null)continue;
    for(const ring of [B.p,...B.holes]){
      ctx.moveTo(...ring[0]);
      for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i]);
      ctx.closePath();
    }
  }
  for(const [width,value] of [[19,248],[12,237],[8,224],[5,206],[3,180],[1.4,142]]){
    ctx.lineWidth=width;
    ctx.strokeStyle="rgb("+[value,value,value].join(",")+")";
    ctx.stroke();
  }
  const map=new T.CanvasTexture(canvas);
  map.flipY=false;
  K.districtShade=(shader,coord="groundXZ")=>{
    shader.uniforms.districtContact={value:map};
    shader.fragmentShader="uniform sampler2D districtContact;\n"+shader.fragmentShader.replace(
      "#include <opaque_fragment>",`
        vec2 contactUv=(${coord}+vec2(1850.,880.))/2048.;
        vec2 boundsFade=smoothstep(vec2(0.),vec2(.015),min(contactUv,1.-contactUv));
        float occlusion=1.-texture2D(districtContact,contactUv).r;
        outgoingLight*=1.-occlusion*boundsFade.x*boundsFade.y*vec3(1.,.94,.82);
        #include <opaque_fragment>`);
  };

  // Retain the old district cloud field if the common panorama is unavailable.
  if(K.citySurfaces){
    K.districtSkyReady=K.citySurfaces.skyReady.then(ok=>ok || fallbackSky());
  }else K.districtSkyReady=fallbackSky();
  function fallbackSky(){
  // A camera-relative sky samples a real cloud field. Fade to scene sky at
  // the horizon, outside the district, under heavy fog and after sunset.
  return new T.TextureLoader().loadAsync("content/districts/photos/clouds.webp").then(clouds=>{
    clouds.wrapS=T.MirroredRepeatWrapping;
    const uniforms={sky:{value:K.scene.background},clouds:{value:clouds},amount:{value:0},overcast:{value:0}};
    const material=new T.ShaderMaterial({
      uniforms,depthWrite:false,side:T.BackSide,
      vertexShader:`
        varying vec3 direction;
        void main(){
          direction=position;
          gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
          #ifdef USE_REVERSED_DEPTH_BUFFER
            gl_Position.z=0.;
          #endif
        }`,
      fragmentShader:`
        varying vec3 direction;
        uniform vec3 sky;
        uniform sampler2D clouds;
        uniform float amount,overcast;
        void main(){
          if(amount<.001)discard;
          vec3 d=normalize(direction);
          float y=max(0.,d.y);
          float az=atan(d.z,d.x)/3.14159265;
          float field=texture2D(clouds,vec2(az+.3,clamp(y*1.22,0.,1.))).r;
          float cloud=smoothstep(.19,.96,field)*smoothstep(.01,.24,y)*(1.-smoothstep(.64,.85,y));
          vec3 clear=sky*mix(vec3(1.08,1.04,1.),vec3(.22,.48,.76),smoothstep(0.,.72,y));
          vec3 lit=mix(clear,vec3(.98,.965,.945),cloud*.88);
          gl_FragColor=vec4(mix(sky,lit,amount*(1.-overcast*.85)),1.);
          #include <colorspace_fragment>
        }`
    });
    const sky=new T.Mesh(new T.SphereGeometry(1,40,20),material);
    sky.name="district-day-sky";sky.frustumCulled=false;sky.renderOrder=990;
    sky.onBeforeRender=(_r,scene,camera)=>{
      const {x,z}=camera.position;
      const edge=Math.min(x+1770,-70-x,z+860,1160-z);
      uniforms.amount.value=T.MathUtils.smoothstep(edge,0,120)*T.MathUtils.smoothstep(K.sun.intensity,.28,1.5)*
        T.MathUtils.smoothstep(scene.fog?.far??1500,180,700);
      uniforms.overcast.value=(K.liveEnvironment?.weather?.cloud_cover||0)/100;
    };
    K.scene.add(sky);
    return true;
  }).catch(()=>false);
  }
};
