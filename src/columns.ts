import * as THREE from 'three';
import { AppState } from './state.js';

// Column ordering: 0=SW, 1=SE, 2=NW, 3=NE
export function getColumnPositions(state: AppState): [number, number][] {
  const hw = state.clothWidth / 2;
  const hd = state.clothDepth / 2;
  return [
    [-hw, +hd],  // SW
    [+hw, +hd],  // SE
    [-hw, -hd],  // NW
    [+hw, -hd],  // NE
  ];
}

export interface ColumnMeshes {
  group: THREE.Group;
  meshes: [THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh];
}

export function createColumns(parent: THREE.Object3D): ColumnMeshes {
  const material = new THREE.MeshStandardMaterial({ color: 0x888888 });
  const group = new THREE.Group();
  const meshes = [] as unknown as [THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh];

  for (let i = 0; i < 4; i++) {
    const geo = new THREE.BoxGeometry(0.1, 1, 0.1);
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    meshes[i] = mesh;
    group.add(mesh);
  }

  parent.add(group);
  return { group, meshes };
}

export function updateColumns(columnMeshes: ColumnMeshes, state: AppState): void {
  const positions = getColumnPositions(state);

  for (let i = 0; i < 4; i++) {
    const mesh = columnMeshes.meshes[i];
    const height = state.columns[i].height;
    const [x, z] = positions[i];

    mesh.geometry.dispose();
    mesh.geometry = new THREE.BoxGeometry(0.1, height, 0.1);
    mesh.position.set(x, height / 2, z);
  }
}
