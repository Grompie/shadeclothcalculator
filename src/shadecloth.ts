import * as THREE from 'three';
import { AppState } from './state.js';
import { getColumnPositions } from './columns.js';

const SEGMENTS = 20;

function bilinearInterp(
  h00: number, h10: number,
  h01: number, h11: number,
  u: number, v: number
): number {
  return h00 * (1 - u) * (1 - v)
       + h10 * u        * (1 - v)
       + h01 * (1 - u)  * v
       + h11 * u        * v;
}

function buildClothGeometry(state: AppState): THREE.BufferGeometry {
  // h00=NW(idx2), h10=NE(idx3), h01=SW(idx0), h11=SE(idx1)
  const h00 = state.attachments[2].height;
  const h10 = state.attachments[3].height;
  const h01 = state.attachments[0].height;
  const h11 = state.attachments[1].height;

  const hw = state.clothWidth / 2;
  const hd = state.clothDepth / 2;
  const S = SEGMENTS;
  const vertexCount = (S + 1) * (S + 1);

  const positions = new Float32Array(vertexCount * 3);

  for (let j = 0; j <= S; j++) {
    for (let i = 0; i <= S; i++) {
      const u = i / S;
      const v = j / S;
      const x = -hw + u * state.clothWidth;
      const z = -hd + v * state.clothDepth;
      const y = bilinearInterp(h00, h10, h01, h11, u, v);
      const idx = (j * (S + 1) + i) * 3;
      positions[idx]     = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;
    }
  }

  const indices: number[] = [];
  for (let j = 0; j < S; j++) {
    for (let i = 0; i < S; i++) {
      const a = j * (S + 1) + i;
      const b = a + 1;
      const c = a + (S + 1);
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface ClothObjects {
  mesh: THREE.Mesh;
  ropes: [THREE.Line, THREE.Line, THREE.Line, THREE.Line];
}

export function createCloth(parent: THREE.Object3D, state: AppState): ClothObjects {
  const material = new THREE.MeshStandardMaterial({
    color: 0x2d5a27,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
    shadowSide: THREE.FrontSide,
  });

  const geo = buildClothGeometry(state);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  parent.add(mesh);

  const ropeMaterial = new THREE.LineBasicMaterial({ color: 0x444444 });
  const ropes = [] as unknown as [THREE.Line, THREE.Line, THREE.Line, THREE.Line];
  for (let i = 0; i < 4; i++) {
    const ropeGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 0),
    ]);
    const line = new THREE.Line(ropeGeo, ropeMaterial);
    parent.add(line);
    ropes[i] = line;
  }

  return { mesh, ropes };
}

export function updateCloth(objects: ClothObjects, state: AppState): void {
  objects.mesh.geometry.dispose();
  objects.mesh.geometry = buildClothGeometry(state);

  const positions = getColumnPositions(state);
  for (let i = 0; i < 4; i++) {
    const [x, z] = positions[i];
    const colTop = state.columns[i].height;
    const attachY = state.attachments[i].height;
    const pts = objects.ropes[i].geometry.attributes['position'] as THREE.BufferAttribute;
    pts.setXYZ(0, x, colTop, z);
    pts.setXYZ(1, x, attachY, z);
    pts.needsUpdate = true;
  }
}
