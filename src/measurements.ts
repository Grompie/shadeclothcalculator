import * as THREE from 'three';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { AppState } from './state.js';
import { getColumnPositions } from './columns.js';

const CORNER_NAMES = ['SW', 'SE', 'NW', 'NE'] as const;

function makeLabel(parent: THREE.Object3D): { obj: CSS2DObject; el: HTMLDivElement } {
  const el = document.createElement('div');
  el.className = 'measurement-label';
  const obj = new CSS2DObject(el);
  parent.add(obj);
  return { obj, el };
}

export interface MeasurementObjects {
  group: THREE.Group;
  columnLabels: Array<{ obj: CSS2DObject; el: HTMLDivElement }>;
  widthLabel:   { obj: CSS2DObject; el: HTMLDivElement };
  depthLabel:   { obj: CSS2DObject; el: HTMLDivElement };
}

export function createMeasurements(parent: THREE.Object3D): MeasurementObjects {
  const group = new THREE.Group();
  parent.add(group);

  const columnLabels = [0, 1, 2, 3].map(() => makeLabel(group));
  const widthLabel   = makeLabel(group);
  const depthLabel   = makeLabel(group);

  return { group, columnLabels, widthLabel, depthLabel };
}

export function updateMeasurements(objects: MeasurementObjects, state: AppState): void {
  const positions = getColumnPositions(state);
  const hw = state.clothWidth / 2;
  const hd = state.clothDepth / 2;

  for (let i = 0; i < 4; i++) {
    const [x, z] = positions[i];
    const colH = state.columns[i].height;
    const attH = state.attachments[i].height;
    objects.columnLabels[i].el.textContent =
      `${CORNER_NAMES[i]}  col: ${colH.toFixed(1)} m  att: ${attH.toFixed(1)} m`;
    objects.columnLabels[i].obj.position.set(x, colH + 0.35, z);
  }

  // Width label — above north cloth edge, centred
  const nAvg = (state.attachments[2].height + state.attachments[3].height) / 2;
  objects.widthLabel.el.textContent = `W: ${state.clothWidth.toFixed(1)} m`;
  objects.widthLabel.obj.position.set(0, nAvg + 0.35, -hd - 0.25);

  // Depth label — above east cloth edge, centred
  const eAvg = (state.attachments[1].height + state.attachments[3].height) / 2;
  objects.depthLabel.el.textContent = `D: ${state.clothDepth.toFixed(1)} m`;
  objects.depthLabel.obj.position.set(hw + 0.25, eAvg + 0.35, 0);
}

export function setMeasurementsVisible(objects: MeasurementObjects, visible: boolean): void {
  objects.group.visible = visible;
}
