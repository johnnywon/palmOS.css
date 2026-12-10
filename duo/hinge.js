export const foldClip = (bend, camX, camZ, panel, hingeZ) => {
  const c = Math.cos(bend)
  const s = Math.sin(bend)
  const dz = panel.z - hingeZ
  const edge = c * panel.x + s * dz
  const depth = -s * panel.x + c * dz + hingeZ
  // Eye on the fold plane: the projection degenerates and `t` is infinite, so
  // take the limit - the edge covers the glass in the direction it leans.
  if (depth === camZ) return edge >= camX ? 1 : 0
  const t = (panel.z - camZ) / (depth - camZ)
  if (t <= 0) return 1
  return Math.min(1, Math.max(0, (camX + (edge - camX) * t - panel.x) / panel.w))
}

/**
 * A panel whose clip covers its whole width paints nothing, so the object is
 * culled rather than kept as a zero-pixel composited layer for the rest of
 * the travel. Hiding it also guarantees no residual clipped sliver of it can
 * sit in the hit-test path at the boundary.
 */
export const panelGone = (clip) => clip >= 1

// Adapted from Doan Labs' Duo shell, main.ts and fold-clip.ts (MIT).
// 50 CSS px per cm. Compute the projected bounds of both free edges
// so the camera stays centered as the moving cover passes the hinge.
export function pose(angle){
  const bend=(180-angle)*Math.PI/180
  const t=Math.min(1,Math.max(0,(angle-20)/84))
  const yaw=-bend/2*t*t*(3-2*t)
  const project=(x,r)=>x*Math.cos(r)*40/(40+x*Math.sin(r))
  const outer=project(-8.24,bend+yaw),base=project(8.24,yaw)
  const clip=foldClip(bend,-40*Math.sin(yaw),40*Math.cos(yaw),
    {x:-7.89935,w:15.7987,z:.24948},.275454)
  return {bend,yaw,offset:-25*(Math.min(0,outer)+Math.max(outer,base)),cover:clip>=.5,hidden:panelGone(clip)}
}
