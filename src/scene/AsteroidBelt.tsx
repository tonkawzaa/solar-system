import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { BufferAttribute, BufferGeometry, Points, PointsMaterial } from 'three'
import { getBody } from '../data/bodies'
import { J2000 } from '../ephemeris'
import { DEG, solveKepler } from '../ephemeris/kepler'
import { useSimulation } from '../store/simulation'
import { orbitScale } from './scaleMapper'
import { scaleBlend } from './scaleState'

const COUNT = 3000
const SEED = 20261208
const A_MIN = 2.2
const A_MAX = 3.2

/** Mulberry32: small seeded PRNG, so the belt looks the same on every load. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Earth's mean motion, deg/day, from its catalogue L rate; others follow Kepler's third law. */
const EARTH_N_DEG_PER_DAY = getBody('earth').orbit!.L[1] / 36525

interface Belt {
  a: Float32Array
  e: Float32Array
  M0: Float32Array
  n: Float32Array
  /** Rotation terms of each orbit, precomputed. */
  r: Float32Array
}

function makeBelt(): Belt {
  const rand = mulberry32(SEED)
  const belt: Belt = {
    a: new Float32Array(COUNT),
    e: new Float32Array(COUNT),
    M0: new Float32Array(COUNT),
    n: new Float32Array(COUNT),
    r: new Float32Array(COUNT * 6),
  }
  for (let i = 0; i < COUNT; i++) {
    const a = A_MIN + (A_MAX - A_MIN) * rand()
    const I = rand() * 10 * DEG
    const Omega = rand() * 2 * Math.PI
    const omega = rand() * 2 * Math.PI
    belt.a[i] = a
    belt.e[i] = rand() * 0.15
    belt.M0[i] = rand() * 2 * Math.PI
    belt.n[i] = (EARTH_N_DEG_PER_DAY / a ** 1.5) * DEG
    const cw = Math.cos(omega), sw = Math.sin(omega)
    const cO = Math.cos(Omega), sO = Math.sin(Omega)
    const cI = Math.cos(I), sI = Math.sin(I)
    belt.r.set([cw * cO - sw * sO * cI, -sw * cO - cw * sO * cI, cw * sO + sw * cO * cI, -sw * sO + cw * cO * cI, sw * sI, cw * sI], i * 6)
  }
  return belt
}

/** Thousands of random bodies on their own Kepler orbits between Mars and Jupiter. */
export function AsteroidBelt() {
  const visible = useSimulation((s) => s.overlays.belt)

  const { belt, points } = useMemo(() => {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(COUNT * 3), 3))
    const material = new PointsMaterial({
      color: '#b8a991',
      size: 1.6,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    })
    return { belt: makeBelt(), points: new Points(geometry, material) }
  }, [])

  useFrame(() => {
    if (!points.visible) return
    const d = useSimulation.getState().jd - J2000
    const blend = scaleBlend.value
    const attr = points.geometry.getAttribute('position') as BufferAttribute
    const out = attr.array as Float32Array
    for (let i = 0; i < COUNT; i++) {
      const a = belt.a[i], e = belt.e[i]
      const E = solveKepler((belt.M0[i] + belt.n[i] * d) % (2 * Math.PI), e)
      const xp = a * (Math.cos(E) - e)
      const yp = a * Math.sqrt(1 - e * e) * Math.sin(E)
      const r = belt.r.subarray(i * 6, i * 6 + 6)
      const x = r[0] * xp + r[1] * yp
      const y = r[2] * xp + r[3] * yp
      const z = r[4] * xp + r[5] * yp
      // Whole-orbit scale, like the planets, so each orbit keeps its shape.
      const k = orbitScale(a, blend)
      // Ecliptic (x, y, z) → scene (x, z, −y).
      out[i * 3] = x * k
      out[i * 3 + 1] = z * k
      out[i * 3 + 2] = -y * k
    }
    attr.needsUpdate = true
  })

  return <primitive object={points} visible={visible} frustumCulled={false} />
}
