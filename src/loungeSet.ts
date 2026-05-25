import * as THREE from 'three';

export function createLoungeSet(parent: THREE.Object3D): THREE.Group {
  const group = new THREE.Group();

  const fabric  = new THREE.MeshStandardMaterial({ color: 0xb8a898 });
  const cushion = new THREE.MeshStandardMaterial({ color: 0xd4c4b0 });
  const wood    = new THREE.MeshStandardMaterial({ color: 0x4a3728 });

  function box(mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Layout (top-down view, origin at center of 2.4×2.4m footprint):
  //   North wall at z = -1.2, South at z = +1.2
  //   West wall  at x = -1.2, East  at x = +1.2
  //
  //   ┌──────────────────┐  z=-1.2 (north)
  //   │  long section    │  seat depth 0.75 → front edge z=-0.45
  //   │           ┌──────┤
  //   │  (open)   │short │  x=+0.45 is west edge of short section
  //   │  coffee   │ sect.│
  //   │  table    │      │
  //   │  ·        └──────┘  z=+1.15 (south arm)
  //   x=-1.2  x=+0.45  x=+1.2

  // --- Long section (north wall, full width) ---
  box(fabric,  2.40, 0.45, 0.75,  0.000, 0.225, -0.825); // seat base
  box(cushion, 2.10, 0.15, 0.60,  0.000, 0.525, -0.825); // seat cushions
  box(fabric,  2.40, 0.75, 0.15,  0.000, 0.825, -1.125); // back rest
  box(cushion, 2.10, 0.55, 0.08,  0.000, 0.700, -1.045); // back cushions
  box(fabric,  0.10, 0.55, 0.75, -1.150, 0.275, -0.825); // west arm

  // --- Short section (east wall, south of long section) ---
  // seat: x=+0.45 to +1.2 (width 0.75), z=-0.45 to +1.10 (depth 1.55)
  box(fabric,  0.75, 0.45, 1.55,  0.825, 0.225,  0.325); // seat base
  box(cushion, 0.60, 0.15, 1.30,  0.825, 0.525,  0.325); // seat cushions
  box(fabric,  0.15, 0.75, 1.55,  1.125, 0.825,  0.325); // back rest
  box(cushion, 0.08, 0.55, 1.30,  1.045, 0.700,  0.325); // back cushions
  box(fabric,  0.75, 0.55, 0.10,  0.825, 0.275,  1.150); // south arm

  // --- Coffee table (in the open SW quadrant) ---
  const tx = -0.25, tz = 0.10;
  box(wood, 0.85, 0.05, 0.60, tx, 0.420, tz);            // table top
  for (const [lx, lz] of [[-0.36, -0.25], [0.36, -0.25], [-0.36, 0.25], [0.36, 0.25]] as [number, number][]) {
    box(wood, 0.06, 0.38, 0.06, tx + lx, 0.190, tz + lz); // legs
  }

  parent.add(group);
  return group;
}
