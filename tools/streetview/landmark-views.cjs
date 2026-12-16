// Fixed game inspection poses. These are not calibrated photo references.
module.exports=[
  ["daehak",-925,1059,-923,1037,1.75,6,45],
  ["daehak-angle",-950,1055,-925,1037,2,5.5,33],
  ["office",-399,908,-422,862,3,14,42],
  ["law",-1496,-704,-1462,-753,7,18,39],
  ["primary",-655,594,-672,548,3,8,31],
  ["middle",-710,482,-724,446,7,7,37]
].map(([name,x,z,tx,tz,eye,h,fov])=>({name,x,z,eye,fov,
  bearing:Math.atan2(tx-x,z-tz)*180/Math.PI,pitch:Math.atan2(h-eye,Math.hypot(tx-x,tz-z))*180/Math.PI}));
