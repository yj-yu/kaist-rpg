/* campus-prop-collision.js: 단단한 캠퍼스 소품을 걸어서 통과하지 못하게 한다.
   KaistProps.solid로 K.buildingAt의 보행 판정(pedestrian=true)에만 상자를 더한다. 차량과 소품 배치 판정은 그대로다.
   대상: 벤치, 휴지통과 분리수거함, 자판기, 파라솔 탁자(탁자만, 의자 자리는 지나감), 화분, 소화전, 볼라드,
   안내 기둥, 안내도 게시판, 버스 쉼터 뒷벽과 옆벽, 택배 상자. 자전거, 킥보드, 축제 천막은 넣지 않는다.
   쉼터와 안내도는 첫 프레임에 생기므로 그 뒤에 한 번 더 넣는다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const P = window.KaistProps;
  if (!P || !P.solid) return;
  // 로컬 (ox, oz)만큼 떨어진 상자
  const at = (it, hw, hd, ox = 0, oz = 0) => {
    const c = Math.cos(it.yaw || 0), s = Math.sin(it.yaw || 0);
    return { x: it.x + ox * c + oz * s, z: it.z - ox * s + oz * c, yaw: it.yaw || 0, hw, hd };
  };
  const boxes = [];
  const SF = K.streetFurniture && K.streetFurniture.list;
  if (SF) {
    for (const b of SF.benches) boxes.push(at(b, .95, .3, 0, -.04));
    for (const b of SF.bins) { const r = .26 * (b.scale || 1); boxes.push(at(b, r, r)); }
    for (const s of SF.signs) boxes.push(at(s, .07, .07));
  }
  const CT = K.cafeTerraces && K.cafeTerraces.list;
  if (CT) {
    for (const m of CT.machines) boxes.push(at(m, .46, .37));
    for (const t of CT.tables) boxes.push(at(t, .4, .4));
  }
  for (const p of (K.entrancePlanters && K.entrancePlanters.list) || []) boxes.push(at(p, .48, .48));
  const RF = K.roadFixtures && K.roadFixtures.list;
  if (RF) {
    for (const h of RF.hydrants) boxes.push(at(h, .17, .17));
    for (const b of RF.bollards) boxes.push(at(b, .09, .09));
  }
  for (const p of (K.signposts && K.signposts.posts) || []) boxes.push(at(p, .07, .07));
  for (const p of (K.scootersParcels && K.scootersParcels.list.parcels) || []) boxes.push(at(p, .5, .45, .25, .2));
  P.solid(K, boxes);
  let late = false, count = boxes.length;
  K.onFrame(() => {
    if (late || !(K.busShelters || performance.now() > 20000) || !(K.mapBoards || performance.now() > 20000)) return;
    late = true;
    const more = [];
    for (const s of (K.busShelters && K.busShelters.sites) || []) {
      more.push(at(s, 1.82, .07, 0, -.63));
      more.push(at(s, .05, .6, -1.76, -.05));
      more.push(at(s, .06, .35, 1.76, -.1));
    }
    for (const b of (K.mapBoards && K.mapBoards.sites) || []) more.push(at(b, .85, .08));
    P.solid(K, more);
    count += more.length;
  });
  K.propCollision = { get boxes() { return count; } };
});
