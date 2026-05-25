export interface ColumnState {
  height: number;
}

export interface AttachmentState {
  height: number;
}

export interface AppState {
  // Column ordering: 0=SW, 1=SE, 2=NW, 3=NE
  columns: [ColumnState, ColumnState, ColumnState, ColumnState];
  attachments: [AttachmentState, AttachmentState, AttachmentState, AttachmentState];
  clothWidth: number;
  clothDepth: number;
  latitude: number;
  longitude: number;
  date: Date;
  positionX: number;
  positionZ: number;
  showMeasurements: boolean;
  rotationDeg: number;
}

type Listener = () => void;

const listeners: Listener[] = [];

export const state: AppState = {
  columns: [{ height: 3.0 }, { height: 3.0 }, { height: 3.0 }, { height: 3.0 }],
  attachments: [{ height: 2.0 }, { height: 2.0 }, { height: 2.0 }, { height: 2.0 }],
  clothWidth: 4.0,
  clothDepth: 4.0,
  latitude: 50.88426,
  longitude: 3.34976,
  date: new Date(),
  positionX: 0,
  positionZ: 0,
  showMeasurements: false,
  rotationDeg: 25,
};

export function subscribe(fn: Listener): () => void {
  listeners.push(fn);
  return () => listeners.splice(listeners.indexOf(fn), 1);
}

export function notifyChange(): void {
  for (const fn of listeners) fn();
}
