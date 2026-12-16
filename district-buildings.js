/* Shared street-scale materials for Eoeun-dong and Gung-dong. Distances are metres. */
window.KaistDistrictBuildings = function(K) {
  const T=K.T, chunks=new Map(), signs=[], meshes=[];
  const colors=new Map();
  function color(hex){
    if(!colors.has(hex))colors.set(hex,new T.Color(hex));
    return colors.get(hex);
  }
  const size=128, atlas=document.createElement("canvas");atlas.width=8*size;atlas.height=4*size;
  const pen=atlas.getContext("2d");
  const faces={plain:0,brick:1,stone:2,balcony:3,shop:4,side:5,door:6,tile:7,civic:8,glass:9,roof:10,end:11,display:12,ribbon:13,curtain:14,pavers:15,blockwork:16,cladding:17,sash:18,picture:19,storeglass:20,garage:21,condenser:22,curtained:23,apronSlabs:24,drain:25,timber:26,grateBar:27};
  faces.entryMat=28;
  faces.concreteBase=29;
  function rect(x,y,w,h,c){pen.fillStyle=c;pen.fillRect(x,y,w,h);}
  function windowPane(x,y,w,h,columns,glass){
    rect(x-2,y-2,w+4,h+5,"#9c9a92");rect(x,y,w,h,"#414e51");
    const gradient=pen.createLinearGradient(0,y,0,y+h);
    gradient.addColorStop(0,glass);gradient.addColorStop(1,"#657579");
    rect(x+2,y+2,w-4,h-4,gradient);
    for(let i=1;i<columns;i++)rect(x+w*i/columns-1,y,2,h,"#c2c8c2");
    rect(x-2,y+h,w+4,3,"#cad0c8");
  }
  for(const [type,id] of Object.entries(faces)){
    pen.save();pen.translate((id%8)*size,Math.floor(id/8)*size);
    pen.beginPath();pen.rect(0,0,size,size);pen.clip();
    rect(0,0,128,128,"#f6f3ed");
    if(type==="brick"||type==="side"){
      rect(0,0,128,128,"#bca79b");
      for(let y=0;y<16;y++)for(let x=-1;x<5;x++){
        const light=178+((x+7)*(y+5)*17%31);
        rect(x*32+(y%2)*16,y*8,31,7,"rgb("+light+","+(light-39)+","+(light-56)+")");
      }
    }
    if(type==="stone"||type==="tile"||type==="civic"){
      for(let y=0;y<4;y++)for(let x=-1;x<3;x++){
        const c=218+(x+y+4)*3;rect(x*64+(y%2)*32,y*32,63,31,"rgb("+c+","+(c-2)+","+(c-5)+")");
      }
    }
    if(type==="brick"||type==="stone"){windowPane(25,29,76,54,2,"#95b0b3");rect(20,85,87,4,"#b5aca4");}
    if(type==="civic"){windowPane(7,17,114,69,3,"#88a3af");rect(0,97,128,5,"#c2c5bf");}
    if(type==="balcony"){
      rect(1,7,126,101,"#d8d7c9");windowPane(6,12,116,69,4,"#90b5ad");
      rect(6,81,116,19,"#b0bfba");rect(6,83,116,2,"#e3e4da");
      for(let x=10;x<120;x+=14)rect(x,85,2,13,"#c9d2c9");
      rect(0,102,128,9,"#f5f3e6");rect(0,111,128,4,"#a5aaa2");
    }
    if(type==="shop"||type==="glass"){windowPane(3,12,122,105,3,"#93b8bd");rect(4,26,120,3,"#d4d7cd");}
    if(type==="door"){rect(0,0,128,128,"#adb0a7");windowPane(15,9,98,118,2,"#718b8d");rect(60,66,2,14,"#e2dfcd");}
    if(type==="end"){rect(0,0,128,6,"#dcddd4");rect(84,0,22,128,"#bac0ba");windowPane(88,30,16,34,1,"#84a2a1");}
    if(type==="display"){
      rect(0,0,128,128,"#8c9896");
      for(let i=0;i<3;i++){
        const x=4+i*41;
        const glass=pen.createLinearGradient(0,0,28,115);
        glass.addColorStop(0,"#a7bcbb");glass.addColorStop(.37,"#7b8987");glass.addColorStop(1,"#4f5d5a");
        rect(x,4,38,115,glass);rect(x+3,14,28,2,"#e4dfc0");
        for(let row=0;row<3;row++){
          for(let j=0;j<6;j++){
            const h=5+(i+row+j)%4;
            rect(x+j*6+1,67+row*14-h,4,h,["#d7c69e","#958d6f","#baa09a","#899f94"][(i+row+j)%4]);
          }
          rect(x,68+row*14,38,2,"#b2aca0");
        }
        rect(x+26,4,3,110,"#aebbb65c");
        rect(x+2,104,34,10,"#616866");
        if(i===0){rect(x+4,45,13,17,"#c9c3a7");rect(x+6,49,9,2,"#977c69");}
        if(i===2){rect(x+7,50,15,12,"#a6bcbd");rect(x+9,53,9,3,"#788a8c");}
      }
      rect(0,119,128,9,"#686765");
    }
    if(type==="ribbon"){
      rect(0,0,128,128,"#666667");windowPane(2,14,124,86,4,"#566c75");
      rect(0,106,128,14,"#bdbbb7");rect(0,119,128,9,"#656464");
    }
    if(type==="curtain"){
      rect(0,0,128,128,"#c9d5cd");
      for(let i=0;i<4;i++){
        const x=i*32;rect(x+2,1,29,126,i%2?"#5a9aa3":"#6aaab2");
        const y=i%2?68:43;rect(x+2,y+2,29,29,"#548692");rect(x,y,32,2,"#ced7cd");
        rect(x+4,4,3,120,"#b4d4d045");
      }
    }
    if(type==="pavers"){
      rect(0,0,128,128,"#a5a49e");
      for(let row=0;row<8;row++)for(let j=-1;j<5;j++){
        const v=207+(row*9+j*7+14)%20;
        rect(j*32+(row%2)*16,row*16,31,15,"rgb("+v+","+v+","+(v-3)+")");
      }
    }
    if(type==="blockwork" || type==="cladding"){
      const brick=type==="blockwork",width=brick?32:64,height=brick?9:34;
      rect(0,0,128,128,brick?"#bdb9b5":"#c6c4c0");
      for(let row=0;row*height<128;row++)for(let j=-1;j*width<128;j++){
        const value=231+(row*7+j*3+17)%16;
        rect(j*width+(brick && row%2?width/2:0),row*height,width-1,height-1,"rgb("+value+","+value+","+value+")");
      }
    }
    if(type==="sash" || type==="picture" || type==="storeglass"){
      rect(0,0,128,128,"#b3b3b0");
      rect(2,2,124,121,"#464c4e");
      const glass=pen.createLinearGradient(0,0,30,128);
      glass.addColorStop(0,"#d8e3e6");glass.addColorStop(.53,"#a6b8bd");glass.addColorStop(1,"#798387");
      rect(5,5,118,114,glass);
      pen.fillStyle="#f0f6f61c";pen.beginPath();pen.moveTo(36,5);pen.lineTo(55,5);
      pen.lineTo(19,119);pen.lineTo(6,119);pen.fill();
      if(type!=="picture"){rect(61,4,4,117,"#596063");rect(62,4,1,117,"#dddcd7");}
      if(type==="storeglass"){
        rect(5,6,118,111,"#525c59");
        const interior=pen.createLinearGradient(0,18,0,117);
        interior.addColorStop(0,"#7b8279");interior.addColorStop(.56,"#535f5e");interior.addColorStop(1,"#918778");
        rect(6,19,116,96,interior);rect(9,21,21,4,"#d3c8a5");rect(77,21,13,3,"#ccc2a3");
        rect(8,70,36,3,"#989082");rect(14,73,3,18,"#636563");rect(36,73,3,17,"#666763");
        rect(81,67,36,11,"#8f8471");rect(83,79,33,8,"#787769");
        rect(9,7,112,111,"#b2c8ca28");rect(5,5,118,12,"#94a5a4");
        rect(4,25,120,3,"#747d7a");rect(60,4,4,117,"#616c6a");
        rect(63,4,1,117,"#c6cbc4");rect(66,71,2,18,"#dadbd2");
      }
      rect(0,123,128,5,"#d5d3cb");
    }
    if(type==="curtained"){
      rect(0,0,128,128,"#d0d0c8");rect(3,3,122,120,"#7b8280");
      const light=pen.createLinearGradient(0,0,42,128);
      light.addColorStop(0,"#e6e8dc");light.addColorStop(.46,"#c1d0ca");light.addColorStop(1,"#8da9a7");
      rect(6,6,116,112,light);rect(8,9,38,107,"#d5d9cc");rect(10,9,3,105,"#e4e3d6");
      for(const x of [18,27,38])rect(x,10,2,105,"#bdc6bb");
      rect(62,5,4,115,"#eef0e5");rect(65,5,1,116,"#838d89");rect(1,122,126,5,"#e4dfd2");
    }
    if(type==="garage"){
      const shade=pen.createLinearGradient(0,0,0,128);
      shade.addColorStop(0,"#2b3031");shade.addColorStop(.73,"#494c4a");shade.addColorStop(1,"#8e8c82");rect(0,0,128,128,shade);
      rect(14,24,4,66,"#686a61");rect(90,20,8,69,"#595c58");rect(0,0,128,6,"#5c5d58");
      rect(35,18,18,2,"#aaa99b");rect(0,118,128,10,"#9a978c");
    }
    if(type==="condenser"){
      rect(0,0,128,128,"#a2a4a1");rect(2,3,123,119,"#dcdcd4");
      rect(6,7,29,110,"#ced0c7");rect(9,21,18,5,"#6d91a1");
      rect(37,9,81,100,"#c2c6bf");
      pen.fillStyle="#4e5655";pen.beginPath();pen.ellipse(78,59,36,43,0,0,Math.PI*2);pen.fill();
      for(let j=0;j<7;j++){
        pen.save();pen.translate(78,59);pen.rotate(j*Math.PI*2/7);
        pen.fillStyle="#818883";pen.beginPath();pen.moveTo(0,0);pen.quadraticCurveTo(27,-13,30,-3);
        pen.quadraticCurveTo(16,15,0,0);pen.fill();pen.restore();
      }
      pen.strokeStyle="#a7ada6";pen.lineWidth=1.7;
      for(let r=7;r<=37;r+=4){pen.beginPath();pen.ellipse(78,59,r,r*1.13,0,0,Math.PI*2);pen.stroke();}
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;pen.beginPath();pen.moveTo(78,59);pen.lineTo(78+36*Math.cos(a),59+41*Math.sin(a));pen.stroke();
      }
      for(const x of [7,117])for(const y of [8,114])rect(x,y,2,2,"#747b77");
      rect(7,121,116,3,"#949b95");
    }
    if(type==="apronSlabs"){
      rect(0,0,128,128,"#999a96");
      for(let row=0;row<4;row++)for(let col=-1;col<3;col++){
        // Wrap the half slabs at both texture edges with identical grain.
        const x=col*64+(row%2)*32,y=row*32,k=(col+2)%2+2*row,t=199+(k*7)%11;
        rect(x+1,y+1,62,30,"rgb("+t+","+(t-1)+","+(t-4)+")");
        rect(x+1,y+1,61,1,"#e1dfd8");rect(x+1,y+2,1,28,"#dbdad4");
        rect(x+2,y+30,61,1,"#aaa9a3");rect(x+62,y+2,1,28,"#b6b5ae");
        // Small exposed aggregate and a few worn arrises, generated once.
        // k belongs to the slab, including its wrapped half on the next row.
        for(let n=0;n<5;n++){
          const seed=hash("edge-"+n+"-"+k);
          const px=x+3+seed%53,py=y+(n%2?29:1);
          rect(px,py,2+(seed>>>7)%4,2,"#89888150");
          rect(px,py+1,2,1,"#64646055");
        }
        for(let n=0;n<125;n++){
          const seed=Math.imul(hash("paving-"+k+"-"+n),2654435761)>>>0;
          rect(x+2+seed%60,y+2+(seed>>>8)%28,1,1,seed&64?"#8e8d8654":"#fffdf54b");
        }
      }
    }
    if(type==="timber"){
      rect(0,0,128,128,"#675c51");
      for(let j=0;j<12;j++){
        const v=181+(j*37)%45;
        rect(0,j*11+1,128,9,"rgb("+v+","+(v-17)+","+(v-31)+")");
        for(let k=0;k<5;k++)rect((k*29+j*13)%126,j*11+2+k,8+(j+k)*3,1,"#78675660");
      }
    }
    if(type==="grateBar"){
      // The raised casting uses the same full-plate UV as the drain below.
      // Account for the 1.2% atlas inset so each highlight follows a rib.
      rect(0,0,128,128,"#aaa398");
      for(let i=1;i<=15;i++){
        const x=128*(.012+.976*i/16);
        rect(x-1.12,12,2.24,104,"#847d70");
        rect(x-.72,12,1.56,104,"#d4cfc4");
        rect(x-.35,13,.93,102,"#faf7ed");
        const y=16+(i*41)%84;
        rect(x-1,y,2,7,"#98512288");
      }
      for(const y of [9,64,119]){
        rect(4,y-4,120,8,"#c5c1b8");
        rect(4,y-3,120,2,"#f1ede2");
        rect(4,y+2,120,2,"#777469");
      }
      for(const x of [4,123]){
        rect(x-2,4,4,120,"#dcd8ca");
        for(const y of [14,111])rect(x-1,y,2,3,"#554a3d");
      }
    }
    if(type==="drain"){
      // Cast frame, paired slots and recessed fixings on the shared atlas.
      rect(0,0,128,128,"#393935");rect(2,5,124,118,"#b8b3a6");
      rect(3,8,122,110,"#827f76");rect(6,13,116,100,"#9b9a91");
      for(let n=0;n<14;n++)for(const y of [17,69]){
        const x=9+n*8;
        rect(x,y,5,42,"#484a46");rect(x+1,y+4,3,38,"#30332f");
        rect(x+5,y,1,42,"#c8c4b5");
      }
      // Estimated wear lives inside the existing grate footprint.
      // The frame abrades at the edges and dirt settles in the two banks.
      for(let i=0;i<14;i++){
        const x=9+i*8;
        rect(x,17,5,4,"#2a2a26");rect(x,69,5,4,"#2a2a26");
        rect(x,56,5,3,"#746451");rect(x,108,5,3,"#70614f");
        if(i%3===1)rect(x+4,23+i*2,2,9,"#b783526e");
      }
      rect(5,62,118,3,"#c3bfb1");
      rect(5,65,118,2,"#565149");
      rect(7,10,114,2,"#c9c6ba");rect(7,114,114,3,"#514a40");
      for(const x of [3,122])for(const y of [14,104])rect(x,y,3,8,"#49463e");
    }
    if(type==="concreteBase"){
      // Inferred formwork joints, aggregate and tie holes. One repeat
      // covers 2.4 by 1.2 m, including on exposed downhill foundations.
      rect(0,0,128,128,"#c5c3ba");
      for(const x of [0,64])for(const y of [0,64]){
        rect(x,y,64,64,"#98968d");
        rect(x+1,y+1,63,63,x===y?"#c5c3ba":"#bfbbb3");
        rect(x+1,y+1,63,1,"#d9d7cd");
        for(const dx of [12,51])for(const dy of [12,51]){
          rect(x+dx,y+dy,2,4,"#dedacf");
          rect(x+dx,y+dy,2,3,"#89867e");
        }
      }
      for(let i=0;i<2300;i++){
        const n=Math.imul(i+17,2654435761)>>>0;
        rect(n%128,(n>>>12)%128,1,2,n&256?"#605c5430":"#eeeada52");
      }
    }
    if(type==="entryMat"){
      // Ribbed rubber and a recessed dirt channel. One atlas cell per
      // mat keeps the dark rim continuous across double doors.
      rect(0,0,128,128,"#292a28");
      rect(3,8,122,112,"#565650");
      rect(4,11,120,106,"#343632");
      for(let y=14;y<116;y+=9){
        rect(5,y,118,6,"#52534e");
        rect(5,y,118,2,"#696961");
        for(let i=0;i<15;i++){
          const n=hash("rubber-"+y+"-"+i);
          rect(6+n%111,y+(n>>>9)%5,2,1,"#b2a38a88");
        }
      }
    }
    if(type==="roof"){
      rect(0,0,128,128,"#d3d6cb");rect(0,1,128,1,"#b8c1b6");rect(2,0,1,128,"#bdc4b9");
    }
    pen.restore();
  }
  const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=Math.min(K.tier==="low"?1:4,K.renderer.capabilities.getMaxAnisotropy());
  // Tile IDs 32–55 share one static sheet. Storefronts occupy double-width islands.
  const room={hotpot:32,grill:33,retail:34,cafe:35,garage:36,lobby:37,curtains:38,blinds:39};
  const skin={brick:40,stone:41,stucco:42,metal:43,brickWindows:52,stoneWindows:53,balcony:54,office:55};
  // Cut lines in the artwork, measured from the bottom of each elevation.
  const shopArt=new Map([
    ["다온마라탕",[44,.64,.725]],["미나리삼겹살",[45,.67,.76]],["봉구스 밥버거",[46,.63,.75]],["한솥",[47,.72,.75]],
    ["GS25",[48,.74,.755]],["솥뚜껑 감자탕",[49,.66,.77]],["구노포차",[50,.71,.75]],["앞에 있는 그 대패집",[51,.65,.75]]
  ]);
  function interior(name){
    if(/마라|중식|중국|짜장|짬뽕|딤섬/.test(name))return room.hotpot;
    if(/카페|커피|cafe|coffee|로스터스|베이커리|디저트|빽다방|한비에|hanvie|공차|에스프레소|스타벅스|투썸|twosome|뚜레쥬르|던킨|도넛|빙수|와플|이디야|tea house/i.test(name))return room.cafe;
    if(/피자|버거|써브웨이|떡볶이|분식|케밥|레스토랑|곱창|족발|통닭|초밥|키친|라멘|카츠|텐동|맥주|비어|국시|파스타|주점|펍|피쉬|타코|참치|꼬치|닭|고기|치킨|포차|식당|국수|밥|갈비|탕|스시|대패|삼겹|찌개|호프|화 통|왕비성|굴내음|Mori Mori|Korean Pub|EAT MY THAI|Margarita|よしだ/i.test(name))return room.grill;
    if(/마트|편의점|씨유|이마트|세븐일레븐|미니스톱|슈퍼|상회|올리브영|GS ?25|^CU|emart|약국|잡화|다이소/i.test(name))return room.retail;
    // Unidentified tenants and offices should not inherit convenience-store aisles.
    if(/은행|부동산|사무소|빌딩|빌라|아파트/.test(name))return room.lobby;
    return room.blinds;
  }
  const detailLoaded={value:0},detailTexture=new T.Texture();
  detailTexture.colorSpace=T.SRGBColorSpace;detailTexture.anisotropy=texture.anisotropy;
  detailTexture.minFilter=T.LinearMipmapLinearFilter;
  const sheet=new Image();sheet.decoding="async";
  K.districtSurfaceReady=new Promise(resolve=>{
    sheet.onload=()=>{
      detailTexture.image=sheet;detailTexture.needsUpdate=true;detailLoaded.value=1;resolve(true);
    };
    sheet.onerror=()=>resolve(false);
    sheet.src="content/districts/street-materials.webp";
  });
  const shopNight={value:0};
  const material=K.tier==="low"
    ? new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    : new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87,metalness:0});
  // One merged wall draw still carries the tile id for every facade quad.
  // Reuse it as a compact physical-material class rather than splitting
  // brick, stone, coated metal and service fixtures into extra meshes.
  material.userData.districtSurfaceProfile={
    brick:[.92,0],stone:[.82,0],stucco:[.87,0],coatedMetal:[.48,.34],
    aluminumFrame:[.43,.28],garage:[.69,.18],condenser:[.54,.52],timber:[.79,0],glass:[.21,0],
    apronSlabs:[.84,0],relief:{brick:.42,stone:.28,stucco:.10,metal:.055,timber:.16,apronSlabs:.24},
    glazingWeather:{edge:.11,foot:.07,storefront:.025,max:.18,roughnessGain:.70},
    facadeWeather:{ground:.12,runoff:.045,max:.20,roughnessGain:.45}
  };
  material.customProgramCacheKey=()=>"district-facade-surfaces-v5-"+K.tier;
  material.onBeforeRender=(_renderer,_scene,camera)=>{
    shopNight.value=1-Math.min(1,K.sun.intensity/.78);
    K.refreshDistrictProbe?.(camera);
  };
  material.onBeforeCompile=s=>{
    K.districtGlazing?.(s);
    s.uniforms.streetAtlas={value:texture};s.uniforms.detailSheet={value:detailTexture};s.uniforms.detailLoaded=detailLoaded;s.uniforms.shopNight=shopNight;
    const varyings="varying vec2 streetUv;varying vec4 streetRect;varying float streetMode;varying float baseRoughness;varying float baseMetalness;varying float surfaceRelief;varying float facadeWeatherable;varying float streetLight;varying float streetWall;varying float photoSeed;\n";
    s.vertexShader="attribute float lampSpill;attribute float tileId;uniform float detailLoaded;"+varyings+s.vertexShader;
    s.vertexShader=s.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
      streetUv=uv;
      // Default painted render. Keep the values at vertices so the existing
      // indexed batch and LOD geometry need no additional attribute.
      baseRoughness=.87;baseMetalness=0.;surfaceRelief=0.;facadeWeatherable=0.;
      if(tileId==1. || tileId==5. || tileId==16. || tileId==40. || tileId==52.){baseRoughness=.92;surfaceRelief=.42;}
      else if(tileId==2. || tileId==7. || tileId==8. || tileId==41. || tileId==53.){baseRoughness=.82;surfaceRelief=.28;}
      else if(tileId==15. || tileId==28.)baseRoughness=.94;
      else if(tileId==29.){baseRoughness=.9;surfaceRelief=.18;}
      else if(tileId==17. || tileId==43.){baseRoughness=.48;baseMetalness=.34;surfaceRelief=.055;}
      else if(tileId==6. || tileId==9. || tileId==18. || tileId==19. || tileId==20. || tileId==23. ||
        tileId==37. || tileId==38. || tileId==39.){baseRoughness=.43;baseMetalness=.28;}
      else if(tileId==21. || tileId==36.){baseRoughness=.69;baseMetalness=.18;}
      else if(tileId==22.){baseRoughness=.54;baseMetalness=.52;}
      else if(tileId==25. || tileId==27.){baseRoughness=.48;baseMetalness=.62;}
      else if(tileId==26.){baseRoughness=.79;surfaceRelief=.16;}
      else if(tileId==42.)surfaceRelief=.10;
      else if(tileId==10.)baseRoughness=.72;
      // Only continuous masonry walls receive grade splash and runoff.
      // Frames, isolated upper bands and service fixtures often restart
      // their UVs away from the real ground and must remain excluded.
      ${K.tier!=="low"?`if(tileId==1. || tileId==2. || tileId==5. || tileId==7. || tileId==8. ||
        tileId==11. || tileId==16. || (tileId>=40. && tileId<=42.) ||
        tileId==52. || tileId==53.)facadeWeatherable=1.;`:""}
      streetMode=0.;streetLight=lampSpill;streetWall=1.-abs(normal.y);
      vec2 grid=vec2(8.,4.);
      float tile=tileId;
      // Restrict window emission to tiles that actually contain glazing.
      // Dark granite joints, plinths, drains and AC housings stay unlit.
      bool glazed=(tile>=1. && tile<=4.) || tile==6. || tile==8. || tile==9. ||
        (tile>=11. && tile<=14.) || (tile>=18. && tile<=20.) || tile==23. ||
        (tile>=32. && tile<40. && tile!=36.) || tile>=44.;
      if(!glazed)streetWall=0.;
      // Negative modes select the procedural street atlas, not shop interiors.
      if(tileId==24.){streetMode=-1.;baseRoughness=.84;surfaceRelief=.24;}
      if(tileId==25.)streetMode=-2.;
      photoSeed=(tileId==38.||tileId==39.)?tileId:0.;
      if(tile>=32. && detailLoaded>.5){
        bool storefront=tile>=44. && tile<52.;
        float slot=storefront?12.+2.*(tile-44.):tile>=52.?28.+tile-52.:tile-32.;
        vec2 origin=vec2(mod(slot,8.),3.-floor(slot/8.));
        vec2 span=vec2(storefront?2.:1.,1.)-8./256.;
        streetRect=vec4((origin+4./256.)/grid,span/grid);
        // Vertices run clockwise on screen when looking out from the building.
        streetUv.x=1.-uv.x;streetMode=storefront?4.:1.;
        if(tile<40.){
          streetMode=tile<36.?3.:2.;
        }
      }else{
        if(tile>=32.)tile=tile<36.?20.:tile<37.?21.:tile<38.?6.:tile<40.?23.:tile<41.?16.:tile<44.?17.:tile<52.?20.:tile<53.?1.:tile<54.?2.:tile<55.?3.:8.;
        vec2 origin=vec2(mod(tile,8.),3.-floor(tile/8.));
        streetRect=vec4((origin+.012)/grid,vec2(.976)/grid);
      }`);
    s.fragmentShader="uniform sampler2D streetAtlas;uniform sampler2D detailSheet;uniform float shopNight;"+varyings+s.fragmentShader;
    s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec2 coord=streetRect.xy+fract(streetUv)*streetRect.zw;
      vec2 dx=dFdx(streetUv)*streetRect.zw,dy=dFdy(streetUv)*streetRect.zw;
      vec3 ink=streetMode>.5?textureGrad(detailSheet,coord,dx,dy).rgb:textureGrad(streetAtlas,coord,dx,dy).rgb;
      // Estimate pane coverage only within registered glazed tiles.
      // A shop display is glazed across its whole opening. For mixed
      // tiles retain the roughness of the masonry and painted dividers.
      float paneMask=streetWall*clamp(streetMode>2.5 ? 1. :
        (1.-smoothstep(.23,.52,dot(ink,vec3(.3,.59,.11))))*smoothstep(-.035,.035,ink.b-ink.r),0.,1.);
      ${K.districtGlazing?`if(photoSeed>.5 && streetMode>1.5){
        vec2 local=fract(streetUv);
        float seed=floor(streetUv.x)*.33+photoSeed*.59;
        ink=districtPane(ink,local,seed,.58*(1.-shopNight));
      }`:""}
      if(streetMode>2.5 && streetMode<3.5){
        // Shade the interior near its lintel and jambs. Keep the view
        // through central panes legible at pedestrian height.
        vec2 st=fract(streetUv);
        float shade=.28*smoothstep(.66,1.,st.y)+.14*smoothstep(.37,.5,abs(st.x-.5));
        // Fade the shadow at dusk, retaining a darker reveal around
        // illuminated interiors. Shade the floor along the glazing too.
        float foot=1.-smoothstep(.01,.19,st.y);
        ink*=1.-shade*(1.-.61*shopNight)-foot*.17;
      }
      float pavingWear=0.;
      float pavingHeight=0.;
      if(streetMode<-.5){
        // Keep stone IDs continuous across the atlas repeat. Each row is
        // 0.5 m deep and alternates by half a metre in the running bond.
        vec2 uv=streetUv*vec2(2.,4.);
        vec2 fw=max(fwidth(uv),vec2(.0001));
        float fade=1.-smoothstep(.13,.68,max(fw.x,fw.y));
        if(streetMode>-1.5){
          uv.x-=.5*mod(floor(uv.y)+1.,2.);
          vec2 slab=floor(uv);
          vec3 hash3=fract(slab.xyx*vec3(.1031,.11369,.13787));
          hash3+=dot(hash3,hash3.yzx+19.19);
          float tone=fract((hash3.x+hash3.y)*hash3.z)-.5;
          vec2 inset=.5-abs(fract(uv)-.5);
          float soil=1.-smoothstep(.006,.044,min(inset.x,inset.y*.5));
          ink*=1.+fade*(tone*vec3(.17,.15,.12)-soil*.13);
          // The apron UV starts at the surveyed facade, not the edge
          // of each repeated slab. Estimate the narrow ambient shadow
          // below the threshold and a wider splash zone along the wall.
          float setback=streetUv.y*2.;
          float contact=1.-smoothstep(.02,.185+fw.y*.25,setback);
          float splash=1.-smoothstep(.04,.46+.07*tone,setback);
          ink*=1.-fade*(contact*.26+splash*(.088+.076*soil));
          // Keep the chamfer on the stone, away from the mortar line.
          vec2 side=fract(uv);
          float lip=inset.x<inset.y*.5 ? side.x : side.y;
          float gap=min(inset.x,inset.y*.5);
          ${K.tier==="high"?`
          // The two texels of grey mortar span 31 mm on a 2 m sheet.
          // Recover the stone shoulders around a narrower estimated
          // expansion joint. Keep the texture at minified distances.
          float jointAA=max(fw.x,.5*fw.y);
          float closeStone=1.-smoothstep(.006,.037,jointAA);
          float shoulder=(1.-smoothstep(.010,.022,gap))*smoothstep(.002,.006+.22*jointAA,gap);
          ink=mix(ink,vec3(.53,.52,.50)*(1.+tone*.15-soil*.10),.76*shoulder*closeStone);
          // Estimated aggregate on 1 x 0.5 m slabs. Hash continuous
          // frontage coordinates so adjacent atlas repeats do not share
          // speckles. Fade out as cells approach pixel size.
          vec2 metres=streetUv*2.;
          float footprint=max(fw.x,.5*fw.y);
          float nearGrain=1.-smoothstep(.005,.021,footprint);
          vec3 seed=fract(floor(metres.xyx*71.)*vec3(.1031,.11369,.13787));
          seed+=dot(seed,seed.yzx+31.32);
          float grit=fract((seed.x+seed.y)*seed.z)-.5;
          float stain=sin(metres.x*11.+tone*8.)*sin(metres.y*13.+metres.x*4.);
          float dirt=soil*smoothstep(-.48,.64,stain+grit*nearGrain);
          ink*=1.+grit*nearGrain*.21+fade*(.037*stain-.16*dirt);
          // Inferred deposits follow the continuous joints, including
          // the half-stone offset. Keep colour variation out of the road.
          float sediment=smoothstep(.18,.85,stain+.26*tone)
            *(1.-smoothstep(.008,.068+.022*tone,gap))*fade;
          ink*=1.-sediment*vec3(.17,.10,.22);
          pavingWear=fade*(.065*dirt+.046*tone-.074*smoothstep(.07,.2,gap))+.075*sediment;
          // Use the continuous frontage coordinates, including on bends.
          // Estimated 2 cm corner rounding exposes more bedding material
          // where three stones meet. Reuse the existing grit for small chips.
          vec2 corner=max(vec2(.021)-inset*vec2(1.,.5),vec2(0.));
          float radius=.021-length(corner);
          float chip=1.-smoothstep(.002,.014+.25*footprint,radius+.006*grit*nearGrain);
          float cornerLoss=chip*smoothstep(.001,.012,min(corner.x,corner.y))
            *(1.-smoothstep(.01,.045,footprint));
          ink*=1.-.38*cornerLoss;
          // Foot traffic polishes the middle of the exposed sill path.
          // Quiet joints retain coarser dust. Never apply this to grates.
          float polish=smoothstep(.25,.8,setback)*(1.-smoothstep(1.1,1.85,setback))
            *smoothstep(.012,.085,gap)*fade;
          ink*=1.-.065*polish;
          // Residue washes outward from the wall along vertical joints.
          // Use the existing stone seed, independent of camera motion.
          float trail=(1.-smoothstep(.012,.09+.06*tone,inset.x))
            *smoothstep(.04,.44,tone+.14*stain)*splash*fade;
          ink*=1.-trail*vec3(.27,.22,.19);
          pavingWear+=.09*cornerLoss-.105*polish+.08*trail;
          // Estimated 4 mm rebate. Work in metres so the bevel follows
          // the light instead of flipping its brightness at the UV seam.
          float depth=1.-smoothstep(.002,.013,gap);
          pavingHeight=closeStone*(.0009*grit*nearGrain-.004*depth-.002*cornerLoss);
          `:""}
          float bevel=smoothstep(.003,.008,gap)*(1.-smoothstep(.008,.022,gap));
          ${K.tier==="high"?`ink*=1.-.08*bevel*closeStone;`:
            `ink*=1.+bevel*(lip<.5?.12:-.13)*(1.-smoothstep(.012,.056,max(fw.x,fw.y*.5)));`}
        }else{
          vec2 edge=.5-abs(fract(streetUv)-.5);
          float rim=1.-smoothstep(0.,.017,min(edge.x*.58,edge.y*.20));
          ink*=1.-.30*rim*fade;
        }
      }
      // Glazing is clearest at its centre. Dust gathers against gaskets and
      // the lower rail; pedestrian-height shop panes retain faint wiping
      // bands. All terms stay inside detected glass pixels.
      vec2 paneLocal=fract(streetUv);
      vec2 paneInset=min(paneLocal,1.-paneLocal);
      float paneEdge=1.-smoothstep(.018,.105,min(paneInset.x,paneInset.y));
      float paneFoot=1.-smoothstep(.025,.24,paneLocal.y);
      float wipe=.5+.5*sin(paneLocal.x*31.4159+paneLocal.y*5.73);
      float paneWeather=paneMask*min(.18,.11*paneEdge+.07*paneFoot+
        (streetMode>2.5?.025:0.)*smoothstep(.72,1.,wipe));
      ink=mix(ink,ink*vec3(.82,.85,.87),paneWeather);
      // Street-facing masonry in both neighbourhoods is rarely clean at
      // grade. Keep the strongest splash in the first few decimetres and
      // break the upper edge with faint rain channels. UV height on these
      // continuous wall classes starts at the surveyed ground line.
      float wallWeatherMask=facadeWeatherable*(1.-paneMask);
      float gradeHeight=max(0.,streetUv.y);
      float groundSplash=1.-smoothstep(.015,.24,gradeHeight);
      float flowWave=.5+.5*sin(streetUv.x*17.3+sin(streetUv.x*5.1)*2.3);
      float runoff=smoothstep(.70,.96,flowWave)*(1.-smoothstep(.08,1.55,gradeHeight));
      float facadeWeather=wallWeatherMask*min(.20,.12*groundSplash+.045*runoff);
      ink=mix(ink,ink*vec3(.74,.77,.72),facadeWeather);
      diffuseColor.rgb*=ink;`);
    s.fragmentShader=s.fragmentShader.replace("#include <opaque_fragment>",`
      outgoingLight+=diffuseColor.rgb*streetLight*shopNight*vec3(.74,.64,.47);
      if(streetMode>2.5 && shopNight>0.){
        // Estimate ceiling spill behind the glass without a point light
        // per shop. Keep the pavement and door frame out of this pass.
        float height=fract(streetUv.y);
        float glow=.57+.43*smoothstep(.06,.70,height);
        outgoingLight+=diffuseColor.rgb*shopNight*glow*vec3(.79,.71,.60);
      }
      // 밤에는 창(어둡고 푸른 유리 픽셀) 몇 칸에 불을 켠다. 칸마다 해시로 정해 깜박이지 않는다.
      if(shopNight>.05 && streetWall>.9 && streetMode<2.5){
        // The old coarse mip blurred mullions into the lit room. Reuse
        // the filtered glazing mask and keep the original reflected light.
        float transmission=paneMask*(1.-.38*paneEdge-.19*paneFoot);
        float value=dot(ink,vec3(.30,.59,.11));
        vec2 cell=mod(floor(streetUv)+floor(streetRect.xy*64.),97.);
        float lit=step(.62,fract(sin(dot(cell,vec2(12.9898,78.233)))*437.5453));
        float interior=.14+.34*smoothstep(.012,.24,value);
        outgoingLight+=vec3(1.,.74,.42)*interior*transmission*lit*shopNight;
      }
      #include <opaque_fragment>`);
    if(material.isMeshStandardMaterial){
      s.fragmentShader=s.fragmentShader.replace("#include <normal_pars_fragment>",`#include <normal_pars_fragment>
        vec3 districtReliefNormal(vec3 surfPos,vec3 surfNorm,vec2 gradient,float facing){
          vec3 sx=normalize(dFdx(surfPos)),sy=normalize(dFdy(surfPos));
          vec3 r1=cross(sy,surfNorm),r2=cross(surfNorm,sx);
          float determinant=dot(sx,r1)*facing;
          vec3 slope=sign(determinant)*(gradient.x*r1+gradient.y*r2);
          return normalize(abs(determinant)*surfNorm-slope);
        }`);
      s.fragmentShader=s.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor=min(1.,mix(baseRoughness,.21+.70*paneWeather,paneMask)+.45*facadeWeather+pavingWear);`);
      s.fragmentShader=s.fragmentShader.replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
        metalnessFactor=mix(baseMetalness,0.,paneMask);`);
      s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        ${K.tier==="high"?`if(streetMode<-.5 && streetMode>-1.5){
          vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
          vec3 a=cross(dv,normal),b=cross(normal,du);
          float det=dot(du,a);
          vec3 slope=sign(det)*(a*dFdx(pavingHeight)+b*dFdy(pavingHeight))/max(abs(det),1e-9);
          normal=normalize(normal-slope*inversesqrt(1.+6.25*dot(slope,slope)));
        }else`:""}
        if(surfaceRelief>.001 && paneMask<.99){
          float reliefHeight=dot(ink,vec3(.2126,.7152,.0722));
          vec2 reliefGradient=vec2(dFdx(reliefHeight),dFdy(reliefHeight))*surfaceRelief*(1.-paneMask);
          normal=districtReliefNormal(-vViewPosition,normal,reliefGradient,faceDirection);
        }`);
      K.glazeDistrictWall?.(s);
    }
  };
  function buf(){return {pos:[],uv:[],rgb:[],tile:[],index:[]};}
  function chunk(x,z){
    const key=Math.floor(x/260)+","+Math.floor(z/260);
    if(!chunks.has(key))chunks.set(key,Object.assign(buf(),{far:buf()}));return chunks.get(key);
  }
  function point(buf,p,uv,hex,tile) {
    const c=color(hex);buf.pos.push(...p);buf.uv.push(...uv);buf.rgb.push(c.r,c.g,c.b);buf.tile.push(tile);
  }
  function quad(buf,a,b,c,d,tile,tint,w=1,h=1,u=0,v=0){
    const i=buf.pos.length/3;
    for(const [vertex,uv] of [[a,[u,v]],[b,[u+w,v]],[c,[u+w,v+h]],[d,[u,v+h]]])point(buf,vertex,uv,tint,tile);
    buf.index.push(i,i+2,i+1,i,i+3,i+2);
  }
  // Bake nearby fixtures into one byte per facade vertex. No per-building light sources or frame queries.
  const lightCells=new Map(),lightCellSize=16;
  for(const [x,z,yaw,height,kind] of window.KaistDistrictLamps||[]){
    const angle=yaw*Math.PI/180,arm=kind==="avenue"?2.25:kind==="utility"?1.35:kind==="plaza"?.36:.9;
    const head={x:x+arm*Math.cos(angle),z:z-arm*Math.sin(angle),y:K.hAt(x,z)+height};
    for(let i=Math.floor((head.x-14)/lightCellSize);i<=Math.floor((head.x+14)/lightCellSize);i++)
      for(let j=Math.floor((head.z-14)/lightCellSize);j<=Math.floor((head.z+14)/lightCellSize);j++){
        const key=i+","+j;
        if(!lightCells.has(key))lightCells.set(key,[]);
        lightCells.get(key).push(head);
      }
  }
  function bakeLampSpill(g){
    const p=g.attributes.position,n=g.attributes.normal,spill=new Uint8Array(p.count);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const heads=lightCells.get(Math.floor(x/lightCellSize)+","+Math.floor(z/lightCellSize));
      if(!heads)continue;
      let light=0;
      for(const head of heads){
        const dx=head.x-x,dy=head.y-y,dz=head.z-z,d2=dx*dx+dy*dy+dz*dz;
        if(d2>=196||dy < -2)continue;
        const incidence=(dx*n.getX(i)+dy*n.getY(i)+dz*n.getZ(i))/Math.sqrt(Math.max(.01,d2));
        light+=Math.max(0,incidence)*(1-d2/196)**2;
      }
      spill[i]=Math.round(Math.min(1,light)*255);
    }
    g.setAttribute("lampSpill",new T.Uint8BufferAttribute(spill,1,true));
  }
  function geom(b){
    const g=new T.BufferGeometry();
    for(const [name,arr,n] of [["position",b.pos,3],["uv",b.uv,2],["color",b.rgb,3],["tileId",b.tile,1]])
      g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
    g.setIndex(b.index);g.computeVertexNormals();bakeLampSpill(g);g.computeBoundingSphere();return g;
  }
  function mappedColor(value,fallback){
    if(!value)return fallback;
    return /^#[0-9a-f]{6}$/i.test(value)||Object.hasOwn(T.Color.NAMES,value.toLowerCase())?value:fallback;
  }
  function hash(str){let n=0;for(const c of String(str))n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;return n;}
  const palettes={housing:["#e3ddd2","#e5d9c9","#e7dbd2","#dbd7ca"],shop:["#f2e8da","#e8e3d8","#d5d1c8"],
    civic:["#ece9df","#deddd2","#e8e4d9"],tower:["#f1eee0","#e4e5db"],utility:["#cecfc5","#c3c0b8"]};
  const wallColors=["#e5e1d8","#c7c2b7","#a7a59e","#706f70","#393c41","#d8c8ac","#c5ae94",
    "#b99279","#a27b6b","#896b61","#c9cdd1","#a9b1b5","#939ea7","#8aafad","#ccaaaa","#ae4752","#47676a","#3c536b","#9f9b85"];
  const glassColors=window.KaistDistrictBuildings.glassColors;
  // Work in the original footprint order even when the custom facade has
  // merged collinear edges. The five distances are measured along this edge.
  function apron(b,p) {
    const scan=b.elevation;
    if(!scan?.apronDepths || !p[scan.edge])return;
    const [x,z]=p[scan.edge], [x1,z1]=p[(scan.edge+1)%p.length];
    const len=Math.hypot(x1-x,z1-z);
    if(len<.5)return;
    const tx=(x1-x)/len,tz=(z1-z)/len,bucket=chunk(...b.c);
    const apronStart=bucket.pos.length;
    function at(u,d,lift) {
      const px=x+u*tx+d*tz,pz=z+u*tz-d*tx;
      const ground=K.hAt(px,pz);
      if(lift<=.005)return [px,ground+lift,pz];
      const road=K.roadAt?.(px,pz);
      // Where an existing raised footway reaches the facade, dress its
      // top instead of burying the finish (or lifting it onto a bridge).
      const path=road?.type==="footway" && !road.bridge ? road.surfaceY : ground;
      return [px,Math.max(ground+lift,path+.008),pz];
    }
    const stations=[.035,.25,.5,.75,.965];
    const inRoad=(t,d)=>K.surveyedCarriageway(x+t*len*tx+d*tz,z+t*len*tz-d*tx);
    function limit(t,end){
      if(end<=0 || !K.surveyedCarriageway)return end;
      // Bracket the first traffic edge, including short final intervals.
      // Refine only a hit, so uncut survey depths remain exact.
      for(let d=0;d<end+.25;d+=.25){
        let hit=Math.min(d,end);
        if(!inRoad(t,hit))continue;
        if(!d)return 0;
        let clear=d-.25;
        for(let i=0;i<6;i++){
          const mid=(clear+hit)/2;
          if(inRoad(t,mid))hit=mid;
          else clear=mid;
        }
        return Math.max(0,clear-.02);
      }
      return end;
    }
    const offsets=[],depths=[];
    // When a clipped chord still crosses a bend, split only the affected
    // edge down to about 2.5 cm. Never bridge a break in the survey.
    function append(t,d,level=0){
      const a=offsets.at(-1),b=depths.at(-1);
      if(level<4 && K.surveyedCarriageway && b>=.15 && d>=.15 && (t-a)*len<=.401){
        const mid=(a+t)/2,depth=(b+d)/2;
        if(inRoad(mid,depth)){
          append(mid,limit(mid,depth),level+1);
          append(t,d,level+1);
          return;
        }
      }
      offsets.push(t);
      depths.push(d);
    }
    // A corner can project between two survey stations. Only split the
    // interval where the chord would run into the mapped carriageway.
    for(let j=0;j<stations.length;j++){
      const t=stations[j],d=limit(t,scan.apronDepths[j]||0);
      if(j && d>=.15 && depths.at(-1)>=.15){
        const start=stations[j-1],depth=depths.at(-1),n=Math.ceil((t-start)*len/.4);
        // A long bay can straddle a change in DEM slope. Interpolating
        // its two heights alone left the slab suspended over the street.
        const height=(f,v)=>K.hAt(x+f*len*tx+v*tz,z+f*len*tz-v*tx);
        const bends=(a,b)=>Math.abs(height((start+t)/2,(a+b)/2)-
          (height(start,a)+height(t,b))/2)>.10;
        const refine=(t-start)*len>4 && (bends(.02,.02)||bends(depth,d));
        let cut=false,previous;
        for(let i=1;i<n;i++){
          const u=start+(t-start)*i/n,end=depth+(d-depth)*i/n;
          const inside=K.surveyedCarriageway && inRoad(u,end);
          // Keep the last clear point on either side of a corner. Without
          // these shoulders a single notch trims the entire storefront.
          if(inside && previous)append(...previous);
          if(refine || inside || cut){
            append(u,limit(u,end));
            previous=null;
          }else previous=[u,end];
          cut=inside;
        }
      }
      append(t,d);
    }
    // Neighbouring panels share positions, UVs and normals. Keep vertical
    // skirting separate so it cannot round over the walking surface.
    // Keep the surveyed boundary. A stable phase per frontage breaks up
    // repeating slabs without sliding the joints at segment boundaries.
    const seed=hash(String(b.osm??b.c)),phase=(seed%8)/8;
    const edgeTints=["#d3d0c9","#dedbd4","#d9d6ce","#e3e0da"];
    // The bevel is part of the slab, not a second surface above it.
    // One setback per survey station keeps adjacent panels welded even
    // where the measured width changes abruptly at a driveway.
    const bevel=K.tier!=="low";
    const shoulder=depths.map(d=>bevel?d-Math.min(.065,d*.06):d);
    const strips=[];
    function strip(j){
      if(strips[j]!==undefined)return strips[j];
      const index=bucket.pos.length/3,u=offsets[j]*len,d=depths[j],inner=Math.min(.62,d*.65);
      const threshold=at(u,.02,.085),outer=at(u,shoulder[j],bevel?.071:.065);
      point(bucket,threshold,[phase+u/2,.01],"#89847e",faces.apronSlabs);
      let junction=at(u,inner,.08);
      // On narrow aprons finish the transition at the start of the raised
      // walkway. Do not change the diagonal used by grates on wider slabs.
      if(d<=1.7 && K.roadAt){
        for(let v=.12;v<inner;v+=.06){
          const p=at(u,v,.08);
          if(p[1]>K.hAt(p[0],p[2])+.081){
            junction=p;
            break;
          }
        }
      }
      const setback=(junction[0]-x)*tz-(junction[2]-z)*tx;
      // Match the entire narrow-walk transition zone above. A fixed 80 mm middle
      // lift created a ridge under shop furniture on 60 cm aprons.
      // Retain raised paths and terrain breaks as independent supports.
      if(d<=1.7 && Math.abs(setback-inner)<1e-6){
        const level=threshold[1]+(outer[1]-threshold[1])*(inner-.02)/(shoulder[j]-.02);
        if(Math.abs(junction[1]-level)<.008 &&
           junction[1]<=K.hAt(junction[0],junction[2])+.080001)
          junction[1]=level;
      }
      point(bucket,junction,[phase+u/2,setback/2],"#dfdcd4",faces.apronSlabs);
      const edge=edgeTints[(seed>>>j*2)&3];
      if(bevel)point(bucket,outer,[phase+u/2,shoulder[j]/2],edge,faces.apronSlabs);
      point(bucket,bevel?at(u,d,.065):outer,[phase+u/2,d/2],bevel?"#bab6ae":edge,faces.apronSlabs);
      strips[j]=index;
      return index;
    }
    for(let j=1;j<offsets.length;j++){
      const l=offsets[j-1]*len,r=offsets[j]*len,dl=depths[j-1],dr=depths[j];
      if(Math.min(dl,dr)<.15)continue;
      const left=strip(j-1),right=strip(j);
      for(let k=0;k<(bevel?3:2);k++){
        const a=left+k,b=right+k;
        bucket.index.push(a,b,b+1,a,b+1,a+1);
        K.registerApronTriangle?.(bucket.pos,a,b,b+1);
        K.registerApronTriangle?.(bucket.pos,a,b+1,a+1);
      }
      // Close exposed sides at the ends and where a driveway interrupts the paving.
      for(const [u,d,open,start] of [[l,dl,j===1 || depths[j-2]<.15,left],[r,dr,j===offsets.length-1 || depths[j+1]<.15,right]]){
        if(!open)continue;
        if(!bevel){
          quad(bucket,at(u,.02,.005),at(u,d,.005),at(u,d,.065),at(u,.02,.085),skin.stone,"#97988f");
          continue;
        }
        // Follow every grade break in the top, with a darker foot at ground
        // contact. Separate vertices keep the end normals out of the slab.
        for(let k=0;k<4;k++){
          const i=start+k,top=bucket.pos.slice(i*3,i*3+3),v=bucket.uv[2*i+1];
          const n=bucket.pos.length/3;
          point(bucket,[top[0],K.hAt(top[0],top[2])+.005,top[2]],[v,0],"#68665f",skin.stone);
          point(bucket,top,[v,.04],"#aaa79f",skin.stone);
          if(k && start===left)bucket.index.push(n-2,n-1,n,n,n-1,n+1);
          if(k && start===right)bucket.index.push(n-2,n,n-1,n,n+1,n-1);
        }
      }
      if(bevel){
        const n=bucket.pos.length/3;
        for(const [u,d] of [[l,dl],[r,dr]]){
          point(bucket,at(u,d,.065),[phase+u/2,.03],"#afaaa1",skin.stone);
          point(bucket,at(u,d,.005),[phase+u/2,0],"#645f59",skin.stone);
        }
        bucket.index.push(n,n+2,n+1,n+1,n+2,n+3);
      }else quad(bucket,at(l,dl,.065),at(r,dr,.065),at(r,dr,.005),at(l,dl,.005),skin.stone,"#97988f");
      const mid=.375*len;
      if(mid-l>.29 && r-mid>.29 && Math.min(dl,dr)>1.7 && len*.25>1.4){
        const dist=Math.min(dl,dr)-.28;
        // Estimated grate position. Clip to the same diagonal as the
        // apron triangles so an uneven DEM cannot bury or float the frame.
        const signed=([u,d])=>d-.62-(shoulder[j]-.62)*(u-l)/(r-l);
        const y=i=>bucket.pos[i*3+1];
        // Keep the two banks of slots in the existing texture. In high
        // quality, lift the iron frame and ridges in the same mesh. Each
        // strip follows both triangles, even across a steep grade break.
        function plate(a,b,c,e,lift,tint,tile){
          const bounds=[[a,c],[b,c],[b,e],[a,e]];
          // Increasing depth and increasing u have opposite signs here.
          // Most narrow ribs fit on one triangle and need no clipping.
          const wholeLower=signed(bounds[3])<=0,wholeUpper=signed(bounds[1])>=0;
          for(const upper of [false,true]){
            if(upper?wholeLower:wholeUpper)continue;
            const polygon=wholeLower||wholeUpper?bounds:[];
            if(polygon!==bounds)bounds.forEach((p,i)=>{
              const q=bounds[(i+1)%4],a=signed(p),b=signed(q);
              if(upper?a>=0:a<=0)polygon.push(p);
              if(a*b<0)polygon.push(p.map((v,k)=>v+(q[k]-v)*a/(a-b)));
            });
            if(polygon.length<3)continue;
            const first=bucket.pos.length/3;
            for(const [u,d] of polygon){
              const t=(u-l)/(r-l),h=signed([u,d]);
              const grade=upper?(y(left+2)-y(left+1))/(shoulder[j-1]-.62):(y(right+2)-y(right+1))/(shoulder[j]-.62);
              const top=(1-t)*y(left+1)+t*y(right+2)+grade*h+lift;
              point(bucket,[x+u*tx+d*tz,top,z+u*tz-d*tx],[(u-mid)/.58+.5,(d-dist)/.2+.5],tint,tile);
            }
            for(let n=2;n<polygon.length;n++)bucket.index.push(first,first+n-1,first+n);
          }
        }
        plate(mid-.29,mid+.29,dist-.1,dist+.1,.004,"#c6c6c0",faces.drain);
        if(K.tier==="high"){
          // Estimated casting dimensions. Keep both rims and the central
          // support inside the surveyed paving and off the walking plane.
          for(const side of [-1,1]){
            const end=mid+side*.277,lip=dist+side*.088;
            plate(end-.009,end+.009,dist-.096,dist+.096,.009,"#898880",faces.grateBar);
            plate(mid-.268,mid+.268,lip-.007,lip+.007,.009,"#9d9a92",faces.grateBar);
          }
          for(let i=1;i<=15;i++){
            const u=mid+(i-8)*.58/16;
            plate(u-.005,u+.005,dist-.081,dist+.081,.008,"#868780",faces.grateBar);
          }
          plate(mid-.268,mid+.268,dist-.006,dist+.006,.011,"#aaa89f",faces.grateBar);
        }
      }
    }
    // Paving precedes the custom facade, whose final threshold height
    // becomes available only when the street lighting pass runs.
    if(K.districtLightRanges && bucket.pos.length>apronStart)
      K.districtLightRanges.push({b,pos:bucket.pos,col:bucket.rgb,start:apronStart,
        end:bucket.pos.length,apron:true});
  }
  function add(b,p,holes,base,ground,top){
    const [x,z]=b.c, bucket=chunk(x,z),seed=hash(b.osm||b.n),style=b.style;
    const firstWall=bucket.pos.length;
    const firstFar=bucket.far.pos.length;
    const hanbit=b.district===0 && /^1\d\d(?:;|$)/.test(b.n);
    const office=b.n==="유성구청", hall=b.n==="정심화국제문화회관";
    const palette=palettes[style],tint=mappedColor(b.col,palette[seed%palette.length]);
    const brick=b.mat==="brick"||(!b.mat&&style==="housing"&&seed%3!==0);
    const roof=mappedColor(b.rcol,["#8d9794","#8e9d91","#93958c"][seed%3]);
    const height=top-ground, floors=Math.max(1,b.fl),floorHeight=height/floors;
    const observedGable=b.elevation?.gable;
    const gabled=(observedGable||["gabled","hipped"].includes(b.roof))&&p.length===4&&!holes.length;
    const eave=gabled?top-(observedGable?height*observedGable[3]/100:Math.min(2,height*.22)):top;
    const lengths=p.map(([ax,az],i)=>Math.hypot(p[(i+1)%p.length][0]-ax,p[(i+1)%p.length][1]-az));
    const maxSide=Math.max(...lengths);
    const rodeo=b.streetModel==="rodeo-corner",gym=b.streetModel==="gym-red";
    const annyeong=b.streetModel==="annyeong",eatery=b.streetModel==="eoeun-corner";
    // Compute once for BOTH edges, including a door at the closing vertex.
    // A mapped entrance can split a straight wall into unequal segments.
    const civic=style==="civic",following=(b.front+1)%p.length;
    let jointWidth=null;
    if(b.door && lengths[b.front]>.05){
      const a=p[b.front],c=p[following],next=p[(following+1)%p.length];
      const tx=(c[0]-a[0])/lengths[b.front],tz=(c[1]-a[1])/lengths[b.front];
      const sx=next[0]-c[0],sz=next[1]-c[1],run=sx*tx+sz*tz;
      if(Math.hypot(b.door[0]-c[0],b.door[1]-c[1])<.03 &&
         run>.65 && Math.abs(sx*tz-sz*tx)<run*.05)
        jointWidth=Math.min(civic?2.3:1.25,2*(Math.min(lengths[b.front],run)-.17));
    }
    function edge(a,c,i,inner){
      const dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz);
      if(len<.05)return;
      const tx=dx/len,tz=dz/len,nx=tz,nz=-tx;
      const at=(s,y,out=0)=>[a[0]+tx*s+nx*out,y,a[1]+tz*s+nz*out];
      const face=(lo,hi,y0,y1,out,id,colour,w=1,h=1,u=0,v=0)=>quad(bucket,at(lo,y0,out),at(hi,y0,out),at(hi,y1,out),at(lo,y1,out),id,colour,w,h,u,v);
      const front=!inner&&i===b.front;
      const survey=!inner && i===b.elevation?.edge ? b.elevation : null;
      const scan=survey?.fasciaScan;
      const stores=survey?.stores||scan?.[1];
      const end=style==="tower" && len<maxSide*.58;
      const bays=Math.max(1,Math.round(len/(style==="tower"?3.35:style==="civic"?4.3:3.0)));
      const id=style==="tower"?(end?faces.end:faces.balcony):style==="utility"?faces.plain:
        style==="civic"?(hall&&front?faces.glass:faces.civic):len<2?faces.plain:brick?faces.brick:faces.stone;
      quad(bucket.far,at(0,base),at(len,base),at(len,eave),at(0,eave),id,survey?(survey.wallTint??wallColors[survey.wall]):tint,bays,floors);
      // A hillside plinth may expose more than a storey below the uphill
      // datum. Keep its coursing continuous across split entrance edges.
      const plinth=style==="civic" && b.door && ground-base>1.6;
      if(plinth)face(0,len,base,ground,0,skin.stone,"#c8c3b9",len/3.2,(ground-base)/3.2,
        ((a[0]-b.door[0])*tx+(a[1]-b.door[1])*tz)/3.2);
      else if(!inner && ground>base && (style==="housing" || civic)){
        // Project onto the wall tangent so a door splitting a straight
        // facade does not restart the concrete pattern at the jamb.
        const origin=b.door||b.c;
        const phase=((a[0]-origin[0])*tx+(a[1]-origin[1])*tz)/2.4;
        face(0,len,base,ground,0,faces.concreteBase,"#cecac2",len/2.4,(ground-base)/1.2,phase);
      }else face(0,len,base,ground,0,faces.plain,"#aaa59c");
      function panel(s,y,w,h,text,bg,fg,depth=.16){
        signs.push({where:at(s,y,depth),tx,tz,w,h,text,bg,fg});
      }
      function awning(lo,hi,y,depth,col){
        quad(bucket,at(lo,y,.03),at(hi,y,.03),at(hi,y-.34,depth),at(lo,y-.34,depth),faces.plain,col);
        face(lo,hi,y-.54,y-.34,depth,faces.plain,col);
        if(K.tier!=="low" && hi-lo>.75){
          // Give the estimated fabric shade a readable underside instead of
          // a single infinitely thin sheet. Folded ends close both sides;
          // two slim wall brackets carry the outer rail without a new draw.
          quad(bucket,at(lo,y-.018,.045),at(lo,y-.36,depth-.015),
            at(hi,y-.36,depth-.015),at(hi,y-.018,.045),faces.plain,col);
          for(const x of [lo,hi])quad(bucket,at(x,y,.03),at(x,y-.34,depth),
            at(x,y-.54,depth),at(x,y-.14,.03),faces.plain,col);
          for(const x of [lo+(hi-lo)*.18,lo+(hi-lo)*.82])
            quad(bucket,at(x,y-.10,.08),at(x,y-.15,.08),
              at(x,y-.48,depth-.07),at(x,y-.43,depth-.07),faces.plain,"#696b67");
        }
      }
      function returns(lo,hi,y0,y1,back,front,colour){
        for(const x of [lo,hi])
          quad(bucket,at(x,y0,front),at(x,y0,back),at(x,y1,back),at(x,y1,front),faces.plain,colour);
        for(const y of [y0,y1])
          quad(bucket,at(lo,y,front),at(hi,y,front),at(hi,y,back),at(lo,y,back),faces.plain,colour);
      }
      function trim(lo,hi,y0,y1,back,front,colour){
        face(lo,hi,y0,y1,front,faces.plain,colour);
        returns(lo,hi,y0,y1,back,front,colour);
      }
      // The display plane sits behind the sill. The doorposts, fascia and awning have independent depths.
      function shopfront(lo,hi,y0,cap,name,frame,col,art=shopArt.get(name),signHeight){
        const width=hi-lo,height=cap-y0;
        if(width<.24 || height<.45)return;
        const depth=-Math.min(.53,width*.12),signH=signHeight==null?Math.min(height*.27,.93):Math.min(signHeight,height-.3),head=cap-signH;
        const front=.065,threshold=y0+Math.min(.1,height*.08);
        const trimColor=frame||"#858880";
        returns(lo,hi,threshold,head,depth,front,trimColor);
        if(art){
          const [tile,glassCut,signCut]=art;
          const hasCanopy=signCut-glassCut>.045,lip=hasCanopy?.63:.14;
          const riceShop=b.osm==="04ebc37c-99b8-4416-949f-3dbc96a1bf41" &&
            name==="봉구스 밥버거" && signHeight;
          if(riceShop && K.tier==="high" && width>3 && head-threshold>1.9){
            // Split the existing illustrated sheet at the two menu jambs.
            // UVs run right to left on this wall. Keep the art continuous
            // and use the same tenant limits, with an inferred inset door.
            const x=f=>lo+width*f,glass=-.175,board=.032;
            const section=(a,b,d)=>face(x(a),x(b),threshold,head,d,tile,"#fffdf8",b-a,glassCut,a);
            section(0,.203,board);
            section(.203,.77,glass);
            section(.77,1,board);
            for(const f of [.203,.77]){
              const u=x(f);
              trim(u-.031,u+.031,threshold,head,glass,.058,"#493f32");
            }
            // Match the narrow sliding leaf and the lower rail on tile 46.
            for(const f of [.46,.677]){
              const u=x(f);
              trim(u-.021,u+.021,threshold,head,glass,glass+.055,"#343638");
            }
            const rail=threshold+(head-threshold)*.213;
            for(const [a,b] of [[.209,.455],[.465,.672],[.682,.764]])
              trim(x(a),x(b),rail-.024,rail+.024,glass,glass+.042,"#564832");
            const pull=x(.46)+.036;
            for(const y of [threshold+.82,threshold+1.24])
              trim(pull-.035,pull+.018,y,y+.032,glass+.045,glass+.135,"#554e44");
            trim(pull-.017,pull+.017,threshold+.79,threshold+1.302,glass+.125,glass+.157,"#c7c1af");
            quad(bucket,at(x(.203),threshold+.002,glass),at(x(.77),threshold+.002,glass),
              at(x(.77),threshold+.045,.07),at(x(.203),threshold+.045,.07),skin.stone,"#a8a69c");
          }else face(lo,hi,threshold,head,depth,tile,"#fffdf8",1,glassCut);
          const bottom=head-Math.min(.20,height*.055);
          // No. 14 already has a measured canopy between its yellow piers.
          if(hasCanopy && !riceShop){
            quad(bucket,at(lo,head,.12),at(hi,head,.12),at(hi,bottom,lip),at(lo,bottom,lip),tile,"#f6f1e9",1,signCut-glassCut,0,glassCut);
            face(lo,hi,bottom-.085,bottom,lip,faces.plain,frame||col||"#888982");
            for(const x of [lo,hi])quad(bucket,at(x,head,.12),at(x,bottom,lip),at(x,bottom-.085,lip),at(x,bottom-.12,.12),faces.plain,trimColor);
          }
          returns(lo,hi,head,cap,.02,.17,"#85847c");
          if(signHeight){
            // Preserve the artwork proportions on the taller measured fascia.
            face(lo,hi,head,cap,.17,faces.plain,col);
            const inset=Math.max(0,(signH-.96)/2);
            face(lo,hi,head+inset,cap-inset,.181,tile,"#fffdf7",1,1-signCut,0,signCut);
          }else face(lo,hi,head,cap,.17,tile,"#fffdf7",1,1-signCut,0,signCut);
        }else{
          const tile=!name && width<3?room.lobby:interior(name==="TOAST"?"카페":name);
          face(lo,hi,threshold,head,depth,tile,"#d5ddda",Math.max(1,Math.round(width/6.5)));
          const count=Math.max(1,Math.round(width/1.75));
          const transom=head-Math.min(.45,height*.14);
          const fitted=K.tier==="high" && width>2 && transom-threshold>=1.85;
          for(let k=1;k<count;k++){
            const pos=lo+width*k/count;
            face(pos-.028,pos+.028,threshold,head,front,faces.plain,trimColor);
            if(fitted)for(const x of [pos-.028,pos+.028])
              quad(bucket,at(x,threshold,front),at(x,threshold,front-.066),
                at(x,head,front-.066),at(x,head,front),faces.plain,"#575d5d");
          }
          if(fitted)trim(lo,hi,transom-.025,transom+.025,front-.045,front+.008,trimColor);
          else face(lo,hi,transom-.025,transom+.025,front,faces.plain,trimColor);
          if(width>2){
            const door=lo+width/count*.78;
            if(fitted){
              // Inferred first-bay door, aligned to the old pull and set
              // behind the transom. Keep the interior artwork continuous.
              const right=door+.041,left=Math.max(lo+.075,right-1.05);
              const base=threshold+.012,top=Math.min(threshold+2.22,transom-.025);
              const rear=front-.096,leaf=front-.014;
              // Continue both jambs up to the transom on taller shops.
              for(const x of [left,right-.068])
                trim(x,x+.068,base,transom-.025,rear,leaf,trimColor);
              trim(left+.068,right-.068,base,base+.152,rear,leaf,"#616969");
              trim(left+.068,right-.068,top-.064,top,rear,leaf,trimColor);
              // Stainless pull with two stand-offs fixed to the lock stile.
              for(const y of [threshold+.79,threshold+1.07])
                trim(door-.014,door+.014,y-.014,y+.014,leaf,leaf+.087,"#5a5d5b");
              trim(door-.018,door+.018,threshold+.745,threshold+1.115,leaf+.086,leaf+.12,"#d4d0c3");
            }else face(door-.023,door+.023,threshold+.76,threshold+1.10,front+.05,faces.plain,"#d4d0c3");
          }
          face(lo,hi,head,cap,.14,faces.plain,col||"#696c67");
          quad(bucket,at(lo,head,.02),at(hi,head,.02),at(hi,head,.14),at(lo,head,.14),faces.plain,"#98978e");
        }
        face(lo,hi,y0,threshold,.09,skin.stone,"#b9b7af",Math.max(1,width/2));
      }
      function framedWindow(lo,hi,sill,head,kind,panes,tint,deep=false,observedRow=false){
        const width=hi-lo,height=head-sill;
        if(width<.12 || height<.12)return;
        const rim=Math.min(.065,width*.06,height*.07);
        face(lo-rim,hi+rim,sill-rim,head+rim,.065,faces.plain,"#a29f94");
        face(lo,hi,sill,head,.08,kind,tint,Math.max(1,Math.round(panes/2)));
        if(width>1.25){
          const count=Math.max(2,Math.min(7,panes));
          for(let k=1;k<count;k++){
            const pos=lo+width*k/count;
            face(pos-.021,pos+.021,sill,head,.115,faces.plain,"#c0c0b7");
          }
        }
        quad(bucket,at(lo-.06,sill,.08),at(hi+.06,sill,.08),at(hi+.06,sill-.035,.19),at(lo-.06,sill-.035,.19),skin.stone,"#d5d1c3");
        if(observedRow && K.tier!=="low"){
          // Row span and sill/head heights are surveyed. Close the shallow
          // recess and sill ends so near windows read as openings, not decals.
          for(const x of [lo-rim,hi+rim])quad(bucket,at(x,sill-rim,.045),
            at(x,head+rim,.045),at(x,head+rim,.135),at(x,sill-rim,.135),
            faces.plain,"#918f87");
          quad(bucket,at(lo-rim,head+rim,.045),at(hi+rim,head+rim,.045),
            at(hi+rim,head+rim,.135),at(lo-rim,head+rim,.135),faces.plain,"#918f87");
          for(const x of [lo-.06,hi+.06])quad(bucket,at(x,sill,.08),
            at(x,sill-.035,.19),at(x,sill-.075,.19),at(x,sill-.04,.08),
            skin.stone,"#bbb8ae");
        }
        if(deep && K.tier!=="low"){
          // The opening and pane count are surveyed. Reveal depth and sill
          // end thickness are conservative estimates for close-range views.
          for(const x of [lo-rim,hi+rim])quad(bucket,at(x,sill-rim,.045),
            at(x,head+rim,.045),at(x,head+rim,.135),at(x,sill-rim,.135),
            faces.plain,"#918f87");
          quad(bucket,at(lo-rim,head+rim,.045),at(hi+rim,head+rim,.045),
            at(hi+rim,head+rim,.135),at(lo-rim,head+rim,.135),faces.plain,"#918f87");
          for(const x of [lo-.06,hi+.06])quad(bucket,at(x,sill,.08),
            at(x,sill-.035,.19),at(x,sill-.075,.19),at(x,sill-.04,.08),
            skin.stone,"#bbb8ae");
        }
      }
      if(annyeong && front){
        // The plaza-facing wall has a projecting glazed middle bay above the recessed entrance.
        face(0,len,ground,top,0,faces.tile,"#d5cba9",7,2);
        face(0,len,ground,ground+3.0,.05,skin.stone,"#a7a498",7,1.3);
        face(len*.25,len*.69,ground+.07,ground+2.9,.09,room.lobby,"#e6e3d7",2);
        face(len*.32,len*.67,ground+2.85,top+.47,.16,faces.plain,"#e9e2c4");
        face(len*.35,len*.64,ground+3.23,top+.19,.2,faces.curtain,"#e0ece4");
        for(const frac of [.12,.80,.90])face(len*frac-1,len*frac+.55,ground+4.6,ground+6.1,.06,faces.door,"#a5b1aa");
        panel(len*.88,top-.72,3.6,.65,"안녕센터","#e2d8b8","#554d40");
        return;
      }
      const cornerFace=rodeo && i<=2 || gym && i>=1 && i<=3 || eatery && (front || i===1);
      if(cornerFace && !inner){
        const storey=height/floors,wide=len>4;
        const namedSide=rodeo?i===0:gym?i===3:front;
        const groundName=rodeo?"GS25":gym?"솥뚜껑 감자탕":"앞에 있는 그 대패집";
        if(namedSide || len>4)shopfront(0,len,ground,ground+storey,groundName,null,rodeo?"#33343a":gym?"#ae5c57":"#e1d8c5",namedSide?shopArt.get(groundName):null);
        else face(0,len,ground,ground+storey,0,room.retail,"#d6d8ca");
        face(0,len,ground+storey,top,0,eatery?skin.stoneWindows:skin.office,eatery?"#e3d6b5":gym?"#707179":"#e0ded3",bays,floors-1);
        if(!namedSide)face(0,len,ground+storey-.96,ground+storey+.04,.09,faces.plain,rodeo?"#31343a":gym?"#7f7a77":"#ece7dc");
        if(rodeo){
          face(0,len,ground+storey,ground+storey*1.42,.07,faces.tile,"#c4b9ad",Math.max(1,len/3));
          face(0,len,ground+storey*1.42,ground+storey*1.82,.07,faces.plain,"#dbd0ab");
          if(i===1){
            face(len*.08,len*.92,ground+.05,ground+storey-.98,.10,faces.door,"#d4dcd6");
          }else if(wide && !namedSide){
            const door=i===0?len*.81:len*.12;
            face(door-1.04,door+1.04,ground+.04,ground+storey-1.02,.10,faces.door,"#e3e4d9");
            if(i===0)awning(door-1.9,door+1.8,ground+2.53,.68,"#7a8981");
            for(let n=1;n<4;n++){
              const post=n*len/4;
              face(post-.085,post+.085,ground,ground+storey-.98,.1,faces.plain,"#afa9a1");
            }
          }
          face(0,len,ground+storey*2.12,ground+storey*2.88,.08,faces.plain,"#a24053");
          if(wide){
            if(!namedSide)panel(len*(i===0?.75:.26),ground+storey-.45,Math.min(4.1,len*.6),.8,"GS25","#282c35","#addef4");
            panel(len*.55,ground+storey*1.58,Math.min(8,len*.8),1.06,"아이센스리그 PC방","#d8bd69","#344b70");
            panel(len*.51,ground+storey*2.52,Math.min(9,len*.88),1.55,"보드게임카페  Red Button","#a24053","#fff2e3");
          }
        }else if(gym){
          for(let f=2;f<=floors;f++)face(0,len,ground+f*storey-.32,ground+f*storey-.18,.09,faces.plain,"#b13843");
          if(!namedSide)awning(0,len*.75,ground+2.72,.93,"#be3945");
          if(wide){
            if(!namedSide)panel(len*.40,ground+storey-.43,Math.min(9,len*.75),.82,"솥뚜껑 감자탕","#908c87","#332d2d");
            panel(len*.52,ground+2.7*storey,len*.77,1.17,"GYM RED","#28282c","#f7f7ef");
          }
        }else{
          if(!namedSide)awning(0,len,ground+2.7,.80,"#a94046");
          if(!front)panel(len*.58,ground+storey-.43,Math.min(4.2,len*.83),.84,"수 노래방","#322d38","#f4cc70");
        }
        return;
      }
      const shop=style==="shop"&&front&&len>2;
      const first=shop?Math.min(eave,ground+floorHeight):ground;
      if(survey){
        const wall=survey.wallTint??wallColors[survey.wall],span=eave-ground;
        const surface=survey.brick?skin.brick:survey.finish==="stucco"?skin.stucco:survey.finish==="ribbed"?skin.metal:skin.stone;
        const garageTop=ground+floorHeight*.77;
        const fasciaPercent=survey.fascia||scan?.[0];
        const fasciaY=fasciaPercent?ground+span*fasciaPercent/100:ground+Math.min(span*.82,floorHeight*.97);
        const openings=[...(stores||[]).map(([lo,hi])=>[lo,hi,fasciaY]),
          ...(survey.parking||[]).map(([lo,hi])=>[lo,hi,garageTop])];
        const levels=[...new Set([ground,...openings.map(o=>o[2]),eave])].sort((a,b)=>a-b);
        // Leave real holes behind inset shops and parking bays. Extend the same masonry over the lintels.
        for(let j=1;j<levels.length;j++){
          const bottom=levels[j-1],topY=levels[j];
          const cuts=openings.filter(o=>o[2]>bottom).sort((a,b)=>a[0]-b[0]);
          let previous=0;
          for(const [lo,hi] of [...cuts,[100,100]]){
            if(lo>previous){
              const left=len*(1-lo/100),right=len*(1-previous/100);
              const scale=surface===skin.brick?1.7:2.5;
              face(left,right,bottom,topY,0,surface,wall,(right-left)/scale,(topY-bottom)/scale,left/scale,(bottom-ground)/scale);
            }
            previous=Math.max(previous,hi);
          }
        }
        // The stored window spans follow the footprint edge. Hand-drawn features run left to right from the street.
        const along=(lo,hi,y0,y1,out,tile,col,w=1)=>face(len*(1-hi/100),len*(1-lo/100),y0,y1,out,tile,col,w);
        const level=y=>ground+span*y/100;
        const glaze=glassColors[survey.glazing??0];
        const paneTint=["#e2e4df","#c5dbe0","#d4e2d3","#e4d2c8","#dadbe4"][survey.glazing??0];
        survey.rows.forEach((pairs,f)=>{
          const [lo,hi]=survey.sills[f],fy=ground+span*f/floors,fh=span/floors;
          if((survey.openings && f>0) || (survey.parking && f===0))return;
          for(let n=0;n<pairs.length;n+=2){
            const x0=len*pairs[n]/100,x1=len*pairs[n+1]/100;
            if(f===0 && stores?.some(([start,end])=>x1>len*(1-end/100) && x0<len*(1-start/100)))continue;
            const floorBottom=fy+fh*lo/100,floorTop=fy+fh*hi/100;
            const shopWindow=f===0 && shop;
            const tile=shopWindow?interior(b.shops?.[0]||""):style==="housing"||survey.glazing===3?room.curtains:room.blinds;
            const count=Math.max(1,Math.round((x1-x0)/1.4));
            if(shopWindow || f===1)framedWindow(x0,x1,floorBottom,floorTop,tile,count,paneTint,false,true);
            else{
              face(x0,x1,floorBottom,floorTop,.07,tile,paneTint,Math.max(1,Math.round(count/2)));
              if(K.tier!=="low" && f>=2 && x1-x0>.35){
                // Window spans and sill heights are surveyed. The shallow
                // reveal and projection are estimated, but keep upper panes
                // from reading as decals and shed stable shadows down the wall.
                const l=x0-.045,r=x1+.045,front=.18,lip=floorBottom-.052;
                for(const x of [l,r])quad(bucket,at(x,floorBottom-.018,.045),
                  at(x,floorTop+.04,.045),at(x,floorTop+.04,.135),
                  at(x,floorBottom-.018,.135),faces.plain,"#918f87");
                quad(bucket,at(l,floorTop+.04,.045),at(r,floorTop+.04,.045),
                  at(r,floorTop+.04,.135),at(l,floorTop+.04,.135),
                  faces.plain,"#918f87");
                quad(bucket,at(l,floorBottom-.018,.055),at(r,floorBottom-.018,.055),
                  at(r,lip,front),at(l,lip,front),faces.plain,"#c8c5ba");
                face(l,r,lip-.02,lip,front,faces.plain,"#aaa79f");
              }
            }
          }
        });
        for(const [lo,hi,y0,y1,panes] of survey.openings||[]){
          const width=len*(hi-lo)/100,middle=len*(1-(lo+hi)/200),sill=level(y0),cap=level(y1);
          framedWindow(middle-width/2,middle+width/2,sill,cap,
            style==="shop" && !survey.ac?room.blinds:room.curtains,panes,paneTint,true);
        }
        for(const [lo,hi,col,topPct=100] of survey.piers||[]){
          const left=len*(1-hi/100),right=len*(1-lo/100),cap=level(topPct);
          along(lo,hi,ground,cap,.085,faces.cladding,col);
          if(K.tier!=="low"){
            // The pier span and colour are surveyed; the shallow return
            // depth is estimated so the observed strip reads as masonry.
            returns(left,right,ground,cap,.015,.085,col);
          }
        }
        if(survey.trimScan){
          const [y,col]=survey.trimScan,height=level(y);
          face(0,len,height-.09,height+.09,.08,faces.plain,col);
          quad(bucket,at(0,height+.09),at(len,height+.09),at(len,height+.09,.10),at(0,height+.09,.10),faces.plain,col);
          if(K.tier!=="low"){
            // The moulding height and colour are surveyed. Close the
            // estimated underside and both ends back to the wall.
            quad(bucket,at(0,height-.09,.02),at(len,height-.09,.02),
              at(len,height-.09,.10),at(0,height-.09,.10),faces.plain,col);
            for(const x of [0,len])quad(bucket,at(x,height-.09,.02),
              at(x,height+.09,.02),at(x,height+.09,.10),at(x,height-.09,.10),
              faces.plain,col);
          }
        }
        for(const [lo,hi,col] of survey.bands||[]){
          const timber=survey.gable && hi-lo>15;
          const bottom=level(lo),cap=level(hi);
          face(0,len,bottom,cap,.10,timber?faces.timber:faces.plain,col,timber?Math.max(1,len/3):1);
          if(K.tier!=="low"){
            // Keep the surveyed band face fixed and close its four exposed
            // edges back to the wall without another material or draw call.
            returns(0,len,bottom,cap,.02,.10,col);
          }
        }
        for(const [lo,hi,y0,y1] of survey.glass||[]){
          const left=len*(1-hi/100),right=len*(1-lo/100),bottom=level(y0),cap=level(y1);
          const bays=Math.max(1,Math.round((right-left)/1.65));
          along(lo,hi,bottom,cap,.12,room.blinds,"#b0d2d3",Math.max(1,Math.round(bays/2)));
          for(let j=1;j<bays;j++){
            const x=left+(right-left)*j/bays;face(x-.032,x+.032,bottom,cap,.16,faces.plain,"#9aa7a7");
          }
          for(let h=bottom+floorHeight;h<cap-.3;h+=floorHeight)face(left,right,h-.045,h+.045,.16,faces.plain,"#8e9a9a");
          if(K.tier!=="low"){
            // The glass-wall extent is surveyed. Perimeter rail thickness
            // and the shallow lower drip edge are conservative estimates.
            const frame=Math.min(.065,(right-left)*.07,(cap-bottom)*.045),front=.175;
            face(left,left+frame,bottom,cap,front,faces.plain,"#7d8988");
            face(right-frame,right,bottom,cap,front,faces.plain,"#7d8988");
            face(left+frame,right-frame,bottom,bottom+frame,front,faces.plain,"#7d8988");
            face(left+frame,right-frame,cap-frame,cap,front,faces.plain,"#7d8988");
            quad(bucket,at(left,bottom-.018,.10),at(right,bottom-.018,.10),
              at(right,bottom-.018,.265),at(left,bottom-.018,.265),faces.plain,"#858c89");
          }
        }
        for(const [lo,hi,col,label] of stores||[]){
          const width=len*(hi-lo)/100,left=len*(1-hi/100),right=len*(1-lo/100);
          const shopName=label || (width<2.5?"":b.shops?.[0]) || "";
          const fasciaArt=shopArt.get(label)||null;
          shopfront(left,right,ground,fasciaY,shopName,survey.storeFrame,col,fasciaArt,survey.signHeight);
          if(K.tier!=="low" && width>=.24){
            // The photographed tenant split fixes this horizontal extent.
            // A shallow aluminium shoe and its closed ends are estimated so
            // the glazing meets the pavement as a framed opening, not a decal.
            const threshold=ground+Math.min(.1,(fasciaY-ground)*.08);
            const bottom=threshold-.025,cap=threshold+.045,back=.07,front=.155;
            face(left,right,bottom,cap,front,faces.plain,"#747b79");
            quad(bucket,at(left,cap,back),at(right,cap,back),
              at(right,cap,front),at(left,cap,front),faces.plain,"#a6aaa5");
            for(const x of [left,right])quad(bucket,at(x,bottom,back),
              at(x,cap,back),at(x,cap,front),at(x,bottom,front),
              faces.plain,"#626866");
          }
          if(K.tier!=="low" && scan && !fasciaArt && width>=.24 && fasciaY-ground>=.45){
            // The scan fixes each storefront's horizontal extent, height and
            // colour. Close the estimated shallow sign box at its top and
            // both ends so oblique street views do not expose a paper-thin
            // plane. The existing lower return remains unchanged.
            const height=fasciaY-ground;
            const signH=survey.signHeight==null?Math.min(height*.27,.93):Math.min(survey.signHeight,height-.3);
            const head=fasciaY-signH,back=.02,front=.14,colour=col||"#696c67";
            for(const x of [left,right])
              quad(bucket,at(x,head,back),at(x,head,front),at(x,fasciaY,front),at(x,fasciaY,back),faces.plain,colour);
            quad(bucket,at(left,fasciaY,back),at(right,fasciaY,back),
              at(right,fasciaY,front),at(left,fasciaY,front),faces.plain,colour);
          }
          if(label==="다온마라탕"){
            // The orange standing advertisement is beside the glazed entrance in the survey.
            const x=left+.28,depth=.79,radius=.21;
            for(let j=0;j<10;j++){
              const polar=(k,h,r)=>at(x+r*Math.cos(k*Math.PI/5),ground+h,depth+r*Math.sin(k*Math.PI/5));
              quad(bucket,polar(j,0,.26),polar(j+1,0,.26),polar(j+1,.12,.26),polar(j,.12,.26),faces.plain,"#68655e");
              quad(bucket,polar(j,.12,radius),polar(j+1,.12,radius),polar(j+1,1.41,radius),polar(j,1.41,radius),faces.plain,j%3?"#e69752":"#d67f49");
              quad(bucket,polar(j,1.41,radius),polar(j+1,1.41,radius),polar(j+1,1.62,.11),polar(j,1.62,.11),faces.plain,"#da7045");
            }
            panel(x,ground+1.12,.37,.18,"다온", "#d98447","#fff1d5",depth+.21);
          }
          // At no. 14 the measured sign height and tenant split stay
          // fixed. Infer the fabric returns and support bars under the shade.
          if(b.osm==="04ebc37c-99b8-4416-949f-3dbc96a1bf41" && (label==="TOAST" || label==="봉구스 밥버거")){
            const toast=label==="TOAST", inset=toast?0:.33, depth=toast ? .59 : .79;
            const y=fasciaY-survey.signHeight+(toast ? .17 : .12), lo=left+inset,hi=right-inset;
            if(toast){
              awning(lo,hi,y,depth,"#a52f3b");
              trim(lo,hi,fasciaY-.06,fasciaY+.11,.02,.25,"#e6dfda");
              face(lo,hi,y-.54,y-.515,depth+.006,faces.plain,"#69272c");
            }
            for(const x of [lo,hi]){
              if(K.tier==="low" || hi-lo<=.75)
                quad(bucket,at(x,y,.03),at(x,y-.34,depth),at(x,y-.54,depth),at(x,y-.23,.03),
                  faces.plain,toast?"#872835":"#413e3c");
              const u=x+(x===lo ? .095 : -.095);
              trim(u-.04,u+.04,y-.77,y-.51,.03,.12,"#645f57");
              quad(bucket,at(u,y-.75,.11),at(u,y-.69,.11),at(u,y-.38,depth-.04),
                at(u,y-.44,depth-.04),faces.plain,"#86817a");
            }
          }
          if(label==="봉구스 밥버거"){
            if(survey.signHeight){
              const lintel=fasciaY-survey.signHeight;
              awning(left+.33,right-.33,lintel+.12,.79,"#514c4b");
              trim(left+.32,right-.32,lintel-.27,lintel-.24,.76,.81,"#938d80");
              for(const u of [left+.44,right-.44]){
                trim(u-.19,u+.19,ground+.04,lintel,.04,.19,"#d3a431");
                // Folded edge strips and a dark toe guard on the two
                // yellow casings. The existing menu text stays in front.
                for(const side of [-1,1]){
                  const x=u+side*.179;
                  face(x-.01,x+.01,ground+.175,lintel-.41,.196,faces.plain,side<0?"#8a6225":"#f1ca62");
                }
                face(u-.19,u+.19,ground+.04,ground+.175,.196,faces.plain,"#715538");
                face(u-.19,u+.19,ground+.165,ground+.187,.199,faces.plain,"#c3ab79");
                // Print on the existing casing. Separate square sign
                // boxes squeezed the three letters and clipped the number.
                for(const [text,y,w,h] of [["봉구스",1.78,.32,.15],["밥",1.53,.22,.24]]){
                  panel(u,ground+y,w,h,text,"#d3a431","#362d2c",.2);
                  signs.at(-1).inkOnly=true;
                }
              }
              for(const t of [.18,.5,.82]){
                const u=left+width*t;
                trim(u-.022,u+.022,fasciaY+.03,fasciaY+.08,0,.54,"#716f69");
                trim(u-.11,u+.11,fasciaY+.015,fasciaY+.1,.49,.59,"#d6d3c8");
              }
              // The drain bends below the second-floor windows.
              along(0,43,level(43),level(43)+.055,.13,faces.plain,"#9d9997");
              along(42.3,43,level(43),level(54),.13,faces.plain,"#9d9997");
              // Drain stack and service conduit between the upper windows.
              trim(len*.565,len*.59,level(51),level(52),.02,.15,"#847f7c");
              along(43,44,level(51),eave,.09,faces.plain,"#bfb6b5");
              along(97,98,fasciaY,eave,.09,faces.plain,"#b2a6a4");
              // Infer clamps and slim side returns on the two visible runs.
              // Stop above the sign so the tenant lettering stays legible.
              for(const [percent,start] of [[43.5,level(54)],[97.5,fasciaY]]){
                const u=len*(1-percent/100),half=len*.005;
                if(start>=eave)continue;
                face(u-half,u-half*.51,start,eave,.097,faces.plain,"#938882");
                face(u+half*.46,u+half,start,eave,.097,faces.plain,"#d7cfc6");
                for(let h=start+.33;h<eave-.1;h+=1.65)
                  trim(u-half-.027,u+half+.027,h,h+.058,.01,.15,"#716966");
              }
            }
            const w=.54,x=left+.04,loY=fasciaY+.15,hiY=Math.min(eave-.1,loY+2.9);
            if(hiY>loY+.65){
              trim(x-.08,x+.08,loY,hiY,0,.75,"#d6b248");
              const letters=[..."봉구스밥버거"],step=(hiY-loY)/letters.length;
              letters.forEach((letter,j)=>signs.push({where:at(x,hiY-step*(j+.5),.46),tx:nx,tz:nz,
                w,h:step,text:letter,bg:"#dcbf55",fg:"#3c3634",both:true,halfDepth:.08}));
            }
          }
          if(label==="미나리삼겹살"){
            const x=right-.18,cy=ground+2.15;
            trim(x-.23,x+.23,cy-.51,cy+.51,.19,.26,"#d2d1bf");
            panel(x,cy+.28,.42,.23,"미나리","#ece6c7","#476747",.28);
            panel(x,cy-.02,.42,.22,"삼겹살","#e9dbce","#ad534d",.28);
          }
          if(label && !shopArt.has(label)){
            panel(len*(1-(lo+hi)/200),fasciaY-(survey.signHeight??.76)/2,Math.min(width*.94,label.length*.78),.7,label,col,
              label==="TOAST"?"#9f2730":color(col).getHSL({}).l>.42?"#39373b":"#f3eee3",.16);
            const sign=signs[signs.length-1];sign.inks=survey.inks;
            if(survey.shopMark){sign.bg=survey.shopMark;sign.fg="#f8e9d9";}
            else sign.inkOnly=true;
          }
        }
        if(survey.apron){
          const [lo,hi,col]=survey.apron,left=len*(1-hi/100),right=len*(1-lo/100);
          quad(bucket,at(left,ground+.055,.09),at(right,ground+.055,.09),at(right,ground+.045,.92),at(left,ground+.045,.92),faces.plain,col);
        }
        if(survey.parking){
          const baseColor=survey.parkingBase||wall;
          if(survey.parkingBase)face(0,len,garageTop,level(45),.024,surface,baseColor,Math.max(1,len/4));
          for(const [lo,hi] of survey.parking){
            const left=len*(1-hi/100),right=len*(1-lo/100),depth=-Math.min(2.1,(right-left)*.35);
            face(left,right,ground,garageTop,depth,room.garage,"#d5d4cc");
            for(const x of [left,right])quad(bucket,at(x,ground),at(x,ground,depth),at(x,garageTop,depth),at(x,garageTop),faces.plain,"#a6a499");
            quad(bucket,at(left,garageTop),at(right,garageTop),at(right,garageTop,depth),at(left,garageTop,depth),faces.plain,"#8d8a82");
            quad(bucket,at(left,ground+.025,depth),at(right,ground+.025,depth),at(right,ground+.025,.18),at(left,ground+.025,.18),skin.stone,"#a09b90",1,1);
            if(K.tier!=="low"){
              // The opening widths come from the street survey. Drain and
              // ceiling-fixture dimensions are conservative estimates, kept
              // out of the low tier and folded into the existing wall batch.
              const inset=Math.min(.16,(right-left)*.06),mid=(left+right)/2;
              quad(bucket,at(left+inset,ground+.032,.10),at(right-inset,ground+.032,.10),
                at(right-inset,ground+.032,.24),at(left+inset,ground+.032,.24),
                faces.drain,"#676964",Math.max(1,(right-left-2*inset)/.45),1);
              const half=Math.min(.55,(right-left)*.18),front=depth*.38,back=depth*.62;
              quad(bucket,at(mid-half,garageTop-.075,front),at(mid+half,garageTop-.075,front),
                at(mid+half,garageTop-.075,back),at(mid-half,garageTop-.075,back),
                faces.plain,"#e4e3d8");
            }
            if(survey.parkingBase && right-left>3.2){
              const post=left+.23;
              beam(bucket,at(post,ground+.02,.48),at(post,ground+.64,.48),.074,"#ce713b",6);
              beam(bucket,at(post,ground+.39,.48),at(post,ground+.47,.48),.076,"#e4d8be",6);
            }
          }
        }
        for(const [cx,cy] of survey.ac||[]){
          const center=len*(1-cx/100),y=level(cy);
          for(const x of [center-.3,center+.3])trim(x-.035,x+.035,y-.36,y-.28,.015,.34,"#838a87");
          returns(center-.42,center+.42,y-.28,y+.28,.055,.39,"#b7b6ae");
          face(center-.42,center+.42,y-.28,y+.28,.39,faces.condenser,"#e5e0d6");
          if(K.tier!=="low"){
            // The surveyed condenser position is observed; the galvanized
            // triangular brackets and flexible drain route are conservative
            // estimates. Keep them in the wall batch and clear of the fan.
            for(const x of [center-.3,center+.3])
              beam(bucket,at(x,y-.39,.075),at(x,y-.29,.345),.024,"#747a77",4);
            beam(bucket,at(center+.46,y-.06,.075),at(center+.48,y-.72,.13),
              .014,"#d5d6ce",4);
          }
        }
        if(survey.rounded){
          const [lo,hi,col]=survey.rounded;
          for(let f=1;f<floors;f++){
            const y=ground+span*f/floors,fh=span/floors;
            for(let j=0;j<5;j++){
              const left=len*(1-hi/100)+len*(hi-lo)*j/500,right=left+len*(hi-lo)/500;
              const d0=.12+.52*Math.sin(Math.PI*j/5),d1=.12+.52*Math.sin(Math.PI*(j+1)/5);
              for(const [bot,cap,tile,tint] of [[0,.28,faces.cladding,col],[.28,.84,faces.picture,glaze],[.84,1,faces.cladding,col]])
                quad(bucket,at(left,y+fh*bot,d0),at(right,y+fh*bot,d1),at(right,y+fh*cap,d1),at(left,y+fh*cap,d0),tile,tint);
            }
          }
        }
        if(survey.upperLabel){
          const [lo,hi,cy,label,bg,fg]=survey.upperLabel;
          panel(len*(1-(lo+hi)/200),level(cy),len*(hi-lo)/100,Math.min(1.12,floorHeight*.36),label,bg,fg,.18);
        }
        if(survey.awning && !survey.stores?.some(store=>shopArt.has(store[3]))){
          const [lo,hi,col]=survey.awning;awning(len*(1-hi/100),len*(1-lo/100),fasciaY-.68,.87,col);
        }
        if(survey.gable && !gabled){
          const [lo,mid,hi,rise,col]=survey.gable,outline=q=>len*(1-q/100),tip=at(outline(mid),eave,.10);
          quad(bucket,at(outline(hi),level(100-rise),.1),at(outline(lo),level(100-rise),.1),tip,tip,faces.blockwork,col);
        }
      }else if(shop){
        shopfront(0,len,ground,first,b.shops?.[0]||b.n,null,["#435050","#e4ddd2","#696059"][seed%3],null);
      }
      if(!survey && eave>first+.01){
        let near=id;
        if(id===faces.balcony)near=skin.balcony;
        else if(id===faces.civic)near=skin.office;
        else if(id===faces.brick||id===faces.stone)near=(b.elevation?.brick??brick)?skin.brickWindows:skin.stoneWindows;
        const wallColor=b.elevation?wallColors[b.elevation.wall]:tint;
        // A survey on a different wall does not describe this entrance.
        // Never reflow surveyed openings or a surveyed front's continuation.
        if(!inner && jointWidth>=.84 && (front || i===following) &&
           (style==="housing" || civic) && b.elevation?.edge!==b.front && !plinth){
          // Reserve masonry around the opening instead of projecting a
          // window across the jamb. Keep upstairs bays at their old pitch.
          const h=first+(eave-first)/floors;
          const gap=Math.min(len,jointWidth/2+.24);
          const bare=civic || near===skin.stoneWindows ? skin.stone : skin.brick;
          const rest=len-gap;
          if(rest<1.75)face(0,len,first,h,0,bare,wallColor,len/3);
          else{
            face(front?rest:0,front?len:gap,first,h,0,bare,wallColor,gap/3);
            face(front?0:gap,front?rest:len,first,h,0,near,wallColor,
              Math.max(1,Math.round(rest/(civic?4.3:3))));
          }
          if(floors>1)face(0,len,h,eave,0,near,wallColor,bays,floors-1);
        }else face(0,len,first,eave,0,near,wallColor,bays,Math.max(1,floors-(shop?1:0)));
      }
      face(0,len,eave-.18,eave+.10,.045,faces.plain,style==="tower"?"#d1d0c4":"#b9b9ad");
      if(style==="tower" && !end && !inner && len>9){
        if(hanbit){
          const groups=Math.max(1,Math.round(len/13.5)),span=len/groups;
          for(let j=0;j<groups;j++){
            const start=(j+.57)*span;
            face(start,start+span*.37,ground,top,.048,faces.stone,"#f2f1e9",2,floors);
          }
        }
        // One balcony slab per floor spans many bays. The enclosed glazing is inset behind its rim.
        for(let f=1;f<=floors;f++){
          const y=ground+height*f/floors;
          quad(bucket,at(0,y,.04),at(len,y,.04),at(len,y,.32),at(0,y,.32),faces.plain,"#e1e1d4");
          face(0,len,y-.13,y,.32,faces.plain,"#d3d5c9");
        }
      }
      if(hanbit && end){
        face(0,len,ground,ground+Math.min(6,height*.22),.04,faces.plain,"#a88973");
        if(len>7)signs.push({where:at(len*.47,top-height*.22,.15),tx,tz,w:Math.min(len*.8,8.8),h:3,text:"한빛 "+b.n.slice(0,3),bg:"#e9e6dc",fg:"#50575a"});
      }
      if(!survey && style==="housing" && front && len>7 && floors>=2){
        // A single stairwell reads continuously through the separate flats.
        const atBay=len*.20,width=Math.min(1.48,len*.14);
        face(atBay-width/2-.14,atBay+width/2+.14,ground+.22,eave-.42,.045,faces.tile,"#c6beb2",1,floors);
        face(atBay-width/2,atBay+width/2,ground+.48,eave-.60,.071,faces.door,"#afbab7",1,floors);
      }
      if(!front)return;
      const mapped=b.door?Math.max(0,Math.min(len,(b.door[0]-a[0])*tx+(b.door[1]-a[1])*tz)):len/2;
      const joined=jointWidth!==null;
      const dw=joined?jointWidth:Math.min(civic?2.3:1.25,len*.7);
      const doorPercent=100*(1-mapped/len);
      const inParking=survey?.parking?.some(([lo,hi])=>doorPercent>=lo && doorPercent<=hi);
      const inDisplay=stores?.some(([lo,hi])=>doorPercent>=lo && doorPercent<=hi);
      if((joined?dw>=.84:len>=1.35) && !inParking && !inDisplay && !shop){
        const door=at(mapped,ground,.06),sill=Math.min(eave-1,K.roadAt?.(door[0]+nx,door[2]+nz)?.surfaceY??K.hAt(door[0]+nx,door[2]+nz));
        const doorTop=sill+Math.min(2.35,height*.8);
        const entranceLeft=mapped-dw/2,entranceRight=mapped+dw/2;
        framedWindow(entranceLeft,entranceRight,sill,doorTop,room.lobby,1,"#e9e7dd");
        // Estimated Korean low-rise entrance details. A shallow aluminium
        // weather bar closes the glass leaf at grade and a recessed coarse
        // mat breaks the otherwise perfectly clean pavement-to-door joint.
        face(entranceLeft+.07,entranceRight-.07,sill+.012,sill+.072,.215,
          faces.plain,"#777a76");
        const matInset=Math.min(.12,dw*.09),matDepth=civic?.62:.48;
        // The sill samples the approach a metre out. A level mat at that
        // height cuts diagonally through sloping paths. Follow the actual
        // surface at all four corners without moving the mapped opening.
        const matCorner=(u,d)=>{
          const p=at(u,sill,d),[x,,z]=p;
          const grade=K.walkHeightAt?.(x,z)??K.roadAt?.(x,z)?.surfaceY??K.hAt(x,z);
          p[1]=grade;
          return p;
        };
        const ml=entranceLeft+matInset,mr=entranceRight-matInset;
        const mat=[matCorner(ml,.235),matCorner(mr,.235),matCorner(mr,matDepth),matCorner(ml,matDepth)];
        // The rendered footpath extends past its roadAt centreline
        // lookup at some mapped door nodes. Carry the paving lift
        // across that small gap, not the absolute uphill elevation.
        let paving=0;
        if(joined && K.roadAt){
          const approach=sill-K.hAt(door[0]+nx,door[2]+nz);
          const terrain=mat.map(([x,,z])=>K.hAt(x,z));
          paving=Math.max(0,...[approach,...mat.map(([x,,z],i)=>K.roadAt(x,z)?.surfaceY-terrain[i])]
            .filter(h=>h>=.06 && h<=.151));
          if(paving)mat.forEach((p,i)=>{p[1]=Math.max(p[1],terrain[i]+paving);});
        }
        for(const p of mat)p[1]+=.012;
        // Keep the border in the atlas on every tier. The four thin
        // vertical sides would cost eight extra triangles per entrance.
        // A broad sloping path can cross a terrain diagonal under the
        // mat. Split only these entries on the path's existing triangles.
        // Allow for the road material's slope bias at grazing angles.
        let split=false;
        const heights=mat.map(p=>p[1]);
        if(paving && K.drapeGround && Math.max(...heights)-Math.min(...heights)>.07){
          K.drapeGround(mat.map(([x,,z])=>[x,z]),poly=>{
            const start=bucket.tile.length;
            for(const [x,z] of poly){
              const u=((x-a[0])*tx+(z-a[1])*tz-ml)/(mr-ml);
              const v=((x-a[0])*nx+(z-a[1])*nz-.235)/(matDepth-.235);
              point(bucket,[x,K.hAt(x,z)+paving+.028,z],[u,v],"#f4f1e8",faces.entryMat);
            }
            for(let i=2;i<poly.length;i++)bucket.index.push(start,start+i,start+i-1);
            split=true;
          });
        }
        if(!split)quad(bucket,...mat,faces.entryMat,"#f4f1e8");
        if(joined){
          // Estimated aluminium reveals, kick plates and a roofed transom.
          // Use the existing terrain sill, never the uphill floor height.
          const l=entranceLeft,r=entranceRight;
          const rise=civic?Math.max(0,Math.min(.52,eave-doorTop-.32)):0;
          const head=doorTop+rise;
          if(rise>.09){
            face(l,r,doorTop,head,.085,faces.glass,"#889ba0");
            face(l,r,doorTop-.025,doorTop+.05,.145,faces.plain,"#cccac4");
          }
          for(const x of [l-.055,r+.055])
            trim(x-.055,x+.055,sill-.08,head,.01,.195,"#b9b6ac");
          trim(l-.11,r+.11,head,head+.105,.01,.205,"#dad6ca");
          face(l,r,sill+.015,sill+.15,.13,faces.plain,"#92938c");
          if(K.tier==="high"){
            // Estimated seals and weather strip. Retain the single lobby
            // texture, but return the door leaf to its projecting frame.
            for(const [a,b] of [[l,l+.039],[r-.039,r]])
              trim(a,b,sill+.15,doorTop-.055,.08,.142,"#4a504e");
            trim(l,r,doorTop-.055,doorTop,.08,.142,"#626965");
            quad(bucket,at(l+.07,sill+.072,.215),at(r-.07,sill+.072,.215),
              at(r-.07,sill+.098,.13),at(l+.07,sill+.098,.13),faces.plain,"#bcbeb9");
            if(civic){
              // Align the two leaves with the split in the transom.
              trim(mapped-.027,mapped+.027,sill+.15,doorTop-.055,.08,.149,"#88918f");
              for(const [a,b] of [[l+.04,mapped-.03],[mapped+.03,r-.04]])
                face(a,b,sill+1.04,sill+1.087,.12,faces.plain,"#aabfc3");
            }else if(style==="housing"){
              // Recess a narrow entry phone into the stationary jamb,
              // opposite the pull. All parts share the wall draw call.
              const x=l-.055,y=sill+1.29;
              trim(x-.045,x+.045,y-.128,y+.128,.195,.218,"#34393a");
              face(x-.039,x+.039,y-.118,y+.117,.22,faces.plain,"#a6aaa7");
              face(x-.032,x+.032,y+.042,y+.108,.223,faces.plain,"#242c30");
              for(const dy of [-.003,.009,.021])
                face(x-.025,x+.025,y+dy,y+dy+.005,.223,faces.plain,"#484847");
              trim(x-.021,x+.021,y-.091,y-.049,.22,.228,"#596664");
            }
          }
          for(const u of (civic?[-.12,.12]:[.23])){
            const x=mapped+u;
            face(x-.036,x+.036,sill+.75,sill+1.36,.141,faces.plain,"#515454");
            trim(x-.018,x+.018,sill+.78,sill+1.33,.14,.205,"#e3dfd4");
          }
          if(civic){
            trim(l-.14,r+.14,head+.105,head+.235,0,.96,"#888b86");
            face(l-.14,r+.14,head+.105,head+.142,.968,faces.plain,"#494c48");
            for(const x of [l,r])
              quad(bucket,at(x,head-.27,.195),at(x,head+.105,.85),
                at(x,head+.105,.76),at(x,head-.22,.195),faces.plain,"#676a66");
          }
        }else face(mapped+.19,mapped+.23,sill+.8,sill+1.12,.135,faces.plain,"#bebfb5");
      }
      if((office||hall) && len>5){
        const width=Math.min(len-1,office?14:19),mid=len/2,cy=ground+Math.min(height*.72,3.8);
        const slices=office?8:1,depth=office?3:2.2;
        for(let t=0;t<slices;t++){
          const u=t/slices,v=(t+1)/slices,l=mid+width*(u-.5),r=mid+width*(v-.5);
          const h1=cy+(office?.85*Math.sin(Math.PI*u):0),h2=cy+(office?.85*Math.sin(Math.PI*v):0);
          quad(bucket,at(l,h1),at(r,h2),at(r,h2,depth),at(l,h1,depth),faces.plain,"#c8d5d4");
          quad(bucket,at(l,h1-.19,depth),at(r,h2-.19,depth),at(r,h2,depth),at(l,h1,depth),faces.plain,"#aaaead");
        }
      }
      if(b.address && len>3.2){
        const num=b.address.split(" ").at(-1);
        let plaque=Math.min(len-.28,mapped+dw*.65+.3);
        for(const [lo,hi] of stores||[]){
          const left=len*(1-hi/100),right=len*(1-lo/100);
          if(plaque>=left && plaque<=right)plaque=left>.33?left-.25:Math.min(len-.26,right+.24);
        }
        // Keep a plaque on the pier instead of floating over the shop glass.
        const jamb=survey?.numberPier;
        if(jamb)plaque=len*(1-(jamb[0]+jamb[1])/200);
        if(/^\d+[\d-]*$/.test(num))signs.push({where:at(plaque,ground+2.05,.19),
          tx,tz,w:jamb?Math.min(.48,len*(jamb[1]-jamb[0])/100):.48,h:jamb ? .16 : .28,text:num,bg:"#25467a",fg:"#faf8eb"});
      }
      const retailStrip=style==="shop" && b.address?.startsWith("대학로151번길 ") && z>=780 && z<=925;
      if(!survey && retailStrip && len>4 && !cornerFace){
        const width=Math.min(len*.82,7.4),mid=len*.53;
        if(seed%3!==0)awning(mid-width/2,mid+width/2,ground+2.68,.75,["#536f65","#a54e47","#b4a17c"][seed%3]);
        const blade=b.upper?.[0]?.[1] || b.shops?.[0];
        if(blade){
          const size=Math.min(2.2,.55+blade.length*.20);
          signs.push({where:at(len-.26,ground+Math.min(5.3,height*.75),size*.52),tx:nx,tz:nz,w:size,h:.80,
            text:blade,bg:"#3c454d",fg:"#ffefd2",both:true});
        }
      }
      if(b.upper && !b.elevation?.stores && !b.elevation?.upperLabel){
        const floors=new Map();
        for(const [f,name] of b.upper) {
          if(f<=b.fl){if(!floors.has(f))floors.set(f,[]);floors.get(f).push(name);}
        }
        for(const [f,names] of floors){
          const shown=names.slice(0,Math.max(1,Math.floor(len/4.4))),w=len/shown.length;
          shown.forEach((name,j)=>signs.push({where:at(w*(j+.5),ground+(f-1)*floorHeight+.52,.14),
            tx,tz,w:Math.min(w*.85,7.5),h:.67,text:name,bg:"#4b5154",fg:"#f5e8d6"}));
        }
      }
      const names=(b.shops?.length?b.shops:(b.n&&!hanbit?[b.n]:[])).filter(name=>name!==b.elevation?.upperLabel?.[3]);
      // Older business lists can disagree with the photographed storefront or refer to another wall.
      if(names.length && len>=2.5 && !(b.elevation?.stores?.length)){
        if(scan){
          const top=ground+(eave-ground)*scan[0]/100;
          const fasciaHeight=Math.min((top-ground)*.27,.93);
          const spans=scan[1].slice().sort((a,c)=>(c[1]-c[0])-(a[1]-a[0]));
          for(let j=0;j<Math.min(names.length,spans.length);j++){
            const [lo,hi,bg]=spans[j],w=len*(hi-lo)/100;
            panel(len*(1-(lo+hi)/200),top-fasciaHeight/2,Math.min(w*.91,names[j].length*.57),fasciaHeight*.76,names[j],bg,color(bg).getHSL({}).l>.35?"#353334":"#f3ebdc",.17);
            signs[signs.length-1].inkOnly=true;
          }
          return;
        }
        const use=names.slice(0,Math.max(1,Math.floor(len/2.8))), step=len/use.length;
        use.forEach((s,i)=>signs.push({where:at(step*(i+.5),ground+Math.min(height*.78,shop?3.02:4.3),.13),
          tx,tz,w:Math.min(step*.91,Math.max(3.3,s.length*.67),16),h:shop?.83:.78,text:s,
          bg:shop?["#304d4a","#634335","#33404b","#ede4ce"][hash(s)%4]:"#43565b",
          fg:shop&&hash(s)%4===3?"#342f29":"#faf4e4"}));
      }
    }
    for(const r of [p,...holes])r.forEach((a,i)=>edge(a,r[(i+1)%r.length],i,r!==p));
    if(hanbit && maxSide>24){
      // Hanbit's long blocks have small white lift overruns above the stair cores.
      const side=lengths.indexOf(maxSide),a=p[side],c=p[(side+1)%p.length];
      const tx=(c[0]-a[0])/maxSide,tz=(c[1]-a[1])/maxSide;
      for(const f of maxSide>48?[.25,.74]:[.5]){
        const cx=a[0]+(c[0]-a[0])*f-tz*4,cz=a[1]+(c[1]-a[1])*f+tx*4;
        const v=(u,h,d)=>[cx+tx*u-tz*d,top+h,cz+tz*u+tx*d];
        const corners=[[-2.55,-1.7],[2.55,-1.7],[2.55,1.7],[-2.55,1.7]];
        corners.forEach(([u,d],j)=>{const [uu,dd]=corners[(j+1)%4];quad(bucket,v(u,0,d),v(uu,0,dd),v(uu,1.9,dd),v(u,1.9,d),faces.plain,"#dfdfd8");});
        quad(bucket,...corners.map(([u,d])=>v(u,1.9,d)),faces.plain,"#a4aaa6");
      }
    }
    // Keep near and distant walls on the same lighting field. Exclude roofs,
    // the preceding apron and any adjacent building sharing these arrays.
    if(K.districtLightRanges){
      const wall=b.elevation?.wallTint??wallColors[b.elevation?.wall]??tint;
      for(const [buf,start] of [[bucket,firstWall],[bucket.far,firstFar]])
        K.districtLightRanges.push({b,pos:buf.pos,col:buf.rgb,start,end:buf.pos.length,ground,wall});
    }
    const roofStart=bucket.index.length;
    if(gabled){
      const i=observedGable?b.elevation.edge:(lengths[0]<lengths[1]?0:1),v=[0,1,2,3].map(j=>p[(i+j)%4]);
      const mid=(a,c)=>[(a[0]+c[0])/2,top,(a[1]+c[1])/2],peak0=mid(v[0],v[1]),peak1=mid(v[2],v[3]),low=q=>[q[0],eave,q[1]];
      quad(bucket,low(v[1]),low(v[2]),peak1,peak0,faces.roof,roof);
      quad(bucket,low(v[3]),low(v[0]),peak0,peak1,faces.roof,roof);
      quad(bucket,low(v[0]),low(v[1]),peak0,peak0,observedGable?faces.timber:faces.plain,observedGable?.[4]||tint);
      quad(bucket,low(v[2]),low(v[3]),peak1,peak1,faces.plain,tint);
    }else{
      const toVec=r=>r.map(q=>new T.Vector2(...q));
      const tris=T.ShapeUtils.triangulateShape(toVec(p),holes.map(toVec)),all=p.concat(...holes),start=bucket.pos.length/3;
      for(const q of all)point(bucket,[q[0],top,q[1]],[q[0]/6,q[1]/6],roof,faces.roof);
      for(const [a,c,d] of tris)bucket.index.push(start+a,start+d,start+c);
    }
    // Reuse the actual roof mesh for the skyline. Only the first two
    // quads of a gable are roof slopes. The remaining faces are walls.
    K.districtRoofRanges?.push({pos:bucket.pos,col:bucket.rgb,idx:bucket.index,
      start:roofStart,end:gabled?roofStart+12:bucket.index.length});
    // Use the same ground datum as the facade, not a global altitude.
    // Tint the foot of street walls in the existing vertex colour buffer.
    for(let k=firstWall;k<bucket.pos.length;k+=3){
      const lift=bucket.pos[k+1]-ground;
      if(lift>=.86 || bucket.tile[k/3]===faces.roof)continue;
      const base=1-Math.max(0,lift)/.86;
      bucket.rgb[k]*=1-.21*base;
      bucket.rgb[k+1]*=1-.23*base;
      bucket.rgb[k+2]*=1-.26*base;
    }
    // Reuse the detailed roof triangles without duplicating the triangulation.
    const remap=new Map(),far=bucket.far;
    for(let i=roofStart;i<bucket.index.length;i++){
      const k=bucket.index[i];
      if(!remap.has(k)){
        remap.set(k,far.tile.length);far.tile.push(bucket.tile[k]);
        far.pos.push(...bucket.pos.slice(3*k,3*k+3));far.rgb.push(...bucket.rgb.slice(3*k,3*k+3));
        far.uv.push(bucket.uv[2*k],bucket.uv[2*k+1]);
      }
      far.index.push(remap.get(k));
    }
    if(K.tier!=="low" && b.elevation && b.elevation.roofline!==false && !gabled){
      // The photographed facade selects the edge and its measured width.
      // Parapet height and thickness are conservative estimates; keep this
      // detail out of the far roof LOD and allow explicit no-parapet surveys.
      const edge=b.elevation.edge,a=p[edge],c=p[(edge+1)%p.length];
      const dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz);
      if(len>.8){
        const tx=dx/len,tz=dz/len,area=p.reduce((sum,q,i)=>{
          const r=p[(i+1)%p.length];return sum+q[0]*r[1]-r[0]*q[1];
        },0);
        const nx=area>=0?-tz:tz,nz=area>=0?tx:-tx;
        const atRoof=(s,h,d)=>[a[0]+tx*s+nx*d,top+h,a[1]+tz*s+nz*d];
        const depth=Math.min(.14,len*.025),cap=.29;
        const wall=b.elevation.wallTint??wallColors[b.elevation.wall];
        quad(bucket,atRoof(0,0,0),atRoof(len,0,0),atRoof(len,cap,0),atRoof(0,cap,0),skin.stone,wall);
        quad(bucket,atRoof(len,0,depth),atRoof(0,0,depth),atRoof(0,cap,depth),atRoof(len,cap,depth),faces.plain,wall);
        quad(bucket,atRoof(0,cap,0),atRoof(len,cap,0),atRoof(len,cap,depth),atRoof(0,cap,depth),skin.stone,"#c7c6bd");
        for(const s of [0,len])quad(bucket,atRoof(s,0,0),atRoof(s,cap,0),
          atRoof(s,cap,depth),atRoof(s,0,depth),faces.plain,wall);
      }
    }
  }

  // The orange marker at the university shopping street, by the mapped 151beon-gil junction.
  function rodeoMarker(){
    const corner=K.D.districtSigns && [-972.9,793.4];
    if(!corner)return;
    let x,z;
    for(const offset of [[-3.9,3.8],[-4.2,4.4],[-4.5,4.8]]){
      const px=corner[0]+offset[0],pz=corner[1]+offset[1];
      if(!K.buildingAt(px,pz)&&!["residential","tertiary","secondary","service"].includes(K.roadAt(px,pz)?.type)){
        x=px;z=pz;break;
      }
    }
    if(x==null)return;
    const b=chunk(x,z),y=K.hAt(x,z),body=[[-.43,0],[.43,0],[.43,3.4],[.9,2.95],[1.23,3.3],[0,4.65],[-1.23,3.3],[-.9,2.95],[-.43,3.4]];
    const vertex=(a,d)=>[x+a[0],y+a[1],z+d];
    const tris=T.ShapeUtils.triangulateShape(body.map(q=>new T.Vector2(...q)),[]);
    for(const d of [-.18,.18])for(const t of tris){
      const i=b.pos.length/3;
      for(const k of t)point(b,vertex(body[k],d),[0,0],"#e98129",faces.plain);
      b.index.push(i,i+1,i+2);
    }
    body.forEach((a,i)=>{const c=body[(i+1)%body.length];quad(b,vertex(a,-.18),vertex(c,-.18),vertex(c,.18),vertex(a,.18),faces.plain,"#a9561e");});
    for(const d of [-.19,.19]){
      quad(b,vertex([-.43,0],d),vertex([.43,0],d),vertex([.43,.62],d),vertex([-.43,.62],d),faces.plain,"#ae3831");
    }
    for(const side of [-1,1])for(const [i,text] of [..."궁동로데오거리"].entries())
      signs.push({where:[x,y+3.3-i*.39,z+side*.20],tx:-side,tz:0,w:.37,h:.35,text,bg:"#dd7d2a",fg:"#242c2e"});
  }
  function streetSigns(){
    const drive=new Set(["primary","secondary","tertiary","unclassified","residential","service","living_street"]);
    const roadsByName=new Map();
    for(const road of K.D.r){
      if(!road.n || road.tu)continue;
      if(!roadsByName.has(road.n))roadsByName.set(road.n,[]);
      roadsByName.get(road.n).push(road.p);
    }
    function axisAt(name,x,z,fallback){
      // A two-sided board has an axis, so opposing approaches contribute in the same direction.
      let cos2=0,sin2=0,first;
      for(const points of roadsByName.get(name)||[]){
        for(let i=0;i<points.length;i++){
          const p=points[i];
          if(Math.abs(p[0]-x)>.15 || Math.abs(p[1]-z)>.15)continue;
          for(const q of [points[i-1],points[i+1]]){
            if(!q)continue;
            const dx=q[0]-p[0],dz=q[1]-p[1],dd=dx*dx+dz*dz;
            if(dd<.01)continue;
            first ||= [dx/Math.sqrt(dd),dz/Math.sqrt(dd)];
            cos2+=(dx*dx-dz*dz)/dd;sin2+=2*dx*dz/dd;
          }
        }
      }
      if(Math.hypot(cos2,sin2)<.001)return first||fallback;
      const a=.5*Math.atan2(sin2,cos2);
      return [Math.cos(a),Math.sin(a)];
    }
    for(const [x,z,names] of K.D.districtSigns||[]){
      let site;
      for(let r=3;r<=16&&!site;r+=1.5)for(let j=0;j<16;j++){
        const a=j*Math.PI/8,nx=Math.cos(a),nz=Math.sin(a),px=x+r*nx,pz=z+r*nz;
        if(K.buildingAt(px,pz)||drive.has(K.roadAt(px,pz)?.type)||K.waterAt?.(px,pz)!=null)continue;
        site=[px,pz,nx,nz];break;
      }
      if(!site)continue;
      const [px,pz,nx,nz]=site,y=K.hAt(px,pz),b=chunk(px,pz);
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2, c=a+Math.PI/2;
        const q=(v,h)=>[px+.075*Math.cos(v),y+h,pz+.075*Math.sin(v)];
        quad(b,q(a,0),q(c,0),q(c,3.32),q(a,3.32),faces.plain,"#858d88");
      }
      names.forEach((name,i)=>{
        const [tx,tz]=axisAt(name,x,z,i%2?[nx,nz]:[-nz,nx]);
        // Mount the inner edge against the pole. Centre mounting hid the street number
        // behind the pole on both faces; extend the blade toward the junction instead.
        const w=Math.min(2.9,.21*name.length+.65);
        const side=(x-px)*tx+(z-pz)*tz>=0?1:-1, offset=side*(w/2+.045);
        signs.push({where:[px+tx*offset,y+3.05-i*.38,pz+tz*offset],tx,tz,
          w,h:.34,text:name,bg:"#235680",fg:"#f6f4e2",both:true});
      });
    }
  }

  // Prisms share the same sector buffer as the walls, including cables above the road.
  function beam(bucket,from,to,r,colour,sides=4){
    const axis=new T.Vector3(...to).sub(new T.Vector3(...from)).normalize();
    const u=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
    const v=new T.Vector3().crossVectors(axis,u);
    const rim=(p,i)=>{const a=i*Math.PI*2/sides;return p.map((val,k)=>val+r*(u.getComponent(k)*Math.cos(a)+v.getComponent(k)*Math.sin(a)));};
    for(let i=0;i<sides;i++)quad(bucket,rim(from,i),rim(from,i+1),rim(to,i+1),rim(to,i),faces.plain,colour);
  }
  function rodeoUtilities(){
    // The surveyed block runs north–south. Keep the approximation on the verge;
    // streets and mapped shop entrances remain passable at ground level.
    const posts=[];
    for(const [x,z] of [[-976.5,797.2],[-976.6,833],[-976.7,869],[-976.9,904.6]]){
      if(K.buildingAt(x,z))continue;
      const y=K.hAt(x,z),b=chunk(x,z),h=y+8.1;
      beam(b,[x,y-.1,z],[x,h,z],.16,"#a49f90",6);
      beam(b,[x-.9,h-.33,z],[x+.9,h-.33,z],.075,"#707474");
      for(const d of [-.75,0,.75])beam(b,[x+d,h-.4,z],[x+d,h,z],.09,"#a3aeac");
      posts.push([x,h,z]);
    }
    for(let i=1;i<posts.length;i++){
      const a=posts[i-1],c=posts[i],b=chunk(a[0],a[2]);
      for(const [side,drop] of [[-.75,0],[0,0],[.75,0],[-.32,1.55]]){
        let last=[a[0]+side,a[1]-drop,a[2]];
        for(let j=1;j<=4;j++){
          const t=j/4,next=[a[0]+(c[0]-a[0])*t+side,a[1]+(c[1]-a[1])*t-drop-2.6*t*(1-t),a[2]+(c[2]-a[2])*t];
          beam(b,last,next,drop?.041:.023,"#383b3b",3);last=next;
        }
      }
    }
  }
  function annyeongPlaza(){
    const cx=-471.4,cz=815.0,b=chunk(cx,cz);
    const center=(u,d)=>[cx+.906*u+.423*d,cz-.423*u+.906*d];
    const ground=(u,d,h)=>{const [x,z]=center(u,d);return [x,K.hAt(x,z)+h,z];};
    const bands=[[0,3.4,"#aaa69f"],[3.4,4.0,"#d4d1c9"],[4.0,7.5,"#b8887c"],[7.5,8.1,"#dad7cf"],[8.1,10.3,"#999a99"]];
    const radial=(r,theta)=>ground(r*Math.cos(theta),r*Math.sin(theta),.13);
    // A continuous stone apron connects the circular bands to the entrance.
    for(let u=-16;u<16;u+=4)for(let d=-13;d<13;d+=2){
      quad(b,ground(u,d,.06),ground(u+4,d,.06),ground(u+4,d+2,.06),ground(u,d+2,.06),faces.pavers,"#b7b9b6",2,1);
    }
    for(const [lo,hi,colour] of bands){
      for(let j=0;j<40;j++){
        const a=j*Math.PI/20,c=(j+1)*Math.PI/20;
        quad(b,radial(lo,a),radial(lo,c),radial(hi,c),radial(hi,a),faces.pavers,colour,1,Math.max(1,hi-lo));
      }
    }
    for(const u of [-6,-1.7,2.6]){
      for(const shift of [-.65,.65])beam(b,ground(u+shift,10.8,.05),ground(u+shift,10.8,.5),.085,"#525652");
      for(const d of [10.58,10.76,10.94])beam(b,ground(u-.96,d,.52),ground(u+.96,d,.52),.115,"#906f55");
      for(const h of [.72,.86])beam(b,ground(u-.96,11.03,h),ground(u+.96,11.03,h),.10,"#8c6c53");
    }
  }

  function furniture(){
    for(const [kind,x,z,name] of K.D.districtFurniture||[]){
      const y=K.hAt(x,z),b=chunk(x,z);
      function box(dx,dz,lo,hi,col){
        const p=[[-dx,-dz],[dx,-dz],[dx,dz],[-dx,dz]],at=(q,h)=>[x+q[0],y+h,z+q[1]];
        p.forEach((q,i)=>{const r=p[(i+1)%4];quad(b,at(q,lo),at(r,lo),at(r,hi),at(q,hi),faces.plain,col);});
        quad(b,at(p[0],hi),at(p[1],hi),at(p[2],hi),at(p[3],hi),faces.plain,col);
      }
      if(kind==="stop"){
        box(.055,.055,0,2.67,"#8a9898");
        signs.push({where:[x,y+2.35,z],tx:1,tz:0,w:1.45,h:.52,text:name||"버스정류장",bg:"#225c77",fg:"#fffcec",both:true});
      }else if(kind==="bollard"){
        box(.085,.085,0,.78,"#505556");box(.087,.087,.56,.65,"#ddcc94");
      }else{
        box(.48,.14,0,.40,"#686d6c");box(.9,.24,.40,.48,"#9b7f62");
      }
    }
  }
  function signage(){
    // Keep consecutive atlas pages local so off-screen blocks can be culled together.
    const sector=s=>Math.floor(s.where[0]/200)*32+Math.floor(s.where[2]/200);
    signs.sort((a,b)=>sector(a)-sector(b));
    const cellH=32;
    for(let n=0;n<signs.length;){
      const page=document.createElement("canvas");page.width=page.height=1024;
      const ctx=page.getContext("2d"),pos=[],uv=[],indices=[],signFace=[],signHeight=[],signRanges=[];
      const signPoint=new T.Vector3();
      ctx.font='600 23px "Malgun Gothic",sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";
      let left=0,top=0,shells=0;
      for(;n<signs.length;n++){
        const s=signs[n],cellW=Math.min(264,Math.max(32,Math.ceil(ctx.measureText(s.text).width)+9));
        if(left+cellW>page.width){left=0;top+=cellH;}
        if(top+cellH>page.height)break;
        if(!s.inkOnly){ctx.fillStyle=s.bg;ctx.fillRect(left,top,cellW,cellH);}
        ctx.fillStyle=s.fg;
        if(s.inks){
          let cursor=left+(cellW-ctx.measureText(s.text).width)/2;
          [...s.text].forEach((char,j)=>{
            const width=ctx.measureText(char).width;ctx.fillStyle=s.inks[j]||s.fg;
            ctx.fillText(char,cursor+width/2,top+cellH/2);cursor+=width;
          });
        }else ctx.fillText(s.text,left+cellW/2,top+cellH/2,cellW-9);
        const rangeStart=indices.length,vertexStart=pos.length/3;
        const [x,y,z]=s.where,a=s.w/2,b=s.h/2,offset=(s.halfDepth??0)+.007;
        for(const dir of s.both?[1,-1]:[1]){
          const i=pos.length/3;
          for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
            pos.push(x+s.tx*u*a*dir+s.tz*dir*offset,y+b*v,z+s.tz*u*a*dir-s.tx*dir*offset);
            uv.push((left+2+(1-u)*.5*(cellW-4))/page.width,1-(top+2+(1-v)*.5*(cellH-4))/page.height);
            signFace.push(255);
            // One byte for local height, independent of the atlas layout.
            // Reserve 255 for freestanding lettering and opaque returns.
            if(K.tier!=="low")signHeight.push(s.inkOnly?255:v>0?250:0);
          }
          indices.push(i,i+2,i+1,i,i+3,i+2);
        }
        // Give opaque boards a shallow back and four returns. All pieces
        // remain in this atlas page and draw call; letter-only signs stay flat.
        if(K.tier!=="low"&&!s.inkOnly){
          const front=offset,back=s.both?-offset:offset-.032;
          const at=(u,v,d)=>[x+s.tx*u*a+s.tz*d,y+b*v,z+s.tz*u*a-s.tx*d];
          const u0=(left+3)/page.width,v0=1-(top+3)/page.height;
          const u1=(left+4)/page.width,v1=1-(top+4)/page.height;
          const solid=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
          const emit=points=>{
            const first=pos.length/3;
            points.forEach((point,j)=>{pos.push(...point);uv.push(...solid[j]);signFace.push(0);signHeight.push(255);});
            indices.push(first,first+2,first+1,first,first+3,first+2);
          };
          if(!s.both)emit([at(1,-1,back),at(-1,-1,back),at(-1,1,back),at(1,1,back)]);
          emit([at(-1,-1,back),at(-1,-1,front),at(-1,1,front),at(-1,1,back)]);
          emit([at(1,-1,front),at(1,-1,back),at(1,1,back),at(1,1,front)]);
          emit([at(-1,1,front),at(1,1,front),at(1,1,back),at(-1,1,back)]);
          emit([at(-1,-1,back),at(1,-1,back),at(1,-1,front),at(-1,-1,front)]);
          shells++;
        }
        const box=new T.Box3();
        for(let i=vertexStart*3;i<pos.length;i+=3)
          box.expandByPoint(signPoint.set(pos[i],pos[i+1],pos[i+2]));
        signRanges.push({start:rangeStart,end:indices.length,box:box.expandByScalar(.025)});
        left+=cellW;
      }
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
      if(K.tier!=="low"){
        g.setAttribute("signHeight",new T.Uint8BufferAttribute(signHeight,1,false));
        g.setAttribute("signFace",new T.Uint8BufferAttribute(signFace,1,true));
        // Standard materials need normals even on unlit-looking print.
        // Each quad owns its corners, so the returns keep crisp edges.
        g.computeVertexNormals();
      }
      const tex=new T.CanvasTexture(page);tex.colorSpace=T.SRGBColorSpace;
      const params={map:tex,alphaTest:.32};
      const signMaterial=K.signMaterial?K.signMaterial(params):new T.MeshBasicMaterial(params);
      if(signMaterial.isMeshStandardMaterial){
        signMaterial.userData.districtSignSurfaceProfile={front:[.61,0],case:[.79,.08],caseTone:[.22,.235,.24],emissive:[0,.66],frontEmissive:true,caseEmissive:false};
        // Printed boards should not glow in daylight. At dusk only the
        // painted face receives the estimated internal illumination below.
        signMaterial.onBeforeRender=()=>{
          signMaterial.emissiveIntensity=.66*(1-T.MathUtils.smoothstep(K.sun.intensity,.12,1.35));
        };
        const compile=signMaterial.onBeforeCompile;
        signMaterial.onBeforeCompile=shader=>{
          compile?.(shader);
          const varying="varying float districtSignFace; varying float panelHeight;\n";
          shader.vertexShader="attribute float signFace; attribute float signHeight;\n"+varying+shader.vertexShader;
          shader.vertexShader=shader.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>\n            districtSignFace=signFace;panelHeight=signHeight;`);
          shader.fragmentShader=varying+shader.fragmentShader;
          shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>\n            // Filter the rolled edge and lamp falloff in sign space. No
            // baked lighting on cut-out letters, back panels or side walls.
            float t=panelHeight/250.;
            float fade=(1.-step(252.,panelHeight))*(1.-smoothstep(.035,.28,fwidth(t)));
            float inset=min(t,1.-t);
            float edge=fade*(1.-smoothstep(.012,.054,inset));
            float highlight=fade*(1.-smoothstep(.0,.014,abs(inset-.036)));
            diffuseColor.rgb=mix(vec3(.22,.235,.24),diffuseColor.rgb,districtSignFace);
            diffuseColor.rgb*=1.-.32*edge+.16*highlight;
            float diffusion=1.-fade*(.29*(1.-smoothstep(.0,.24,inset))
              +.085*(1.-smoothstep(.0,.35,abs(t-.5))));`);
          shader.fragmentShader=shader.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>\n            roughnessFactor=mix(.79,roughnessFactor-.16*highlight+.08*edge,districtSignFace);`);
          shader.fragmentShader=shader.fragmentShader.replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>\n            metalnessFactor=mix(.08,metalnessFactor,districtSignFace);`);
          shader.fragmentShader=shader.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>\n            totalEmissiveRadiance*=districtSignFace*diffusion;`);
        };
        signMaterial.customProgramCacheKey=()=>"district-sign-surfaces-v5";
      }
      const mesh=new T.Mesh(g,signMaterial);
      mesh.userData.signShells=shells;
      mesh.name="district-signs";clipSignRuns(mesh,signRanges);meshes.push(mesh);
    }
  }
  // Sphere culling is loose for long, nearly flat street blocks. Store
  // contiguous runs once, then clip invisible ends of a draw without
  // reordering triangles, rebuilding buffers or changing the shadow pass.
  const clip=new T.Matrix4(),frustum=new T.Frustum();
  function clipSignRuns(mesh,ranges){
    const g=mesh.geometry,blockSize=16,blocks=[];
    for(let first=0;first<ranges.length;first+=blockSize){
      const box=new T.Box3();
      for(let i=first;i<Math.min(ranges.length,first+blockSize);i++)box.union(ranges[i].box);
      blocks.push(box);
    }
    function firstVisible(from,stop,dir){
      for(let block=from;block!==stop;block+=dir){
        if(!frustum.intersectsBox(blocks[block]))continue;
        const lo=block*blockSize,hi=Math.min(ranges.length,lo+blockSize);
        for(let i=dir>0?lo:hi-1;i>=lo&&i<hi;i+=dir)
          if(frustum.intersectsBox(ranges[i].box))return i;
      }
      return -1;
    }
    mesh.userData.signRanges=ranges.map(r=>[r.start,r.end]);
    mesh.onBeforeRender=(_renderer,_scene,camera)=>{
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
      frustum.setFromProjectionMatrix(clip);
      const first=firstVisible(0,blocks.length,1);
      if(first<0){g.setDrawRange(0,0);return;}
      const last=firstVisible(blocks.length-1,Math.floor(first/blockSize)-1,-1);
      g.setDrawRange(ranges[first].start,ranges[last].end-ranges[first].start);
    };
    mesh.onAfterRender=()=>g.setDrawRange(0,Infinity);
  }
  function clipStreetRuns(mesh,triangles){
    const g=mesh.geometry,p=g.attributes.position,idx=g.index.array;
    if(!idx.length)return;
    const v=new T.Vector3(),runs=[],stride=3*triangles;
    // Refine only at the visible ends. Keep the long runs for skipping
    // entire blocks. Pack each smaller bound in six floats, no per-frame
    // allocations or changes to the opaque triangle order.
    const step=triangles>8 && triangles%8===0?24:stride;
    const bounds=step<stride?new Float32Array(6*Math.ceil(idx.length/step)):null;
    const sub=new T.Box3();
    for(let first=0;first<idx.length;first+=stride){
      const box=new T.Box3(),end=Math.min(first+stride,idx.length);
      for(let j=first;j<end;j+=step){
        sub.makeEmpty();
        const last=Math.min(end,j+step);
        for(let i=j;i<last;i++)sub.expandByPoint(v.fromBufferAttribute(p,idx[i]));
        box.union(sub);
        if(bounds){
          const slot=6*j/step;
          sub.expandByScalar(.025);
          sub.min.toArray(bounds,slot);
          sub.max.toArray(bounds,slot+3);
        }
      }
      runs.push(box.expandByScalar(.025));
    }
    function visible(first){
      const slot=6*first/step;
      sub.min.fromArray(bounds,slot);
      sub.max.fromArray(bounds,slot+3);
      return frustum.intersectsBox(sub);
    }
    function pairIntersects(first,end){
      sub.makeEmpty();
      for(let i=first;i<end;i++)sub.expandByPoint(v.fromBufferAttribute(p,idx[i]));
      return frustum.intersectsBox(sub.expandByScalar(.025));
    }
    function firstVisible(from,stop,dir){
      for(let run=from;run!==stop;run+=dir){
        if(!frustum.intersectsBox(runs[run]))continue;
        const lo=run*stride,hi=Math.min(idx.length,(run+1)*stride);
        const first=dir>0?lo:Math.floor((hi-1)/step)*step;
        if(!bounds)return first;
        // Even a coarse box crossing the frustum can be fully empty.
        for(let j=first;j>=lo && j<hi;j+=dir*step)if(visible(j))return j;
      }
      return -1;
    }
    mesh.onBeforeRender=(_renderer,_scene,camera)=>{
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
      frustum.setFromProjectionMatrix(clip);
      const start=firstVisible(0,runs.length,1);
      if(start<0){g.setDrawRange(0,0);return;}
      const last=firstVisible(runs.length-1,Math.floor(start/stride)-1,-1);
      // A small bound may straddle a street with no geometry in view.
      // Trim pairs of triangles at the two ends only, without allocating
      // another table of bounds or cutting through an indexed triangle.
      let lo=start,hi=Math.min(idx.length,last+step);
      if(bounds){
        const limit=Math.min(hi,start+step);
        while(lo<limit && !pairIntersects(lo,Math.min(lo+6,limit)))lo+=6;
        while(hi>last && hi>lo){
          const prev=last+Math.floor((hi-last-1)/6)*6;
          if(pairIntersects(prev,hi))break;
          hi=prev;
        }
      }
      if(hi<=lo)g.setDrawRange(0,0);
      else g.setDrawRange(lo,hi-lo);
    };
    mesh.onAfterRender=()=>g.setDrawRange(0,Infinity);
  }
  function finish(){
    streetSigns();rodeoMarker();rodeoUtilities();annyeongPlaza();furniture();
    for(const [key,b] of chunks){
      const mesh=new T.Mesh(geom(b),material);mesh.name="district-buildings-"+key;
      // Opaque street walls fill depth before the much larger campus scene behind them.
      mesh.renderOrder=-2;
      mesh.castShadow=mesh.receiveShadow=K.renderer.shadowMap.enabled;
      const far=new T.Mesh(geom(b.far),material);
      clipStreetRuns(mesh,48);
      clipStreetRuns(far,16);
      far.receiveShadow=mesh.receiveShadow;far.renderOrder=mesh.renderOrder;
      const sector=new T.LOD(),center=mesh.geometry.boundingSphere.center;
      sector.position.copy(center);mesh.position.copy(center).negate();far.position.copy(mesh.position);
      sector.name=mesh.name;
      sector.addLevel(mesh,0);
      sector.addLevel(far,mesh.geometry.boundingSphere.radius+(K.tier==="high"?300:K.tier==="low"?72:205),.08);
      K.scene.add(sector);meshes.push(mesh);
    }
    const firstSign=meshes.length;
    signage();K.scene.add(...meshes.slice(firstSign));return meshes;
  }
  // Reuse the lit interior sheet behind custom district shop windows. The
  // backing wall remains in the building mesh when the near LOD drops out.
  function display([a,b,c,d],name,tint) {
    const bucket=chunk(a[0],a[2]);
    const length=Math.hypot(b[0]-a[0],b[2]-a[2]);
    quad(bucket,a,b,c,d,interior(name),tint,Math.max(1,Math.round(length/4.5)));
  }
  return {add,finish,display,apron};
};
// The atlas and the instanced sash renderer read the same survey classes.
window.KaistDistrictBuildings.glassColors=Object.freeze(["#849399","#7596a0","#819a8e","#9f908c","#9296a2"]);
