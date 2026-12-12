// The big map and the rotating minimap share a destination in world coordinates.
window.KaistWayfinding = function (K, entrances) {
  "use strict";
  let manual = null;
  let story = null;

  function destination(building, point, label) {
    if (!point || !point.every(Number.isFinite)) return null;
    const atCenter = building && point[0] === building.c[0] && point[1] === building.c[1];
    const entry = atCenter && entrances.get(building.b);
    const door = window.KaistWayfinding.doorPoint(entry);
    if (door) point = door;
    return {point, building, label, area: !!atCenter && !door};
  }

  function updateStory() {
    const active = K.campusStories?.status().active;
    if (!active) {
      story = null;
      return;
    }
    const game = active.game && K.arcade?.game(active.game);
    story = destination(game?.building || active.building, game?.point || active.building.c, game?.location || active.location);
  }

  function current() {
    return manual || story;
  }

  function pin(target, {resumeStory = true} = {}) {
    // Selecting the active objective also resumes tracking its later steps.
    const samePoint = story && target && target.point[0] === story.point[0] && target.point[1] === story.point[1];
    manual = samePoint && resumeStory ? null : target;
  }

  function distance(target, pos) {
    if (target.area) return K.distToBuilding(target.building, pos.x, pos.z);
    return Math.hypot(target.point[0] - pos.x, target.point[1] - pos.z);
  }

  function draw(g, pos, scale, radius) {
    const target = current();
    if (!target) return;
    const dx = target.point[0] - pos.x, dz = target.point[1] - pos.z;
    const d = Math.hypot(dx, dz), edge = radius * scale - 10;
    const outside = d * scale > edge;
    const factor = outside ? edge / d : scale;
    g.save();
    g.translate(dx * factor, dz * factor);
    g.rotate(Math.atan2(dz, dx));
    g.fillStyle = "#c51360";
    g.strokeStyle = "#fff";
    g.lineWidth = 2;
    g.beginPath();
    if (outside) {
      g.moveTo(7, 0);
      g.lineTo(-4, 5);
      g.lineTo(-4, -5);
      g.closePath();
    } else {
      g.arc(0, 0, 5, 0, Math.PI * 2);
    }
    g.fill();
    g.stroke();
    g.restore();
  }

  updateStory();
  K.on("campusStory", updateStory);
  (K.miniHooks ||= []).push(draw);
  return {destination, current, distance, pin, clear() { manual = null; }, get manual() { return manual; }};
};

// Physical signposts and map pins point to the same opening in the façade.
window.KaistWayfinding.doorPoint = function (entry) {
  const door = entry?.openings?.[0];
  return door ? [entry.x + entry.nz * door.x, entry.z - entry.nx * door.x] : null;
};
