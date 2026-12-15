// Reconstructed inspection poses only. The archived report rounded angles;
// never mix these with the paired photo measurements or the 19 map views.
// node tools/streetview/auxiliary-views.cjs > /tmp/aux.json
// Set NAVER_VIEWS=/tmp/aux.json STILL=1 GFX=high for district-survey-views.js.
const rad = Math.PI / 180;
const hallBearing = 69.490;
const poses = [
  // Nongdae stations 12 and 11, Eoeun-ro 48 station 9 (zero based).
  ["gung", "99e0ecdc-239d-46f2-9a00-85344c6da5b3", "농대로 9", -688.1, 949.4, 2.5, 288.869, -4.045, 57.68],
  ["gung", 1531059559, "농대로 10", -692.3, 940.4, 2.5, 106.680, -3.647, 55],
  ["eoeun", 484476107, "어은로48번길 20", -265.5, 763, 2.5, 86.298, -5.830, 66.50],
  // 19.1 m back from the auditorium facade midpoint along its normal.
  ["eoeun", 663363275, "다목적강당", -752.75 - 19.1 * Math.sin(hallBearing * rad),
    521.85 + 19.1 * Math.cos(hallBearing * rad), 1.62, hallBearing, 6, 91]
];
const shots = poses.map(([district, osm, road, x, z, eye, bearing, pitch, horizontalFov]) => ({
  name: "aux-" + osm, district, osm, road, x, z, eye, bearing, pitch, horizontalFov,
  fov: 2 * Math.atan(Math.tan(horizontalFov * rad / 2) * 9 / 16) / rad,
  fovAxis: "vertical", kind: "map-estimate", eyeEstimated: true,
  panoId: null, excludeFromVerifiedComparison: true
}));
module.exports = shots;
if (require.main === module) console.log(JSON.stringify({shots}));
