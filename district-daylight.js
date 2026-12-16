// Static estimate of sky loss and diffuse colour returned by nearby walls.
// Use the finished footprint and roof height, including custom profiles.
// Only the existing linear vertex colours survive construction.
window.KaistBakeStreetLight=function(K,ranges){
  if(K.tier!=="high" || !ranges?.length)return;
  const radius=24,step=6,cells=new Map();
  const walls=new Map();
  for(const r of ranges)if(!r.apron)walls.set(r.b,r);
  const key=(x,z)=>x*65536+z;
  const rays=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
  for(const {b,p,holes=[],top} of K.buildings){
    if(b.district==null || !Number.isFinite(top))continue;
    const tint=walls.get(b)?.wall ?? b.elevation?.wallTint ?? window.KaistRealismProfile?.(b)?.wall ?? "#bab7b1";
    const albedo=new K.T.Color(tint);
    for(const ring of [p,...holes])for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
      const edge={b,x,z,dx:u-x,dz:v-z,top,albedo};
      for(let a=Math.floor((Math.min(x,u)-radius)/radius);a<=Math.floor((Math.max(x,u)+radius)/radius);a++)
        for(let c=Math.floor((Math.min(z,v)-radius)/radius);c<=Math.floor((Math.max(z,v)+radius)/radius);c++){
          const id=key(a,c);
          if(!cells.has(id))cells.set(id,[]);
          cells.get(id).push(edge);
        }
    }
  }
  // Cache sky visibility at pedestrian height on a sparse grid per receiver.
  // The wall colour and height fade are estimates, not measured irradiance.
  const cache=new Map();
  let previous,previousGrade;
  for(const {b,pos,col,norm,start,end,apron,ground=walls.get(b)?.ground} of ranges){
    if(!Number.isFinite(ground))continue;
    if(previous!==b || ground!==previousGrade)cache.clear();
    previous=b;previousGrade=ground;
    function sample(i,j){
      const id=key(i,j);
      if(cache.has(id))return cache.get(id);
      const x=i*step,z=j*step;
      const edges=cells.get(key(Math.floor(x/radius),Math.floor(z/radius)))||[];
      const loss=[0,0,0];
      for(const [ux,uz] of rays){
        let distance=radius,hit=null;
        for(const e of edges){
          if(e.b===b || e.top<=ground+1.6)continue;
          const det=ux*e.dz-uz*e.dx;
          if(Math.abs(det)<1e-7)continue;
          const dx=e.x-x,dz=e.z-z,t=(dx*e.dz-dz*e.dx)/det;
          if(t<=0 || t>=distance)continue;
          const s=(dx*uz-dz*ux)/det;
          if(s>=0 && s<=1){distance=t;hit=e;}
        }
        if(!hit)continue;
        const h=hit.top-ground-1.6;
        const weight=(1-distance/radius)*h*h/(h*h+distance*distance)/rays.length;
        loss[0]+=weight*(.32-.15*hit.albedo.r);
        loss[1]+=weight*(.31-.15*hit.albedo.g);
        loss[2]+=weight*(.29-.15*hit.albedo.b);
      }
      cache.set(id,loss);
      return loss;
    }
    for(let k=start;k<end;k+=3){
      // Follow sloping apron strips and embedded drain lips at ground
      // level. Interpolate the same sky visibility as the wall foot.
      const lift=apron?0:pos[k+1]-ground;
      if(lift>=12 || (norm && Math.abs(norm[k+1])>.82))continue;
      const x=pos[k]/step,z=pos[k+2]/step,i=Math.floor(x),j=Math.floor(z);
      const a=sample(i,j),c=sample(i+1,j),d=sample(i,j+1),e=sample(i+1,j+1);
      const u=x-i,v=z-j,amount=1-Math.max(0,lift)/12;
      for(let n=0;n<3;n++){
        const l=a[n]+(c[n]-a[n])*u,r=d[n]+(e[n]-d[n])*u;
        col[k+n]*=1-amount*(l+(r-l)*v);
      }
    }
  }
};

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

  // A camera-relative sky samples a real cloud field. Fade to scene sky at
  // the horizon, outside the district, under heavy fog and after sunset.
  const weather={districtClouds:{value:null},districtAmount:{value:0},districtOvercast:{value:0}};
  const fieldShader=`
    uniform sampler2D districtClouds;
    uniform float districtAmount,districtOvercast;
    vec3 districtSkyColor(vec3 d,vec3 sky,float bias){
      float y=max(0.,d.y);
      float az=atan(d.z,d.x)/3.14159265;
      float field=texture2D(districtClouds,vec2(az+.3,clamp(y*1.22,0.,1.)),bias).r;
      float cloud=smoothstep(.19,.96,field)*smoothstep(.01,.24,y)*(1.-smoothstep(.64,.85,y));
      vec3 clear=sky*mix(vec3(1.08,1.04,1.),vec3(.22,.48,.76),smoothstep(0.,.72,y));
      vec3 lit=mix(clear,vec3(.98,.965,.945),cloud*.88);
      return mix(sky,lit,districtAmount*(1.-districtOvercast*.85));
    }`;
  function update(camera){
    if(!weather.districtClouds.value)return;
    const {x,z}=camera.position;
    const edge=Math.min(x+1770,-70-x,z+860,1160-z);
    weather.districtAmount.value=T.MathUtils.smoothstep(edge,0,120)*T.MathUtils.smoothstep(K.sun.intensity,.28,1.5)*
        T.MathUtils.smoothstep(K.scene.fog?.far??1500,180,700);
    weather.districtOvercast.value=(K.liveEnvironment?.weather?.cloud_cover||0)/100;
  }
  // Share the live uniforms even if the glass compiles before the sky loads.
  if(K.tier==="high")K.districtSky={weather,fieldShader,update};
  K.districtSkyReady=new T.TextureLoader().loadAsync("content/districts/photos/clouds.webp").then(clouds=>{
    clouds.wrapS=T.MirroredRepeatWrapping;
    weather.districtClouds.value=clouds;
    const uniforms={sky:{value:K.scene.background},...weather};
    const material=new T.ShaderMaterial({
      uniforms,depthWrite:false,side:T.BackSide,
      vertexShader:`
        varying vec3 direction;
        void main(){
          direction=position;
          gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
        }`,
      fragmentShader:`
        varying vec3 direction;
        uniform vec3 sky;
        ${fieldShader}
        void main(){
          if(districtAmount<.001)discard;
          gl_FragColor=vec4(districtSkyColor(normalize(direction),sky,0.),1.);
          #include <colorspace_fragment>
        }`
    });
    const sky=new T.Mesh(new T.SphereGeometry(1,40,20),material);
    sky.name="district-day-sky";sky.frustumCulled=false;sky.renderOrder=990;
    sky.onBeforeRender=(_r,_scene,camera)=>update(camera);
    K.scene.add(sky);
    return true;
  }).catch(()=>false);
};
