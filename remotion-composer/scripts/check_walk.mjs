// Checks every frame of a shot timeline for cards that slide against the way they face on screen (walking backward).
// Same rule as Film.drawActors, without rendering. Usage: node scripts/check_walk.mjs <bundled timeline.mjs> <frames>
import * as THREE from "three";
const [file, n] = process.argv.slice(2);
const { at } = await import(new URL(file, "file://" + process.cwd() + "/").href);
const cam = (c) => { const k = new THREE.PerspectiveCamera(c.fov, 1080 / 1920, 0.05, 1500); k.position.set(...c.pos); k.up.set(...(c.up || [0, 1, 0])); k.lookAt(...c.look); k.updateMatrixWorld(); return k; };
let bad = 0;
for (let f = 0; f < Number(n); f++) {
  const X = at(f);
  for (const S of [X.A, X.B].filter(Boolean)) {
    if (!S.next) continue;
    const c0 = cam(S.cam), c1 = cam(S.next.cam);
    for (const a of S.actors) {
      if (!a.move || !a.id || a.front) continue; // front-facing walkers may come toward the camera
      const b = S.next.actors.find((q) => q.id === a.id); if (!b) continue;
      const h = a.h || 2.25, p0 = new THREE.Vector3(a.x, a.y + h * 0.3, a.z).project(c0), p1 = new THREE.Vector3(b.x, b.y + h * 0.3, b.z).project(c1);
      const seen = (p) => p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05;
      if (!seen(p0) && !seen(p1)) continue;
      const right = new THREE.Vector3().setFromMatrixColumn(c0.matrixWorld, 0), q0 = new THREE.Vector3(a.x, a.y + h * 0.3, a.z).project(c0), q1 = new THREE.Vector3(a.x + a.move[0], a.y + h * 0.3 + a.move[1], a.z + a.move[2]).project(c0);
      // same rule as Film.faceMove: a side-on card must not move mostly toward or away from the camera
      { const mv = new THREE.Vector3(...a.move).setY(0), r = new THREE.Vector3().setFromMatrixColumn(c0.matrixWorld, 0).setY(0).normalize();
        if (mv.lengthSq() > 1e-10 && Math.abs(mv.normalize().dot(r)) < 0.34) { bad++; if (bad < 40) console.log(`frame ${f}: ${a.id} moves toward/away from the camera`); continue; } }
      const dir = (q1.x - q0.x < 0 ? -1 : 1) * (a.faces ?? 1), dx = p1.x - p0.x;
      if (dx * dir < -0.004) { bad++; if (bad < 40) console.log(`frame ${f} ${S === X.A ? "A" : "B"}: ${a.id} slides ${dx.toFixed(4)}`); }
    }
  }
}
console.log(bad ? `${bad} backward frames` : "all frames walk forward");
process.exit(bad ? 1 : 0);
