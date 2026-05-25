import { initScene, startRenderLoop } from './scene.js';
import { createColumns, updateColumns } from './columns.js';
import { createCloth, updateCloth } from './shadecloth.js';
import { createSunLight, updateSunPosition } from './sun.js';
import { initControls, updateSunReadout } from './controls.js';
import { createLoungeSet } from './loungeSet.js';
import { createMeasurements, updateMeasurements, setMeasurementsVisible } from './measurements.js';
import { createCompass } from './compass.js';
import { state } from './state.js';
import * as THREE from 'three';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const { scene, camera, renderer, controls: orbitControls, labelRenderer } = initScene(canvas);

// Compass stays fixed in world space (not rotated)
createCompass(scene);

// Everything that rotates together lives in sceneRotationGroup
const sceneRotationGroup = new THREE.Group();
scene.add(sceneRotationGroup);

createLoungeSet(sceneRotationGroup);

// All construction objects live inside constructionGroup so position offset is one property
const constructionGroup = new THREE.Group();
sceneRotationGroup.add(constructionGroup);

const columnMeshes  = createColumns(constructionGroup);
const clothObjects  = createCloth(constructionGroup, state);
const measureObjs   = createMeasurements(constructionGroup);
const sunCtx        = createSunLight(scene);

function refresh(): void {
  sceneRotationGroup.rotation.y = -(state.rotationDeg * Math.PI / 180);
  constructionGroup.position.set(state.positionX, 0, state.positionZ);
  updateColumns(columnMeshes, state);
  updateCloth(clothObjects, state);
  updateMeasurements(measureObjs, state);
  setMeasurementsVisible(measureObjs, state.showMeasurements);
  updateSunPosition(sunCtx, state);
  updateSunReadout(state);
}

refresh();
initControls(refresh);
startRenderLoop({ scene, camera, renderer, controls: orbitControls, labelRenderer });
