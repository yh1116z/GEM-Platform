// The visitor's avatar: the Bastet model on a "you are here" ring. It walks on the modelled floor and stairs,
// stops at walls, statues and drops, and can be placed at any checkpoint.
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { acceleratedRaycast, MeshBVH } from 'three-mesh-bvh'
import { sceneObjects } from './walkway'

export const AVATAR_URL = '/avatar/bastet.fbx'
const AVATAR_HEIGHT = 1.75
/** Turn applied to the model so that its face looks along the avatar's +Z (its walking direction). */
const MODEL_YAW = 0
const SPEED = 2.6 // m/s, a brisk walk so the demo covers the hall quickly
const RADIUS = 0.35
const MAX_STEP_UP = 0.45
const MAX_STEP_DOWN = 0.9
export const AVATAR_LABEL_HEIGHT = 2.35

const UP = new THREE.Vector3(0, 1, 0)
const DOWN = new THREE.Vector3(0, -1, 0)
const GEM_ORANGE = 0xe86e01

export type MoveInput = { forward: number; right: number }

/** Builds a BVH for a mesh so raycasts against it take microseconds instead of milliseconds. */
function accelerate(mesh: THREE.Mesh) {
  const geometry = mesh.geometry as THREE.BufferGeometry & { boundsTree?: MeshBVH }
  if (!geometry.boundsTree) geometry.boundsTree = new MeshBVH(geometry)
  mesh.raycast = acceleratedRaycast
}

export class Avatar {
  readonly group = new THREE.Group()
  private model = new THREE.Group()
  private heading = 0
  private targetHeading = 0
  private walkTime = 0
  private raycaster = new THREE.Raycaster()
  private floor: THREE.Mesh | null = null
  private walls: THREE.Mesh | null = null
  private forward = new THREE.Vector3()
  private right = new THREE.Vector3()
  private direction = new THREE.Vector3()
  private candidate = new THREE.Vector3()

  constructor(start: THREE.Vector3, facing: THREE.Vector3) {
    this.group.name = 'visitor_avatar'
    this.raycaster.firstHitOnly = true

    const ring = new THREE.MeshBasicMaterial({ color: GEM_ORANGE, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 })
    const disc = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })
    const base = new THREE.Mesh(new THREE.CircleGeometry(0.75, 48).rotateX(-Math.PI / 2), disc)
    base.position.y = 0.03
    const outline = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.78, 48).rotateX(-Math.PI / 2), ring)
    outline.position.y = 0.035
    this.group.add(base, outline, this.model)

    this.group.position.copy(start)
    this.heading = this.targetHeading = Math.atan2(facing.x, facing.z)
    this.group.rotation.y = this.heading
  }

  async loadModel() {
    const source = await new FBXLoader().loadAsync(AVATAR_URL)
    // Scale to a person's height, stand it on the ring and centre it over the ring.
    const box = new THREE.Box3().setFromObject(source)
    const size = box.getSize(new THREE.Vector3())
    const scale = AVATAR_HEIGHT / size.y
    source.scale.multiplyScalar(scale)
    const scaled = new THREE.Box3().setFromObject(source)
    const centre = scaled.getCenter(new THREE.Vector3())
    source.position.sub(new THREE.Vector3(centre.x, scaled.min.y - 0.04, centre.z))
    // The model ships with a strong point light on its staff that floods the stairs; the scene has its own lights.
    const lights: THREE.Object3D[] = []
    source.traverse((object) => {
      if ((object as THREE.Light).isLight) lights.push(object)
      const mesh = object as THREE.Mesh
      if (mesh.isMesh) mesh.castShadow = false
    })
    for (const light of lights) light.removeFromParent()
    this.model.rotation.y = MODEL_YAW
    this.model.add(source)
  }

  /** Floor and walls from the loaded scene, with fast raycasting. */
  setEnvironment(floor: THREE.Mesh | null, walls: THREE.Mesh | null) {
    this.floor = floor
    this.walls = walls
    floor?.updateMatrixWorld(true)
    walls?.updateMatrixWorld(true)
    if (floor) accelerate(floor)
    if (walls) accelerate(walls)
  }

  get position() {
    return this.group.position
  }

  /** Floor height under (x, z), searching near `nearY` so a landing above or a hall below is ignored. */
  floorAt(x: number, z: number, nearY: number): number | null {
    if (!this.floor) return nearY
    this.raycaster.set(this.candidate.set(x, nearY + 1.6, z), DOWN)
    this.raycaster.far = 3.2
    const hit = this.raycaster.intersectObject(this.floor, false)[0]
    return hit ? hit.point.y : null
  }

  /** Put the avatar at a point (dropped onto the floor), facing `lookAt`. */
  placeAt(point: THREE.Vector3, lookAt?: THREE.Vector3) {
    const y = this.floorAt(point.x, point.z, point.y)
    this.group.position.set(point.x, y ?? point.y, point.z)
    if (lookAt) {
      this.heading = this.targetHeading = Math.atan2(lookAt.x - point.x, lookAt.z - point.z)
      this.group.rotation.y = this.heading
    }
    this.model.position.y = 0
  }

  private blocked(from: THREE.Vector3, to: THREE.Vector3, floorY: number) {
    // Statues, plinths and other objects the scan detected, on this level only.
    for (const [x, y, z, radius, height] of sceneObjects) {
      if (floorY < y - 1 || floorY > y + height) continue
      const limit = radius + RADIUS
      const next = Math.hypot(to.x - x, to.z - z)
      if (next < limit && next < Math.hypot(from.x - x, from.z - z)) return true
    }
    // Modelled walls, checked at waist height in the walking direction.
    if (this.walls) {
      this.direction.subVectors(to, from).setY(0)
      const distance = this.direction.length()
      if (distance > 0) {
        this.raycaster.set(this.candidate.set(from.x, from.y + 1, from.z), this.direction.normalize())
        this.raycaster.far = distance + RADIUS
        if (this.raycaster.intersectObject(this.walls, false).length) return true
      }
    }
    return false
  }

  private tryMove(dx: number, dz: number) {
    const from = this.group.position
    const to = new THREE.Vector3(from.x + dx, from.y, from.z + dz)
    const floorY = this.floorAt(to.x, to.z, from.y)
    if (floorY === null) return false
    if (floorY - from.y > MAX_STEP_UP || from.y - floorY > MAX_STEP_DOWN) return false
    if (this.blocked(from, to, floorY)) return false
    from.set(to.x, floorY, to.z)
    return true
  }

  /** Move relative to the camera: forward is into the screen. Returns whether the avatar moved. */
  step(input: MoveInput, camera: THREE.Camera, dt: number, bob: boolean) {
    if (!input.forward && !input.right) {
      this.model.position.y = 0
      return false
    }
    camera.getWorldDirection(this.forward).setY(0)
    if (this.forward.lengthSq() < 1e-6) this.forward.set(0, 0, -1)
    this.forward.normalize()
    this.right.crossVectors(this.forward, UP).normalize()
    const move = this.forward.clone().multiplyScalar(input.forward).addScaledVector(this.right, input.right)
    if (move.lengthSq() < 1e-6) return false
    // Full speed for keys or a joystick pushed to its edge; slower for a partial push.
    const throttle = Math.min(1, Math.hypot(input.forward, input.right))
    move.normalize().multiplyScalar(SPEED * throttle * dt)

    // Full step, otherwise slide along whichever axis is free.
    const moved = this.tryMove(move.x, move.z) || this.tryMove(move.x, 0) || this.tryMove(0, move.z)

    this.targetHeading = Math.atan2(move.x, move.z)
    let delta = this.targetHeading - this.heading
    delta = Math.atan2(Math.sin(delta), Math.cos(delta))
    this.heading += delta * Math.min(1, dt * 10)
    this.group.rotation.y = this.heading

    this.walkTime += dt
    this.model.position.y = moved && bob ? Math.abs(Math.sin(this.walkTime * 9)) * 0.05 : 0
    return moved
  }
}
