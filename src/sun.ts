import * as THREE from 'three';
import SunCalc from 'suncalc';
import { AppState } from './state.js';

export interface SunContext {
  light: THREE.DirectionalLight;
}

const LIGHT_DISTANCE = 80;

export function createSunLight(scene: THREE.Scene): SunContext {
  const light = new THREE.DirectionalLight(0xfff5e0, 1.8);

  light.castShadow = true;
  light.shadow.mapSize.width = 2048;
  light.shadow.mapSize.height = 2048;

  const frustum = 25;
  light.shadow.camera.left   = -frustum;
  light.shadow.camera.right  =  frustum;
  light.shadow.camera.top    =  frustum;
  light.shadow.camera.bottom = -frustum;
  light.shadow.camera.near   = 1;
  light.shadow.camera.far    = 200;
  light.shadow.bias = -0.001;

  scene.add(light.target);
  scene.add(light);

  return { light };
}

export function updateSunPosition(ctx: SunContext, state: AppState): boolean {
  const sunPos = SunCalc.getPosition(state.date, state.latitude, state.longitude);
  const aboveHorizon = sunPos.altitude > 0;

  ctx.light.target.position.set(0, 0, 0);

  if (aboveHorizon) {
    const { altitude, azimuth } = sunPos;
    ctx.light.position.set(
      -Math.sin(azimuth) * Math.cos(altitude) * LIGHT_DISTANCE,
       Math.sin(altitude)                      * LIGHT_DISTANCE,
       Math.cos(azimuth) * Math.cos(altitude)  * LIGHT_DISTANCE,
    );
    ctx.light.visible = true;
  } else {
    ctx.light.visible = false;
  }

  return aboveHorizon;
}

export function getSunInfo(state: AppState): { altitudeDeg: number; azimuthDeg: number; aboveHorizon: boolean } {
  const sunPos = SunCalc.getPosition(state.date, state.latitude, state.longitude);
  const compassBearing = ((sunPos.azimuth * 180 / Math.PI) + 180 + 360) % 360;
  return {
    altitudeDeg: sunPos.altitude * 180 / Math.PI,
    azimuthDeg: compassBearing,
    aboveHorizon: sunPos.altitude > 0,
  };
}
