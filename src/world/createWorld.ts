import * as THREE from 'three'
import type { Scene } from '../content'
import { ART, PAL, box, mat, cyclist, bird, lamp } from './art'
import { makeMessageBubble } from './bubble'

type Animated = THREE.Object3D & { _anim?: (o: THREE.Object3D, t: number) => void }

export type WorldOptions = {
  canvas: HTMLCanvasElement
  scenes: Scene[]
  /** Returns scroll progress through the flight, 0..1. */
  getProgress: () => number
  onSceneChange: (index: number) => void
}

export type World = { dispose: () => void }

const SKY = 0xfdf3e7

export function createWorld({ canvas, scenes, getProgress, onSceneChange }: WorldOptions): World {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
  renderer.setSize(innerWidth, innerHeight, false)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.32

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(SKY)
  scene.fog = new THREE.Fog(SKY, 55, 145)
  const clock = new THREE.Clock()

  const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 48), mat(PAL.table, 1, false))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.5
  ground.receiveShadow = true
  scene.add(ground)

  const animated: Animated[] = []
  scenes.forEach((s, i) => {
    if (!s.art || !ART[s.art]) return
    const d = ART[s.art]()
    d.position.set(...s.pos)
    // Deterministic tilt so the world looks the same on every visit.
    if (s.art !== 'square') d.rotation.y = Math.sin(i * 12.9898) * 0.3
    d.traverse((child) => {
      if ((child as Animated)._anim) animated.push(child as Animated)
    })
    scene.add(d)
  })

  // Stone paths linking neighbouring islands.
  for (let i = 0; i < scenes.length - 1; i++) {
    const a = scenes[i], b = scenes[i + 1]
    if (!a.art || !b.art) continue
    const dx = b.pos[0] - a.pos[0], dz = b.pos[2] - a.pos[2]
    const len = Math.hypot(dx, dz) - 8
    if (len <= 0) continue
    const path = box(1.2, 0.1, len, mat(PAL.stone, 1), (a.pos[0] + b.pos[0]) / 2, -0.42, (a.pos[2] + b.pos[2]) / 2)
    path.rotation.y = Math.atan2(dx, dz)
    scene.add(path)
  }

  // Floating neighbour messages above each island.
  const bubbles: { sprite: THREE.Sprite; baseY: number; phase: number }[] = []
  scenes.forEach((s, i) => {
    if (!s.art || !s.bubble) return
    const sprite = makeMessageBubble(s.bubble)
    const baseY = s.art === 'square' ? 6.2 : 5.2
    sprite.position.set(s.pos[0] + 0.3, baseY, s.pos[2])
    bubbles.push({ sprite, baseY, phase: i * 1.7 })
    scene.add(sprite)
  })

  const courierCurve = new THREE.CatmullRomCurve3(
    scenes.filter((s) => s.art).map((s) => new THREE.Vector3(s.pos[0], 0, s.pos[2])),
    true,
    'catmullrom',
    0.4,
  )
  const courier = cyclist()
  courier.g.traverse((child) => {
    if ((child as Animated)._anim) animated.push(child as Animated)
  })
  scene.add(courier.g)

  const birds = Array.from({ length: 5 }, (_, i) => {
    const b = bird()
    scene.add(b.g)
    const r = (n: number) => (Math.sin(i * 78.233 + n) + 1) / 2
    return { ...b, radius: 10 + r(1) * 18, cx: (r(2) - 0.5) * 20, cz: -16 + (r(3) - 0.5) * 26, y: 16 + r(4) * 8, speed: 0.14 + r(5) * 0.2, phase: r(6) * 6.28 }
  })

  ;[[3.6, 2.2], [-3.6, 2.6], [0.2, -15], [-10, -20], [11, -24]].forEach(([x, z]) => {
    const l = lamp()
    l.position.set(x, 0, z)
    scene.add(l)
  })

  // Soft, bright daylight.
  scene.add(new THREE.HemisphereLight(0xfffaf0, 0xd8e8c8, 1.45))
  scene.add(new THREE.AmbientLight(0xfff6ea, 0.5))
  const key = new THREE.DirectionalLight(0xfff0d6, 1.7)
  key.position.set(22, 35, 18)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  const sc = key.shadow.camera as THREE.OrthographicCamera
  sc.near = 1; sc.far = 130; sc.left = -50; sc.right = 50; sc.top = 50; sc.bottom = -50
  key.shadow.bias = -0.0003
  key.shadow.radius = 5
  scene.add(key, key.target)
  const fill = new THREE.DirectionalLight(0xd6ecf8, 0.6)
  fill.position.set(-18, 14, -10)
  scene.add(fill)

  // Camera path: a framing shot per scene plus a lifted midpoint between each.
  const camPts: THREE.Vector3[] = [], lookPts: THREE.Vector3[] = []
  scenes.forEach((s, i) => {
    const c = new THREE.Vector3(...s.pos)
    const f = c.clone().add(new THREE.Vector3(...s.off))
    camPts.push(f)
    lookPts.push(c.clone().add(new THREE.Vector3(0, 1.2, 0)))
    const next = scenes[i + 1]
    if (next) {
      const c2 = new THREE.Vector3(...next.pos)
      const f2 = c2.clone().add(new THREE.Vector3(...next.off))
      camPts.push(f.clone().add(f2).multiplyScalar(0.5).add(new THREE.Vector3(0, 9, 3)))
      lookPts.push(c.clone().add(c2).multiplyScalar(0.5).add(new THREE.Vector3(0, 1, 0)))
    }
  })
  const camCurve = new THREE.CatmullRomCurve3(camPts, false, 'catmullrom', 0.5)
  const lookCurve = new THREE.CatmullRomCurve3(lookPts, false, 'catmullrom', 0.5)

  const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.5, 300)
  const N = scenes.length
  const smoothstep = (t: number) => t * t * (3 - 2 * t)

  const projected = new THREE.Vector3()
  let current = -1
  let camT = 0
  const pointer = { x: 0, y: 0 }
  const parallax = { x: 0, y: 0 }
  let frame = 0

  const loop = () => {
    const dt = Math.min(2, clock.getDelta() * 60)
    const p = getProgress()
    const seg = p * (N - 1)
    const i = Math.min(N - 2, Math.floor(seg))
    const targetT = (i + smoothstep(seg - i)) / (N - 1)
    const nearest = Math.round(seg)
    if (nearest !== current) {
      current = nearest
      onSceneChange(nearest)
    }

    camT += (targetT - camT) * (1 - Math.pow(0.86, dt))
    // Ease the pointer so the camera drifts rather than jerks.
    const ease = 1 - Math.pow(0.92, dt)
    parallax.x += (pointer.x - parallax.x) * ease
    parallax.y += (pointer.y - parallax.y) * ease

    const t = Math.min(1, Math.max(0, camT))
    camera.position.copy(camCurve.getPoint(t))
    camera.lookAt(lookCurve.getPoint(t))
    camera.translateX(parallax.x * 0.6)
    camera.translateY(-parallax.y * 0.35)

    const el = clock.elapsedTime
    for (const o of animated) o._anim?.(o, el)
    for (const b of bubbles) {
      b.sprite.position.y = b.baseY + Math.sin(el * 1.3 + b.phase) * 0.16
      // Fade bubbles the camera is right next to: the chat panel tells that story.
      // Also fade them near the screen edges, where they'd be clipped.
      const d = camera.position.distanceTo(b.sprite.position)
      const ndc = projected.copy(b.sprite.position).project(camera)
      const edge = Math.max(Math.abs(ndc.x), ndc.y)
      b.sprite.material.opacity = Math.min(1, Math.max(0, (d - 14.5) / 2.5), Math.max(0, (0.92 - edge) / 0.15))
      b.sprite.visible = b.sprite.material.opacity > 0.01
    }
    const u = (el * 0.017) % 1
    const cp = courierCurve.getPoint(u), tan = courierCurve.getTangent(u)
    courier.g.position.set(cp.x, 0, cp.z)
    courier.g.rotation.y = Math.atan2(tan.x, tan.z)
    courier.wheels.forEach((w) => { w.rotation.z = -el * 7 })
    for (const b of birds) {
      const a = el * b.speed + b.phase
      b.g.position.set(b.cx + Math.cos(a) * b.radius, b.y + Math.sin(el + b.phase) * 0.6, b.cz + Math.sin(a) * b.radius)
      b.g.rotation.y = -a + Math.PI / 2
      const flap = Math.sin(el * 10 + b.phase) * 0.6
      b.wings[0].rotation.z = flap
      b.wings[1].rotation.z = -flap
    }
    renderer.render(scene, camera)
    frame = requestAnimationFrame(loop)
  }

  const start = () => {
    cancelAnimationFrame(frame)
    clock.getDelta()
    frame = requestAnimationFrame(loop)
  }
  const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start())
  // Shift the framing away from the text panels so each island sits in open space:
  // to the right on desktop (panels on the left), upward on mobile (panels at the bottom).
  const frame3D = () => {
    const w = innerWidth, h = innerHeight
    camera.aspect = w / h
    if (w > 900) camera.setViewOffset(w, h, -w * 0.16, 0, w, h)
    else camera.setViewOffset(w, h, 0, h * 0.2, w, h)
    camera.updateProjectionMatrix()
  }
  frame3D()
  const onResize = () => {
    frame3D()
    renderer.setSize(innerWidth, innerHeight, false)
  }
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    pointer.x = (e.clientX / innerWidth - 0.5) * 2
    pointer.y = (e.clientY / innerHeight - 0.5) * 2
  }
  const onLeave = () => { pointer.x = 0; pointer.y = 0 }

  addEventListener('resize', onResize)
  addEventListener('pointermove', onPointer, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  document.addEventListener('visibilitychange', onVisibility)
  start()

  return {
    dispose() {
      cancelAnimationFrame(frame)
      removeEventListener('resize', onResize)
      removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh
        mesh.geometry?.dispose()
        const m = mesh.material as THREE.Material | THREE.Material[] | undefined
        ;(Array.isArray(m) ? m : m ? [m] : []).forEach((x) => {
          ;(x as THREE.SpriteMaterial).map?.dispose()
          x.dispose()
        })
      })
      renderer.dispose()
    },
  }
}
