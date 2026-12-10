// Floor arrows along the walkway.
import * as THREE from 'three'

const GEM_ORANGE = 0xe86e01

/** Chevron lying flat, pointing along +Z, 0.84 m wide and 0.64 m long. */
function chevronGeometry(scale = 1) {
  const s = scale
  const shape = new THREE.Shape([
    new THREE.Vector2(0, 0.32 * s),
    new THREE.Vector2(0.42 * s, -0.1 * s),
    new THREE.Vector2(0.42 * s, -0.32 * s),
    new THREE.Vector2(0, 0.1 * s),
    new THREE.Vector2(-0.42 * s, -0.32 * s),
    new THREE.Vector2(-0.42 * s, -0.1 * s),
  ])
  const geometry = new THREE.ShapeGeometry(shape)
  geometry.rotateX(Math.PI / 2) // shape +Y → world +Z, lying in the floor plane
  return geometry
}

export type ArrowOptions = { spacing?: number; lift?: number }

/**
 * Arrows every `spacing` metres along a smoothed walkway, starting clear of the visitor figure and stopping a metre short of the end.
 * On the stairs they follow the pitch line (the walkway points sit on the tread surface),
 * lifted a little so they never cut into a step.
 */
export function buildArrows(points: THREE.Vector3[], { spacing = 2.4, lift = 0.06 }: ArrowOptions = {}) {
  const group = new THREE.Group()
  group.name = 'wayfinding_arrows'
  if (points.length < 2) return group

  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal')
  const length = curve.getLength()
  const fill = new THREE.MeshBasicMaterial({ color: GEM_ORANGE, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, fog: false })
  const edge = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false })
  const fillGeometry = chevronGeometry()
  const edgeGeometry = chevronGeometry(1.22)
  edgeGeometry.translate(0, -0.004, -0.02)

  const tangent = new THREE.Vector3()
  for (let distance = 1.8; distance < length - 1; distance += spacing) {
    const u = distance / length
    const point = curve.getPointAt(u)
    curve.getTangentAt(u, tangent)
    const climbing = Math.abs(tangent.y) > 0.05
    const arrow = new THREE.Group()
    arrow.position.copy(point).add(new THREE.Vector3(0, climbing ? lift + 0.1 : lift, 0))
    arrow.lookAt(arrow.position.clone().add(tangent))
    arrow.add(new THREE.Mesh(edgeGeometry, edge), new THREE.Mesh(fillGeometry, fill))
    group.add(arrow)
  }
  return group
}
