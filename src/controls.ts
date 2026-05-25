import { state, AppState } from './state.js';
import { getSunInfo } from './sun.js';

type RefreshCallback = () => void;

function getInput(id: string): HTMLInputElement {
  return document.getElementById(id) as HTMLInputElement;
}

function syncPair(
  rangeId: string,
  valId: string,
  get: () => number,
  set: (v: number) => void,
  onRefresh: () => void,
): void {
  const range = getInput(rangeId);
  const val   = getInput(valId);
  const init  = get();
  range.value = String(init);
  val.value   = String(init);

  range.addEventListener('input', () => {
    const v = parseFloat(range.value);
    val.value = String(v);
    set(v);
    onRefresh();
  });

  val.addEventListener('input', () => {
    const v = parseFloat(val.value);
    if (isNaN(v)) return;
    range.value = String(v);
    set(v);
    onRefresh();
  });
}

export function initControls(onRefresh: RefreshCallback): void {
  syncPair('lat-range', 'lat-val', () => state.latitude,  v => { state.latitude  = v; }, onRefresh);
  syncPair('lng-range', 'lng-val', () => state.longitude, v => { state.longitude = v; }, onRefresh);

  // Date
  const now = state.date;
  getInput('date').value = now.toISOString().split('T')[0];
  getInput('date').addEventListener('input', () => syncDateTime(onRefresh));

  // Time: range (0–1439 min) paired with <input type="time">
  const timeRange = getInput('time-range');
  const timeVal   = getInput('time-val');
  const initMins  = now.getHours() * 60 + now.getMinutes();
  timeRange.value = String(initMins);
  timeVal.value   = minsToTimeStr(initMins);
  timeRange.addEventListener('input', () => {
    timeVal.value = minsToTimeStr(parseInt(timeRange.value, 10));
    syncDateTime(onRefresh);
  });
  timeVal.addEventListener('input', () => {
    const mins = timeStrToMins(timeVal.value);
    if (!isNaN(mins)) {
      timeRange.value = String(mins);
      syncDateTime(onRefresh);
    }
  });

  // Structure size
  syncPair('cloth-width-range', 'cloth-width-val', () => state.clothWidth,  v => { state.clothWidth  = Math.max(1, v); }, onRefresh);
  syncPair('cloth-depth-range', 'cloth-depth-val', () => state.clothDepth, v => { state.clothDepth = Math.max(1, v); }, onRefresh);

  // Column + attachment heights with mutual clamping
  for (let i = 0; i < 4; i++) {
    const colRange = getInput(`col-${i}-range`);
    const colVal   = getInput(`col-${i}-val`);
    const attRange = getInput(`att-${i}-range`);
    const attVal   = getInput(`att-${i}-val`);

    colRange.value = String(state.columns[i].height);
    colVal.value   = String(state.columns[i].height);
    attRange.value = String(state.attachments[i].height);
    attVal.value   = String(state.attachments[i].height);

    const setCol = (raw: number) => {
      const v = Math.max(0.5, raw);
      state.columns[i].height = v;
      colRange.value = String(v);
      colVal.value   = String(v);
      if (state.attachments[i].height > v) {
        state.attachments[i].height = v;
        attRange.value = String(v);
        attVal.value   = String(v);
      }
      onRefresh();
    };

    const setAtt = (raw: number) => {
      const v = Math.min(state.columns[i].height, Math.max(0.5, raw));
      state.attachments[i].height = v;
      attRange.value = String(v);
      attVal.value   = String(v);
      onRefresh();
    };

    colRange.addEventListener('input', () => setCol(parseFloat(colRange.value)));
    colVal.addEventListener('input',   () => { const v = parseFloat(colVal.value);   if (!isNaN(v)) setCol(v); });
    attRange.addEventListener('input', () => setAtt(parseFloat(attRange.value)));
    attVal.addEventListener('input',   () => { const v = parseFloat(attVal.value);   if (!isNaN(v)) setAtt(v); });
  }

  // Construction position
  syncPair('pos-x-range', 'pos-x-val', () => state.positionX,   v => { state.positionX   = v; }, onRefresh);
  syncPair('pos-z-range', 'pos-z-val', () => state.positionZ,   v => { state.positionZ   = v; }, onRefresh);

  // Rotation
  syncPair('rotation-range', 'rotation-val', () => state.rotationDeg, v => { state.rotationDeg = Math.round(v); }, onRefresh);

  // Measurements toggle
  const measToggle = getInput('show-measurements');
  measToggle.checked = state.showMeasurements;
  measToggle.addEventListener('change', () => {
    state.showMeasurements = measToggle.checked;
    onRefresh();
  });
}

function minsToTimeStr(totalMins: number): string {
  const hh = String(Math.floor(totalMins / 60)).padStart(2, '0');
  const mm = String(totalMins % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function timeStrToMins(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + (m || 0);
}

function syncDateTime(onRefresh: RefreshCallback): void {
  const d    = (document.getElementById('date')     as HTMLInputElement).value;
  const time = (document.getElementById('time-val') as HTMLInputElement).value;
  if (!d || !time) return;
  state.date = new Date(`${d}T${time}:00`);
  onRefresh();
}

export function updateSunReadout(appState: AppState): void {
  const info = getSunInfo(appState);
  document.getElementById('sun-altitude')!.textContent = info.altitudeDeg.toFixed(1) + '°';
  document.getElementById('sun-azimuth')!.textContent  = info.azimuthDeg.toFixed(1) + '°';
  const warnEl = document.getElementById('below-horizon-warning') as HTMLElement;
  warnEl.hidden = info.aboveHorizon;
}
