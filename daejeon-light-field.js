// Camera-local adaptation of Tokyo Platform's illumination and light field.
// Copyright (c) 2026 norio. MIT notice in TOKYO-PLATFORM-LICENSE.txt.
// A small radiance volume and a filtered reflection cube follow the streamed city.
// They use the existing local roof raster, so capturing a probe never submits NPCs,
// shadow passes or the interactive scene six more times.
(() => {
  "use strict";

  // Static directional visibility in four azimuth sectors, reconstructed at the current
  // sun direction in the wall shader. Texel centres are spaced 4 m apart horizontally.
  const size=48,levels=10;
  const fieldShader=`
    uniform float level;
    varying vec2 st;
    float blocked(vec3 p,vec2 dir){
      float horizon=0.;
      for(int i=0;i<6;i++){
        float r=2.+float(i)*float(i)*1.68;
        vec2 uv=p.xz+dir*r/256.;
        vec2 h=djFootprint(uv).gb*255.;
        float above=max(0.,h.x-p.y);
        float exposure=above*above/(above*above+r*r);
        horizon=max(horizon,exposure*step(1.,h.x)*smoothstep(-r,0.,p.y-h.y));
      }
      return horizon;
    }
    void main(){
      vec3 p=vec3(.125+st.x*.75,40.+level*4.,.125+st.y*.75);
      vec4 axes=vec4(blocked(p,vec2(1.,0.)),blocked(p,vec2(0.,1.)),
                     blocked(p,vec2(-1.,0.)),blocked(p,vec2(0.,-1.)));
      vec4 corners=vec4(blocked(p,vec2(.707,.707)),blocked(p,vec2(-.707,.707)),
                        blocked(p,vec2(-.707,-.707)),blocked(p,vec2(.707,-.707)));
      gl_FragColor=axes*.5+.25*(corners+corners.wxyz);
    }`;

  // Trace the first silhouette seen by the probe. Keep sky and facade radiance
  // in linear space, including the high-intensity solar disc used by PMREM.
  const cubeShader=`
    varying vec3 ray;
    uniform vec3 probeCentre;
    void main(){
      vec3 dir=normalize(ray);
      float s=max(0.,dot(djSun,dir));
      vec3 light=djEnvironment(dir)+djDay*(1.-djCover)*vec3(1.,.81,.54)*14.*pow(s,1450.);
      light=mix(djSky*vec3(.19,.17,.145),light,smoothstep(-.045,.025,dir.y));
      float d=1.;
      for(int i=0;i<22;i++){
        vec3 samplePoint=probeCentre+dir*d;
        vec2 uv=djPlanUV(samplePoint);
        if(any(greaterThan(abs(uv-.5),vec2(.49))))break;
        vec2 h=djFootprint(uv).gb*255.;
        float y=samplePoint.y-djOrigin.y;
        if(h.x>0. && y<h.x && y>=h.y){
          float band=fract((y-h.y)/3.4);
          float glass=smoothstep(.19,.25,band)*(1.-smoothstep(.68,.77,band));
          float sunlit=max(0.,dot(-dir.xz,djSun.xz));
          vec3 wall=mix(vec3(.35,.32,.29),vec3(.10,.16,.22),glass);
          light=wall*djSky*(.32+.55*djDay+sunlit*djDay);
          break;
        }
        d=d*1.133+1.15;
      }
      gl_FragColor=vec4(light,1.);
    }`;

  window.KaistLightField=function(K,source){
    const {T,renderer:r,scene}=K;
    const volume=new T.WebGL3DRenderTarget(size,size,levels,{
      depthBuffer:false,format:T.RGBAFormat,type:T.UnsignedByteType,
      minFilter:T.LinearFilter,magFilter:T.LinearFilter
    });
    volume.texture.name="daejeon-directional-visibility";
    const capture=new T.WebGLCubeRenderTarget(64,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false});
    const camera=new T.CubeCamera(.1,12,capture);
    const filter=new T.PMREMGenerator(r),world=new T.Scene();
    const uniforms={...source.uniforms,level:{value:0},probeCentre:{value:new T.Vector3()}};
    const box=new T.Mesh(new T.BoxGeometry(4,4,4),new T.ShaderMaterial({
      uniforms,depthWrite:false,depthTest:false,side:T.BackSide,
      vertexShader:`varying vec3 ray;
        void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:source.planCode+source.skyCode+cubeShader
    }));
    world.add(box);
    const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms,depthWrite:false,depthTest:false,
      vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader:source.planCode+fieldShader
    }));
    plane.frustumCulled=false;
    const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
    const priorEnv=scene.environment,priorIntensity=scene.environmentIntensity;
    const stats={updates:0,cubemaps:0,probes:size*size*levels};
    let pmrem=null,revision=-1,lightKey="";
    function refresh(){
      const current=source.version();
      if(!current)return;
      const u=uniforms;
      const key=[u.djDay.value,u.djCover.value,u.djSkyLoaded.value,u.djSun.value.x,
        u.djSun.value.z,u.djSky.value.g].map(v=>Math.round(v*8)).join();
      if(revision===current && key===lightKey)return;
      const target=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel();
      try{
        if(revision!==current){
          for(let i=0;i<levels;i++){
            u.level.value=i;r.setRenderTarget(volume,i);r.render(plane,ortho);
          }
          u.djField.value=volume.texture;
          u.djFieldReady.value=1;
          stats.updates++;
        }
        const p=K.player.pos;
        u.probeCentre.value.set(p.x,p.y+2.2,p.z);
        camera.update(r,world);
        pmrem=filter.fromCubemap(capture.texture,pmrem);
        pmrem.texture.name="daejeon-local-pmrem";
        scene.environment=pmrem.texture;
        scene.environmentIntensity=.12+.29*u.djDay.value;
        stats.cubemaps++;
        revision=current;lightKey=key;
      }finally{r.setRenderTarget(target,face,mip);}
    }
    function dispose(){
      if(scene.environment===pmrem?.texture){scene.environment=priorEnv;scene.environmentIntensity=priorIntensity;}
      uniforms.djFieldReady.value=0;uniforms.djField.value=null;
      for(const mesh of [box,plane]){mesh.geometry.dispose();mesh.material.dispose();}
      volume.dispose();capture.dispose();pmrem?.dispose();filter.dispose();
    }
    return {refresh,stats,dispose,invalidate(){revision=-1;}};
  };
})();
