import { state, AppState } from './state.js';
import { getSunInfo } from './sun.js';

type RefreshCallback = () => void;

function getInput(id: string): HTMLInputElement {
  return document.getElementById(id) as HTMLInputElement;
}

function updateTimeDisplay(totalMinutes: number): void {
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  document.getElementById('time-display')!.textContent = `${hh}:${mm}`;
}

export function initControls(onRefresh: RefreshCallback): void {
  getInput('lat').value = String(state.latitude);
  getInput('lng').value = String(state.longitude);

  getInput('lat').addEventListener('input', e => {
    state.latitude = parseFloat((e.target as HTMLInputElement).value) || 0;
    onRefresh();
  });
  getInput('lng').addEventListener('input', e => {
    state.longitude = parseFloat((e.target as HTMLInputElement).value) || 0;
    onRefresh();
  });

  const now = state.date;
  getInput('date').value = now.toISOString().split('T')[0];

  const totalMinutes = now.getHours() * 60 + now.getMinutes();
  getInput('time').value = String(totalMinutes);
  updateTimeDisplay(totalMinutes);

  const syncDateTime = () => {
    const d = getInput('date').value;
    const mins = parseInt(getInput('time').value, 10);
    updateTimeDisplay(mins);
    const hh = String(Math.floor(mins / 60)).padStart(2, '0');
    const mm = String(mins % 60).padStart(2, '0');
    state.date = new Date(`${d}T${hh}:${mm}:00`);
    onRefresh();
  };
  getInput('date').addEventListener('input', syncDateTime);
  getInput('time').addEventListener('input', syncDateTime);

  getInput('cloth-width').value = String(state.clothWidth);
  getInput('cloth-depth').value = String(state.clothDepth);
  document.getElementById('cloth-width-display')!.textContent = state.clothWidth + ' m';
  document.getElementById('cloth-depth-display')!.textContent = state.clothDepth + ' m';

  getInput('cloth-width').addEventListener('input', e => {
    state.clothWidth = Math.max(1, parseFloat((e.target as HTMLInputElement).value) || 4);
    document.getElementById('cloth-width-display')!.textContent = state.clothWidth + ' m';
    onRefresh();
  });
  getInput('cloth-depth').addEventListener('input', e => {
    state.clothDepth = Math.max(1, parseFloat((e.target as HTMLInputElement).value) || 4);
    document.getElementById('cloth-depth-display')!.textContent = state.clothDepth + ' m';
    onRefresh();
  });

  for (let i = 0; i < 4; i++) {
    getInput(`col-${i}`).value = String(state.columns[i].height);
    getInput(`att-${i}`).value = String(state.attachments[i].height);

    getInput(`col-${i}`).addEventListener('input', e => {
      const val = Math.max(0.5, parseFloat((e.target as HTMLInputElement).value) || 3);
      state.columns[i].height = val;
      if (state.attachments[i].height > val) {
        state.attachments[i].height = val;
        getInput(`att-${i}`).value = String(val);
      }
      onRefresh();
    });

    getInput(`att-${i}`).addEventListener('input', e => {
      const col = state.columns[i].height;
      const val = Math.min(col, Math.max(0.5, parseFloat((e.target as HTMLInputElement).value) || 3));
      state.attachments[i].height = val;
      onRefresh();
    });
  }

  // Position sliders
  const posXSlider = getInput('pos-x');
  const posZSlider = getInput('pos-z');
  posXSlider.value = String(state.positionX);
  posZSlider.value = String(state.positionZ);
  updatePositionDisplay();

  posXSlider.addEventListener('input', () => {
    state.positionX = parseFloat(posXSlider.value);
    updatePositionDisplay();
    onRefresh();
  });
  posZSlider.addEventListener('input', () => {
    state.positionZ = parseFloat(posZSlider.value);
    updatePositionDisplay();
    onRefresh();
  });

  // Measurements toggle
  const measToggle = getInput('show-measurements');
  measToggle.checked = state.showMeasurements;
  measToggle.addEventListener('change', () => {
    state.showMeasurements = measToggle.checked;
    onRefresh();
  });

  // Rotation slider
  const rotSlider = getInput('rotation');
  rotSlider.value = String(state.rotationDeg);
  updateRotationDisplay();
  rotSlider.addEventListener('input', () => {
    state.rotationDeg = parseInt(rotSlider.value, 10);
    updateRotationDisplay();
    onRefresh();
  });
}

function updatePositionDisplay(): void {
  const x = parseFloat((document.getElementById('pos-x') as HTMLInputElement).value);
  const z = parseFloat((document.getElementById('pos-z') as HTMLInputElement).value);
  document.getElementById('pos-x-display')!.textContent = (x >= 0 ? '+' : '') + x.toFixed(1) + ' m';
  document.getElementById('pos-z-display')!.textContent = (z >= 0 ? '+' : '') + z.toFixed(1) + ' m';
}

function updateRotationDisplay(): void {
  const deg = parseInt((document.getElementById('rotation') as HTMLInputElement).value, 10);
  document.getElementById('rotation-display')!.textContent = deg + '°';
}

export function updateSunReadout(appState: AppState): void {
  const info = getSunInfo(appState);
  document.getElementById('sun-altitude')!.textContent = info.altitudeDeg.toFixed(1) + '°';
  document.getElementById('sun-azimuth')!.textContent  = info.azimuthDeg.toFixed(1) + '°';
  const warnEl = document.getElementById('below-horizon-warning') as HTMLElement;
  warnEl.hidden = info.aboveHorizon;
}
