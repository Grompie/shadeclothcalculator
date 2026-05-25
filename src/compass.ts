import * as THREE from 'three';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

export function createCompass(scene: THREE.Scene): void {
  const Y = 0.02;
  const R = 1.8;

  const mat = new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0.6, transparent: true });

  // Circle
  const segments = 64;
  const circlePoints: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    circlePoints.push(new THREE.Vector3(Math.sin(a) * R, Y, Math.cos(a) * R));
  }
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(circlePoints), mat));

  // Cross lines N–S and E–W
  const crossPoints = [
    new THREE.Vector3(0, Y, -R), new THREE.Vector3(0, Y, R),   // N–S
    new THREE.Vector3(-R, Y, 0), new THREE.Vector3(R, Y, 0),   // W–E
  ];
  const crossGeo = new THREE.BufferGeometry().setFromPoints(crossPoints);
  scene.add(new THREE.LineSegments(crossGeo, mat));

  // Cardinal labels
  const labels: [string, number, number][] = [
    ['N', 0, -(R + 0.35)],
    ['S', 0,  (R + 0.35)],
    ['E', R + 0.35, 0],
    ['W', -(R + 0.35), 0],
  ];

  for (const [text, x, z] of labels) {
    const el = document.createElement('div');
    el.className = text === 'N' ? 'compass-label compass-north' : 'compass-label';
    el.textContent = text;
    const obj = new CSS2DObject(el);
    obj.position.set(x, Y + 0.1, z);
    scene.add(obj);
  }
}
