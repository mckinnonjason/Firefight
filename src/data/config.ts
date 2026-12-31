export const yard = {halfWidth: 20, halfDepth: 16, margin: .9}
export const player = {
  walk: 4, jog: 7, sensitivity: .002, pitchLimit: 1.49,
  jumpSpeed: 5.6, gravity: 18, keyboardLookSpeed: 2.1,
  spawn: [-10, 1.75, 9] as const, yaw: -.09, pitch: .12, maxDelta: .05
}
export const graphics = {fov: 63, near: .05, far: 220, pixelRatio: 1.5, shadowSize: 2048}
