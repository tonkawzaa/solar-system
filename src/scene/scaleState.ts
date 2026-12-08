/**
 * The animated scale blend (0 = compressed, 1 = real), advanced every frame
 * by <ScaleAnimator>. Kept outside React so per-frame readers stay cheap.
 */
export const scaleBlend = { value: 0, progress: 0 }

/** Seconds for a full compressed ↔ real transition. */
export const SCALE_TRANSITION_SECONDS = 1.5

const smoothstep = (t: number) => t * t * (3 - 2 * t)

export function stepScaleBlend(target: 0 | 1, deltaSeconds: number): void {
  const step = deltaSeconds / SCALE_TRANSITION_SECONDS
  const p = scaleBlend.progress
  scaleBlend.progress = target === 1 ? Math.min(1, p + step) : Math.max(0, p - step)
  scaleBlend.value = smoothstep(scaleBlend.progress)
}
