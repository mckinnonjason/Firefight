export const yard = {halfWidth: 20, halfDepth: 16, margin: .9}
export const player = {
  walk: 5, jog: 8.5, sensitivity: .002, dragGain: 3, pitchLimit: 1.49,
  jumpSpeed: 5.6, gravity: 18, keyboardLookSpeed: 2.1,
  spawn: [-10, 1.75, 9] as const, yaw: -.09, pitch: .12, aimPitch: -.054, maxDelta: .05
}
export const graphics = {fov: 63, near: .05, far: 220, pixelRatio: 1.5, shadowSize: 2048}
export const qualityLevels = [
  {scale:.75,shadows:false},
  {scale:1,shadows:true},
  {scale:graphics.pixelRatio,shadows:true}
]

export const roofs = [
  {left:-13,right:12.15,front:-15,back:-26,top:8.3},
  {left:12.15,right:19.85,front:-15.5,back:-24.5,top:15.475}
]
export const climbSpeed=4.6
export const drill={
  x:-9,z:-2,spacing:1.55,step:.1,spreadTime:6,cooling:1.15,wetTime:4,
  range:30,radius:1.32,flameHeight:3.6,reach:3.2,swingTime:.45
}
