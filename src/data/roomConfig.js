/**
 * Centralized spatial layout, dimensions (in meters), collision boxes,
 * and luxury studio palette for the FUTUREVERSE 3D Developer Studio.
 */

export const ROOM_DIMENSIONS = {
  width: 6.4,
  depth: 6.4,
  height: 3.2,
  wallThickness: 0.16,
};

export const DESK_CONFIG = {
  position: [0, 0, -2.25],
  width: 2.52,
  depth: 0.92,
  height: 0.75,
  topThickness: 0.048,
};

export const CHAIR_CONFIG = {
  position: [0.0, 0, -1.48],
  rotationY: 0,
};

export const ROOM_PALETTE = {
  wallDark: '#161c2e',
  wallPanel: '#1d263d',
  ceilingDark: '#111626',
  floorBase: '#121827',
  trimDark: '#0b0f1a',
  metalDark: '#1e263b',
  metalBrushed: '#64748b',
  cyanAccent: '#00d4ff',
  purpleAccent: '#8b5cf6',
  warmTaskLight: '#e0f2fe',
};
