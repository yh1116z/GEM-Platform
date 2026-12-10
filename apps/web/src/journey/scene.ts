// Imperative three.js scene for the Grand Staircase journey.
// World coordinates are the scan frame (metres, +Y up), so checkpoint positions are used directly.
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Checkpoint } from './checkpoints'
import { visitorPath } from './walkway'
import { buildArrows } from './wayfinding'
import { Avatar, AVATAR_LABEL_HEIGHT, type MoveInput } from './avatar'

export const SCENE_URL = '/scene/gem-grand-staircase.glb'

export type ScreenPoint = { x: number; y: number; visible: boolean }

type Fly = { p0: THREE.Vector3; t0: THREE.Vector3; p1: THREE.Vector3; t1: THREE.Vector3; start: number; ms: number }

export class StaircaseScene {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(50, 1, 0.1, 800)
  private controls: OrbitControls
  private frame = 0
  private fly: Fly | null = null
  private anchors: (THREE.Vector3 | null)[]
  private projected = new THREE.Vector3()
  private resizeObserver: ResizeObserver
  private reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  private bottomInset = 0
  private start: THREE.Vector3
  private startDirection: THREE.Vector3
  private visitorAnchor = new THREE.Vector3()
  private avatar: Avatar
  private input: MoveInput = { forward: 0, right: 0 }
  private lastTime = 0
  private followOffset = new THREE.Vector3()

  constructor(
    private canvas: HTMLCanvasElement,
    private checkpoints: Checkpoint[],
    climb: [number, number, number][],
    private onFrame: (points: ScreenPoint[], visitor: ScreenPoint) => void,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.scene.background = new THREE.Color(0xffffff)
    this.scene.fog = new THREE.Fog(0xffffff, 120, 260)

    // Daylight through the clerestory; only the modelled architecture is lit, the scan is unlit photo colour.
    this.scene.add(new THREE.HemisphereLight(0xfff6e8, 0xcfc0a4, 1.6))
    const sun = new THREE.DirectionalLight(0xfff1dc, 1.1)
    sun.position.set(25, 60, 40)
    const bounce = new THREE.DirectionalLight(0xffe9cc, 0.9)
    bounce.position.set(-20, -40, -30)
    this.scene.add(sun, bounce)

    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.08
    this.controls.maxPolarAngle = Math.PI * 0.48
    this.controls.minDistance = 3
    this.controls.maxDistance = 140
    this.controls.addEventListener('start', () => { this.fly = null })

    // Floor arrows up the climb the journey's route makes, and the avatar on the ground-hall floor in front of the stairs.
    this.scene.add(buildArrows(climb.map(([x, y, z]) => new THREE.Vector3(x, y, z))))
    const path = visitorPath.map(([x, y, z]) => new THREE.Vector3(x, y, z))
    this.start = path[0].clone()
    this.startDirection = path[Math.min(3, path.length - 1)].clone().sub(path[0]).setY(0).normalize()
    this.avatar = new Avatar(this.start, this.startDirection)
    this.scene.add(this.avatar.group)

    // Markers float just above each object so they never sink into the scan. Objects outside the scan have none.
    this.anchors = checkpoints.map((c) => (c.position ? new THREE.Vector3(c.position[0], c.topY + 0.4, c.position[2]) : null))

    this.camera.position.set(70, 62, -2)
    this.controls.target.set(-28, 6, 4)
    this.controls.update()

    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(canvas)
    this.resize()
    this.frame = requestAnimationFrame(this.loop)
    if (import.meta.env.DEV) (window as unknown as { __gemScene: StaircaseScene }).__gemScene = this
  }

  /** Space covered by the checkpoint card at the bottom: the camera's centre moves up by half of it. */
  setBottomInset(pixels: number) {
    this.bottomInset = pixels
    this.resize()
  }

  async load(onProgress: (fraction: number) => void) {
    // three.js resolves its bundled Draco decoder through the build.
    const draco = new DRACOLoader()
    const loader = new GLTFLoader().setDRACOLoader(draco)
    const [gltf] = await Promise.all([
      loader.loadAsync(SCENE_URL, (event) => {
        if (event.total) onProgress(event.loaded / event.total)
      }),
      this.avatar.loadModel(),
    ])
    draco.dispose()
    const root = gltf.scene
    // Scan of the room outside the hall and the duplicate floor surface are hidden, as in the reconstruction demo.
    for (const name of ['scan_outside_room', 'scan_floor_surface']) {
      const node = root.getObjectByName(name)
      if (node) node.visible = false
    }
    this.scene.add(root)
    root.updateMatrixWorld(true)
    this.avatar.setEnvironment(
      root.getObjectByName('architecture_stairs') as THREE.Mesh | null,
      root.getObjectByName('architecture_walls') as THREE.Mesh | null,
    )
    this.avatar.placeAt(this.start)
  }

  /** Held arrow buttons or keys: forward/back and left/right, each -1, 0 or 1. */
  setMoveInput(input: MoveInput) {
    this.input = input
  }

  /** Whether a checkpoint is in the scanned part of the museum. */
  inModel(index: number) {
    return Boolean(this.checkpoints[index]?.position)
  }

  /** Put the avatar beside a checkpoint, to the left of the object on screen, clear of the joystick on the right. */
  placeAtCheckpoint(index: number) {
    const checkpoint = this.checkpoints[index]
    if (!checkpoint?.position) return
    const [x, y, z] = checkpoint.position
    const object = new THREE.Vector3(x, y, z)
    const side = checkpoint.standAt ?? checkpoint.position
    const away = new THREE.Vector3(side[0] - x, 0, side[2] - z)
    if (away.lengthSq() < 1e-6) away.set(1, 0, 0)
    away.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.6).multiplyScalar(2.2)
    this.avatar.placeAt(object.clone().add(away), object)
  }

  focus(index: number, instant = false) {
    const checkpoint = this.checkpoints[index]
    if (!checkpoint?.position) return
    const [x, y, z] = checkpoint.position
    const height = Math.max(1.5, checkpoint.topY - y)
    const target = new THREE.Vector3(x, y + height * 0.9, z)
    // Frame the object from the walkway side, far enough back to see all of it.
    const side = checkpoint.standAt ?? checkpoint.position
    const away = new THREE.Vector3(side[0] - x, 0, side[2] - z)
    if (away.lengthSq() < 1e-6) away.set(1, 0, 0)
    away.normalize().multiplyScalar(Math.max(13, height * 3.2))
    const position = target.clone().add(away).add(new THREE.Vector3(0, Math.max(4.5, height * 0.9), 0))
    this.flyTo(position, target, instant ? 0 : 1600)
  }

  /** Behind the avatar at the start of the path, looking along the path ahead. */
  focusStart(instant = false) {
    this.avatar.placeAt(this.start, this.start.clone().add(this.startDirection))
    const behind = this.startDirection.clone().multiplyScalar(-9)
    const position = this.start.clone().add(behind).add(new THREE.Vector3(0, 5.5, 0))
    const target = this.start.clone().add(this.startDirection.clone().multiplyScalar(8)).add(new THREE.Vector3(0, 1.2, 0))
    this.flyTo(position, target, instant ? 0 : 1600)
  }

  /** Keep the camera's angle, but follow the avatar at a walking distance. */
  private follow(dt: number) {
    const desired = this.avatar.position.clone().add(new THREE.Vector3(0, 1.4, 0))
    this.followOffset.subVectors(this.camera.position, this.controls.target)
    const length = this.followOffset.length()
    this.followOffset.setLength(THREE.MathUtils.lerp(length, THREE.MathUtils.clamp(length, 6, 12), Math.min(1, dt * 4)))
    this.controls.target.lerp(desired, Math.min(1, dt * 8))
    this.camera.position.copy(this.controls.target).add(this.followOffset)
  }

  overview(instant = false) {
    // Portrait: look up the climb from the ground hall. Landscape: see the whole staircase from the side.
    const portrait = this.camera.aspect < 1
    const position = portrait ? new THREE.Vector3(72, 66, -12) : new THREE.Vector3(-30, 80, 95)
    this.flyTo(position, new THREE.Vector3(-32, 6, 0), instant ? 0 : 1600)
  }

  private flyTo(position: THREE.Vector3, target: THREE.Vector3, ms: number) {
    if (ms === 0 || this.reduceMotion.matches) {
      this.fly = null
      this.camera.position.copy(position)
      this.controls.target.copy(target)
      this.controls.update()
      return
    }
    this.fly = { p0: this.camera.position.clone(), t0: this.controls.target.clone(), p1: position, t1: target, start: performance.now(), ms }
  }

  private resize() {
    const width = this.canvas.clientWidth
    const height = this.canvas.clientHeight
    if (!width || !height) return
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    // Shift the picture up so the focused object sits in the space above the card.
    if (this.bottomInset > 0) this.camera.setViewOffset(width, height, 0, this.bottomInset / 2, width, height)
    else this.camera.clearViewOffset()
    this.camera.updateProjectionMatrix()
  }

  private loop = (now: number) => {
    this.frame = requestAnimationFrame(this.loop)
    const dt = THREE.MathUtils.clamp(this.lastTime ? (now - this.lastTime) / 1000 : 0, 0, 0.05)
    this.lastTime = now
    if (this.input.forward || this.input.right) {
      this.fly = null
      this.avatar.step(this.input, this.camera, dt, !this.reduceMotion.matches)
      this.follow(dt)
    }
    if (this.fly) {
      const k = Math.min(1, (now - this.fly.start) / this.fly.ms)
      const e = 1 - Math.pow(1 - k, 3)
      this.camera.position.lerpVectors(this.fly.p0, this.fly.p1, e)
      this.controls.target.lerpVectors(this.fly.t0, this.fly.t1, e)
      if (k >= 1) this.fly = null
    }
    this.controls.update()
    this.renderer.render(this.scene, this.camera)

    const width = this.canvas.clientWidth
    const height = this.canvas.clientHeight
    const toScreen = (anchor: THREE.Vector3 | null): ScreenPoint => {
      if (!anchor) return { x: 0, y: 0, visible: false }
      this.projected.copy(anchor).project(this.camera)
      const visible = this.projected.z < 1 && Math.abs(this.projected.x) < 1.1 && Math.abs(this.projected.y) < 1.1
      return { x: (this.projected.x * 0.5 + 0.5) * width, y: (-this.projected.y * 0.5 + 0.5) * height, visible }
    }
    this.visitorAnchor.copy(this.avatar.position).y += AVATAR_LABEL_HEIGHT
    this.onFrame(this.anchors.map(toScreen), toScreen(this.visitorAnchor))
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.resizeObserver.disconnect()
    this.controls.dispose()
    disposeTree(this.scene)
    this.renderer.dispose()
  }
}

function disposeTree(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    mesh.geometry.dispose()
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const material of materials) {
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose()
      material.dispose()
    }
  })
}
