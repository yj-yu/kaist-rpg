// Build a self-contained WebGL edition using only checked-in public assets.
// Run from the project root. No raw street captures or API keys are read.
const fs=require('node:fs'),path=require('node:path');
const {shops}=require('./streetview/cap.js');
const {walkPanel}=require('./streetview/paired-views.cjs');
const file=process.argv[2];
if(!file)throw Error('Provide an unused output HTML path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const json=v=>JSON.stringify(v).replaceAll('<','\\u003c');
const scripts=['three.min','realism-district-kit','realism-hanbit','realism-eoeun','realism-gung-east',
  'realism-gung-west','facade-observations','campus-push-doors','campus-interiors','campus-realism',
  'content/ground/canopy','campus-road-data','campus-water','campus-grades','campus-surface-mesh',
  'campus-ground','district-road-survey','campus-roads','district-map','street-elevations','district-buildings',
  'district-daylight','district-photos','world','campus-planting','campus-props-kit','campus-road-fixtures',
  'district-street-props','district-alley-props','district-shopfronts','district-guard-fences'];
const assets={};
for(const name of ['ground/asphalt.jpg','ground/soil.jpg','ground/grass.jpg','facades/masonry.jpg',
    'districts/cover.png','districts/road-stencils.png','districts/street-materials.webp',
    ...['panes','office','daehak','primary','middle','law','clouds'].map(n=>'districts/photos/'+n+'.webp')]){
  const key='content/'+name;
  assets[key]='data:image/'+name.split('.').pop().replace('jpg','jpeg')+';base64,'+
    fs.readFileSync(path.join(__dirname,'..',key)).toString('base64');
}
const targets=shops(true);
const data={assets,base:JSON.parse(read('campus.json')),town:JSON.parse(read('content/districts/map.json')),
  parking:JSON.parse(read('content/ground/parking-rows.json')),views:walkPanel(targets).shots,
  credits:['docs/CREDITS.md','content/districts/photos/README.md','avatar-assets/LICENSE-THREE.txt'].map(read).join('\n\n')};
if(data.views.length!==19||targets.length!==1208)throw Error('Check comparison cameras and district scope');
// Append inspection views without changing the indices of the 19
// baseline viewpoints or adding them to the photo comparison sample.
const landmarks={
  daehak:['9bfacb73-8d92-4d0e-8243-5a5785a61205','대학로 155'],
  'daehak-angle':['9bfacb73-8d92-4d0e-8243-5a5785a61205','대학로 155 측면'],
  office:[481320999,'유성구청'],law:[585935651,'충남대 법학전문대학원'],
  primary:[1295345289,'대전어은초등학교'],middle:[663389323,'대전어은중학교']
};
for(const v of require('./streetview/landmark-views.cjs')){
  const [osm,road]=landmarks[v.name];
  const b=data.town.b.find(b=>b.osm===osm);
  if(!b)throw Error('Unmapped inspection view '+v.name);
  data.views.push({...v,osm,road,district:b.district?'gung':'eoeun',photoWall:true});
}
for(const v of require('./streetview/entrance-views.cjs')){
  const b=data.town.b.find(b=>b.osm===v.osm);
  if(!b?.door)throw Error('Missing mapped entrance '+v.name);
  data.views.push({...v,road:b.address||b.n||'주택 '+b.osm,
    district:b.district?'gung':'eoeun',entrance:true});
}
const pack=src=>'<script>'+src.replace(/<\/script/gi,'<\\/script')+'</script>';
let html=read('tools/streetview/walk.html');
const code=[pack('const walkData='+json(data))];
for(const name of scripts){
  let src=read(name+'.js');
  // Include the high-detail street tree crowns on desktop. Keep the
  // original low tier for small or mobile displays.
  if(name==='world')src=src.replace('MOBILE ? "low" : "mid"','MOBILE ? "low" : "high"');
  if(name==='campus-interiors')src=src.replace('new URL(document.currentScript.src)','new URL(location.href)');
  if(name==='campus-ground')src=src.replace('await fetch("content/ground/parking-rows.json")',
    'new Response(JSON.stringify(walkData.parking))').replace('"content/districts/cover.png"','walkData.assets["content/districts/cover.png"]');
  if(name==='district-buildings')src=src.replace('sheet.src="content/districts/street-materials.webp"','sheet.src=walkData.assets["content/districts/street-materials.webp"]');
  code.push(pack(src));
}
code.push(pack(read('tools/streetview/walk.js')));
fs.writeFileSync(file,html.replace('<!-- bundle -->',()=>code.join('\n')),{flag:'wx'});
