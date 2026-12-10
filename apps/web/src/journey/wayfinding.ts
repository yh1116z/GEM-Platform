// Floor arrows along the walkway and the still figure that marks where the visitor is.
import * as THREE from 'three'

const GEM_ORANGE = 0xe86e01
const ORANGE_DEEP = 0xba5208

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

/** A simple standing figure on a "you are here" disc, facing along `facing`. It never moves. */
export function buildUserFigure(position: THREE.Vector3, facing: THREE.Vector3) {
  const group = new THREE.Group()
  group.name = 'visitor_figure'
  group.position.copy(position)

  const body = new THREE.MeshStandardMaterial({ color: ORANGE_DEEP, roughness: 0.55, metalness: 0 })
  const ring = new THREE.MeshBasicMaterial({ color: GEM_ORANGE, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 })
  const disc = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })

  const base = new THREE.Mesh(new THREE.CircleGeometry(0.75, 48).rotateX(-Math.PI / 2), disc)
  base.position.y = 0.03
  const outline = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.78, 48).rotateX(-Math.PI / 2), ring)
  outline.position.y = 0.035

  // 1.7 m tall: legs and torso as one capsule, head above, small nose cone to show which way the figure faces.
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.78, 8, 20), body)
  torso.position.y = 0.24 + 0.39 + 0.02
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 16), body)
  head.position.y = 1.5
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 12).rotateX(Math.PI / 2), body)
  nose.position.set(0, 1.5, 0.2)

  for (const mesh of [torso, head, nose]) mesh.castShadow = false
  group.add(base, outline, torso, head, nose)

  const look = facing.clone().setY(0)
  if (look.lengthSq() > 1e-6) group.lookAt(position.clone().add(look))
  return group
}

/** Height of the label above the figure's feet. */
export const FIGURE_LABEL_HEIGHT = 2.15
