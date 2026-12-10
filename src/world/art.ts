import * as THREE from 'three'

// Sideby palette, lightened for the world: cream ground, sand islands,
// terracotta and teal roofs (the app's brand orange and Sid's teal).
export const PAL = {
  // island / ground
  islandTop: 0xEFE0BE, islandSide: 0xE2CB9E, islandRim: 0xE8D4AA,
  soil: 0xDCC195, soilDark: 0xCDAE80,
  // vegetation
  leafA: 0x6FA45E, leafB: 0x84B86C, leafC: 0x5E9152, leafD: 0x9CCB7C, leafE: 0x5A8A4C,
  crop: 0x74AB62, cropDark: 0x62985A, cropLight: 0x92C47A,
  // buildings
  wall: 0xFFFBF5, wall2: 0xFDF1E2, wallBeam: 0xD9AE7E,
  roofPurple: 0xE8763A, roofPurpleDark: 0xC9581C, roofPurpleLight: 0xF29A62,
  roofBrown: 0xC98B5A, roofGreen: 0x2F8F8A, roofOrange: 0xF2A05A,
  // wood & stone
  wood: 0xB98A55, wood2: 0x9A6E40, woodLight: 0xD3A673,
  stone: 0xE4D8BE, stoneDark: 0xCBBC9C, stonePath: 0xEDE3CC,
  // water
  water: 0x6CC3BB, waterDark: 0x4FA39C, waterLight: 0x9ADAD3,
  // people & detail
  skin: 0xF4D2A8, skin2: 0xD9A877,
  hatStraw: 0xE6CB7E, hatDark: 0xC4A45A,
  basket: 0xD39A45, basketDark: 0xB07C2E,
  flower: 0xF2A6C0, flowerYellow: 0xF7D25A, flowerPink: 0xF08AA6,
  // accents (UI bubbles etc.)
  coral: 0xE85D04, green: 0x2FA98C, blue: 0x3E9FD8, sun: 0xF7C04A,
  purple: 0x9B6FE6, pink: 0xFF7FA8,
  dark: 0x3A2C26, table: 0xFBF1E4,
  // aliases kept for courier/bird/lamp
  wood2Alias: 0x7A5228,
}


export function mat(color: number, rough = 0.72, flat = true) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, flatShading: flat })
}

export function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
  g.position.set(x, y, z); g.castShadow = g.receiveShadow = true; return g
}
export function cyl(rt: number, rb: number, h: number, seg: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m)
  g.position.set(x, y, z); g.castShadow = g.receiveShadow = true; return g
}
export function sph(r: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const g = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m)
  g.position.set(x, y, z); g.castShadow = g.receiveShadow = true; return g
}
function cone(r: number, h: number, seg: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const g = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m)
  g.position.set(x, y, z); g.castShadow = g.receiveShadow = true; return g
}
export function torus(r: number, t: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const g = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 16), m)
  g.position.set(x, y, z); g.castShadow = true; return g
}

// Island base — circular layered platform like the reference
function island(r: number) {
  const g = new THREE.Group()
  // top surface
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.35, 32), mat(PAL.islandTop, 0.88, false))
  top.position.y = 0.175; top.receiveShadow = true; g.add(top)
  // side band (slightly wider, darker)
  const side = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.12, r + 0.3, 0.55, 32), mat(PAL.islandSide, 0.92, false))
  side.position.y = -0.1; side.receiveShadow = true; g.add(side)
  // bottom taper
  const base = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.2, r - 0.5, 0.5, 32), mat(PAL.soilDark, 0.95, false))
  base.position.y = -0.55; base.receiveShadow = true; g.add(base)
  return g
}

// Lush tree matching reference — voluminous overlapping canopy clusters
function tree(s = 1, leafCol = PAL.leafA) {
  const g = new THREE.Group()
  const trunk = cyl(0.13, 0.19, 1.2, 7, mat(PAL.wood, 0.85), 0, 0.6, 0)
  g.add(trunk)
  const cols = [leafCol, PAL.leafB, PAL.leafC, PAL.leafD, PAL.leafE]
  const clusters: [number, number, number, number][] = [
    [0, 2.0, 0, 1.1], [-0.55, 1.65, 0.3, 0.8], [0.5, 1.7, -0.3, 0.75],
    [0, 1.5, -0.5, 0.7], [0.4, 1.85, 0.45, 0.65], [-0.3, 2.2, -0.2, 0.6],
    [0.2, 2.35, 0.15, 0.55],
  ]
  clusters.forEach(([cx, cy, cz, cr], i) => {
    g.add(sph(cr, mat(cols[i % cols.length], 0.85), cx, cy, cz))
  })
  g.scale.setScalar(s); return g
}

// Person with conical straw hat (matching reference)
function person(bodyColor: number, skin = PAL.skin, type = 0) {
  const g = new THREE.Group() as THREE.Group & { _head: THREE.Group, _armL: THREE.Group, _armR: THREE.Group, _legL: THREE.Group, _legR: THREE.Group }
  const bm = mat(bodyColor, 0.88)
  
  const torso = cyl(0.28, 0.36, 0.85, 7, bm, 0, 0.52, 0)
  g.add(torso)
  
  const headGrp = new THREE.Group()
  headGrp.position.set(0, 1.15, 0)
  headGrp.add(sph(0.26, mat(skin, 0.8), 0, 0.13, 0))
  
  // Diverse hair styles based on type
  const hairCol = [0x2A201A, 0x4A3022, 0xE0B86E, 0x8C4A2A, 0xA8A098][type % 5]
  const hm = mat(hairCol, 0.85)
  if (type % 4 === 0) {
    headGrp.add(sph(0.28, hm, 0, 0.22, -0.05)) // curly/afro
  } else if (type % 4 === 1) {
    headGrp.add(sph(0.25, hm, 0, 0.15, -0.05)) // bun base
    headGrp.add(sph(0.12, hm, 0, 0.4, -0.15))  // bun top
  } else if (type % 4 === 2) {
    headGrp.add(box(0.54, 0.2, 0.54, hm, 0, 0.28, -0.05)) // short flat
  } else {
    headGrp.add(sph(0.265, mat(hairCol, 0.7), 0, 0.15, -0.02)) // buzz
  }
  g.add(headGrp)
  
  const armL = new THREE.Group()
  armL.position.set(-0.4, 0.96, 0)
  armL.add(cyl(0.1, 0.1, 0.6, 6, bm, 0, -0.3, 0))
  g.add(armL)
  
  const armR = new THREE.Group()
  armR.position.set(0.4, 0.96, 0)
  armR.add(cyl(0.1, 0.1, 0.6, 6, bm, 0, -0.3, 0))
  g.add(armR)
  
  const legL = new THREE.Group()
  legL.position.set(-0.16, 0.48, 0)
  legL.add(cyl(0.13, 0.13, 0.48, 6, mat(PAL.wood2, 0.9), 0, -0.24, 0))
  g.add(legL)
  
  const legR = new THREE.Group()
  legR.position.set(0.16, 0.48, 0)
  legR.add(cyl(0.13, 0.13, 0.48, 6, mat(PAL.wood2, 0.9), 0, -0.24, 0))
  g.add(legR)

  g.castShadow = true
  g._head = headGrp; g._armL = armL; g._armR = armR; g._legL = legL; g._legR = legR
  return g
}

// Detailed Japanese-style house matching reference
function house(w: number, h: number, d: number, wallM: THREE.Material, roofM: THREE.Material, roofDarkM?: THREE.Material) {
  const g = new THREE.Group()
  // main walls
  g.add(box(w, h, d, wallM, 0, h / 2, 0))
  // wooden beam framing
  const bm = mat(PAL.wallBeam, 0.8)
  g.add(box(w + 0.06, 0.09, d + 0.06, bm, 0, h, 0))  // top beam
  g.add(box(0.09, h, 0.09, bm, -w / 2, h / 2, d / 2)) // corner posts
  g.add(box(0.09, h, 0.09, bm,  w / 2, h / 2, d / 2))
  g.add(box(0.09, h, 0.09, bm, -w / 2, h / 2, -d / 2))
  g.add(box(0.09, h, 0.09, bm,  w / 2, h / 2, -d / 2))
  // tiled hip roof — a single 4-sided pyramid so all four slopes always
  // meet cleanly at one ridge point (no gaps or z-fighting between plates)
  const rW = w * 1.18, rD = d * 1.18, rH = h * 0.62
  const eaveY = h + 0.1
  g.add(box(rW, 0.1, rD, roofM, 0, h + 0.05, 0))        // eave / soffit lip
  const roofPyr = cone(1, rH, 4, roofM, 0, eaveY + rH / 2, 0)
  roofPyr.rotation.y = Math.PI / 4
  roofPyr.scale.set(rW / Math.SQRT2, 1, rD / Math.SQRT2)
  g.add(roofPyr)
  // door
  g.add(box(w * 0.24, h * 0.52, 0.08, mat(PAL.wood, 0.8), 0, h * 0.26, d / 2 + 0.02))
  // window
  g.add(box(w * 0.24, w * 0.2, 0.06, mat(0xE8D4A0, 0.5), -w * 0.3, h * 0.64, d / 2 + 0.02))
  // porch step
  g.add(box(w * 0.7, 0.14, 0.4, mat(PAL.stone, 0.9), 0, 0.07, d / 2 + 0.2))
  return g
}

// Crop row — elongated plant shapes like the tea rows in reference
function cropRow(len: number, rows: number, spacing: number) {
  const g = new THREE.Group()
  const mA = mat(PAL.crop, 0.85), mB = mat(PAL.cropDark, 0.85), mC = mat(PAL.cropLight, 0.88)
  const mats = [mA, mB, mC]
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < Math.ceil(len / 0.62); i++) {
      const m = mats[r % 3]
      // rounded bush shape per plant
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.28, 7, 5), m)
      bush.scale.set(1, 0.62, 0.88)
      bush.position.set(-len / 2 + i * 0.62 + 0.31, 0.22, r * spacing - (rows * spacing) / 2)
      bush.castShadow = true; g.add(bush)
    }
  }
  return g
}

// Wooden fence segment
function fence(len: number) {
  const g = new THREE.Group()
  const pm = mat(PAL.wood, 0.88), rm = mat(PAL.woodLight, 0.85)
  const posts = Math.round(len / 1.1) + 1
  for (let i = 0; i < posts; i++) {
    const post = cyl(0.07, 0.08, 0.9, 6, pm, -len / 2 + i * (len / (posts - 1)), 0.45, 0)
    g.add(post)
  }
  g.add(box(len, 0.08, 0.08, rm, 0, 0.72, 0))  // top rail
  g.add(box(len, 0.08, 0.08, rm, 0, 0.34, 0))  // bottom rail
  return g
}

// Harvest basket — woven cylindrical shape
function basket(r = 0.3, h = 0.36) {
  const g = new THREE.Group()
  g.add(cyl(r, r * 0.88, h, 9, mat(PAL.basket, 0.82), 0, h / 2, 0))
  g.add(cyl(r * 0.7, r * 0.88, 0.06, 9, mat(PAL.basketDark, 0.85), 0, h + 0.03, 0))
  return g
}

// Stone path tile cluster
function stonePath(len: number) {
  const g = new THREE.Group()
  const sm = mat(PAL.stonePath, 0.9)
  for (let i = 0; i < len; i++) {
    const stone = box(0.38 + Math.random() * 0.18, 0.07, 0.28 + Math.random() * 0.14, sm,
      i * 0.48 - len * 0.24 + (Math.random() - 0.5) * 0.12, 0.035, (Math.random() - 0.5) * 0.22)
    g.add(stone)
  }
  return g
}

// Small flower cluster
function flowers(count: number, spread: number) {
  const g = new THREE.Group()
  const fCols = [PAL.flower, PAL.flowerPink, PAL.flowerYellow]
  for (let i = 0; i < count; i++) {
    const fc = mat(fCols[i % 3], 0.7)
    const fx = (Math.random() - 0.5) * spread
    const fz = (Math.random() - 0.5) * spread
    g.add(cyl(0.03, 0.03, 0.28, 5, mat(PAL.leafA, 0.9), fx, 0.14, fz))
    g.add(sph(0.1, fc, fx, 0.32, fz))
  }
  return g
}

// Pond with lily pad hints
function pond(rx: number, rz: number) {
  const g = new THREE.Group()
  const shape = new THREE.Mesh(
    new THREE.CylinderGeometry(rx, rx * 0.92, 0.18, 20),
    new THREE.MeshStandardMaterial({ color: PAL.water, roughness: 0.2, metalness: 0.1, flatShading: false })
  )
  shape.scale.z = rz / rx
  shape.position.y = 0.09; shape.receiveShadow = true; g.add(shape)
  // stone rim
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    const sr = box(0.24, 0.12, 0.16, mat(PAL.stone, 0.88),
      Math.cos(a) * (rx + 0.1), 0.06, Math.sin(a) * (rz + 0.1))
    g.add(sr)
  }
  // lily pads
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4
    const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 10), mat(PAL.leafC, 0.8))
    lp.position.set(Math.cos(a) * rx * 0.55, 0.19, Math.sin(a) * rz * 0.55)
    g.add(lp)
  }
  return g
}

// Potted plant
function pot(leafCol = PAL.leafA) {
  const g = new THREE.Group()
  g.add(cyl(0.22, 0.16, 0.28, 8, mat(PAL.roofOrange, 0.85), 0, 0.14, 0))
  g.add(sph(0.3, mat(leafCol, 0.85), 0, 0.52, 0))
  return g
}


export function cyclist() {
  const g = new THREE.Group()
  const fm = mat(PAL.coral, 0.6)
  function wheel(z: number) {
    const wg = new THREE.Group()
    const t = torus(0.34, 0.08, mat(PAL.dark, 0.5), 0, 0, 0)
    wg.add(t); wg.rotation.y = Math.PI / 2; wg.position.set(0, 0.34, z)
    return { wg, t }
  }
  const { wg: w1g, t: t1 } = wheel(0.42)
  const { wg: w2g, t: t2 } = wheel(-0.42)
  g.add(w1g); g.add(w2g)
  g.add(box(0.1, 0.1, 0.9, fm, 0, 0.5, 0))
  g.add(box(0.1, 0.4, 0.1, fm, 0, 0.55, 0.42))
  g.add(box(0.5, 0.08, 0.08, mat(PAL.dark, 0.5), 0, 0.78, 0.42))
  const rider = person(PAL.blue, PAL.skin, 3); rider.scale.setScalar(0.82); rider.position.set(0, 0.55, -0.1); g.add(rider)
  ;(rider as any)._anim = (o: any, t: number) => {
    o._legL.rotation.x = Math.sin(t * 7) * 0.4
    o._legR.rotation.x = -Math.sin(t * 7) * 0.4
    o._armL.rotation.x = -0.5
    o._armR.rotation.x = -0.5
  }
  g.add(box(0.36, 0.28, 0.3, mat(PAL.sun, 0.7), 0, 0.62, 0.55))
  return { g, wheels: [t1, t2], rider }
}

export function bird() {
  const g = new THREE.Group(); const m = mat(PAL.dark, 0.6)
  const l = box(0.5, 0.06, 0.22, m, -0.26, 0, 0)
  const r = box(0.5, 0.06, 0.22, m, 0.26, 0, 0)
  g.add(l); g.add(r); g.add(box(0.2, 0.1, 0.34, m, 0, 0, 0))
  return { g, wings: [l, r] }
}

export function lamp() {
  const g = new THREE.Group()
  g.add(cyl(0.07, 0.09, 2.0, 6, mat(PAL.dark, 0.5), 0, 1.0, 0))
  g.add(box(0.5, 0.08, 0.08, mat(PAL.dark, 0.5), 0.18, 2.0, 0))
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xFFE9B0, emissive: 0xFFC65C, emissiveIntensity: 1.4, roughness: 0.4 })
  )
  bulb.position.set(0.34, 1.94, 0); g.add(bulb)
  return g
}

export const ART: Record<string, () => THREE.Group> = {
  square() {
    const g = new THREE.Group()
    g.add(island(9.5))

    // Central plaza — stone ring + fountain
    g.add(cyl(2.8, 2.9, 0.22, 20, mat(PAL.stone, 0.88), 0, 0.35, 0))
    g.add(cyl(2.0, 2.1, 0.32, 18, mat(PAL.water, 0.3, false), 0, 0.44, 0))
    g.add(cyl(0.22, 0.28, 1.1, 8, mat(PAL.stone, 0.85), 0, 0.77, 0))
    g.add(sph(0.22, mat(PAL.waterLight, 0.35, false), 0, 1.38, 0))

    // Stone paths radiating from plaza
    ;[0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(a => {
      const sp = stonePath(5)
      sp.position.set(Math.cos(a) * 4.2, 0.38, Math.sin(a) * 4.2)
      sp.rotation.y = a; g.add(sp)
    })

    // Houses with tiled purple/green roofs
    const roofM = mat(PAL.roofPurple, 0.72)
    const roofDM = mat(PAL.roofPurpleDark, 0.75)
    const roofGM = mat(PAL.roofGreen, 0.75)
    const h1 = house(2.8, 2.6, 2.8, mat(PAL.wall), roofM, roofDM)
    h1.position.set(-5.2, 0.35, -3.8); h1.rotation.y = 0.5; g.add(h1)
    const h2 = house(2.6, 3.0, 2.6, mat(PAL.wall2), roofGM)
    h2.position.set(5.0, 0.35, -4.2); h2.rotation.y = -0.4; g.add(h2)
    const h3 = house(2.4, 2.4, 2.4, mat(PAL.wall), roofM, roofDM)
    h3.position.set(0.3, 0.35, -6.2); g.add(h3)
    const h4 = house(2.2, 2.6, 2.2, mat(PAL.wall2), mat(PAL.roofBrown, 0.78))
    h4.position.set(-6.8, 0.35, -0.8); h4.rotation.y = 0.9; g.add(h4)
    const h5 = house(2.0, 2.4, 2.0, mat(PAL.wall), roofM, roofDM)
    h5.position.set(6.6, 0.35, -0.4); h5.rotation.y = -0.9; g.add(h5)

    // Lush trees at corners
    ;[[6.2, 3.2], [-6.8, 2.8], [-6.0, -6.0], [6.4, -5.8]].forEach(([x, z]) => {
      const t = tree(1.1, PAL.leafA); t.position.set(x, 0.35, z); g.add(t)
    })
    // Small feature trees
    ;[[-3.0, -7.5], [3.2, -7.8]].forEach(([x, z]) => {
      const t = tree(0.8, PAL.leafB); t.position.set(x, 0.35, z); g.add(t)
    })

    // Crop/garden beds on the island edges
    const cr1 = cropRow(5.5, 3, 0.62)
    cr1.position.set(-5.5, 0.36, 3.5); cr1.rotation.y = 0.3; g.add(cr1)
    const cr2 = cropRow(4, 2, 0.62)
    cr2.position.set(5.2, 0.36, 3.2); cr2.rotation.y = -0.2; g.add(cr2)

    // Fences along garden beds
    const f1 = fence(5.2); f1.position.set(-5.4, 0.35, 5.0); g.add(f1)
    const f2 = fence(3.8); f2.position.set(5.1, 0.35, 4.6); f2.rotation.y = 0.1; g.add(f2)

    // Baskets near gardens
    ;[[-4.8, 3.8], [-3.8, 4.6], [4.5, 4.0]].forEach(([bx, bz]) => {
      const b = basket(); b.position.set(bx, 0.35, bz); g.add(b)
    })

    // Flowers scattered
    const fl1 = flowers(8, 3.5); fl1.position.set(3.5, 0.35, 1.5); g.add(fl1)
    const fl2 = flowers(6, 2.5); fl2.position.set(-4.2, 0.35, 1.8); g.add(fl2)

    // Potted plants at house entrances
    ;[[-5.2, -1.5], [-4.4, -1.5], [4.0, -2.0], [5.8, -2.0]].forEach(([px, pz]) => {
      const p = pot(); p.position.set(px, 0.35, pz); p.scale.setScalar(0.8); g.add(p)
    })

    // People milling in the square
    const spots = [[-2.4, 0.8], [2.2, -0.6], [3.0, 1.8], [-2.8, 2.0], [0.2, 3.0], [-0.4, -1.0]]
    const bodyCols = [0x6B9E5E, 0x4A78A8, 0x9E6B4A, 0x7E5A9E, 0x9E8B4A, 0x4A9E7E]
    const skins = [PAL.skin, PAL.skin2, PAL.skin, PAL.skin2, PAL.skin2, PAL.skin]
    spots.forEach(([px, pz], i) => {
      const pr = person(bodyCols[i], skins[i], i)
      pr.position.set(px, 0.35, pz); pr.rotation.y = i * 1.1; g.add(pr)
      ;(pr as any)._anim = (o: any, t: number) => {
        const offset = i * 2.3
        o._head.rotation.y = Math.sin(t * 1.5 + offset) * 0.4
        o._armL.rotation.z = Math.sin(t * 2 + offset) * 0.1
        o._armR.rotation.z = -Math.sin(t * 2 + offset) * 0.1
      }
    })
    return g
  },

  borrow() {
    const g = new THREE.Group()
    g.add(island(7.0))

    // House with purple roof
    const h = house(3.2, 3.0, 3.0, mat(PAL.wall), mat(PAL.roofPurple, 0.72), mat(PAL.roofPurpleDark, 0.75))
    h.position.set(0, 0.35, -2.6); g.add(h)

    // Wooden porch/deck
    g.add(box(4.2, 0.14, 1.8, mat(PAL.wood, 0.85), 0, 0.43, -0.5))
    ;[-2.0, 2.0].forEach(x => g.add(cyl(0.08, 0.08, 0.9, 6, mat(PAL.wood2, 0.8), x, 0.85, -0.5)))
    g.add(box(4.4, 0.08, 0.08, mat(PAL.woodLight, 0.8), 0, 1.3, -0.5))

    // Stone path to door
    const sp = stonePath(6); sp.position.set(0, 0.36, 1.2); sp.rotation.y = Math.PI / 2; g.add(sp)

    // Two people exchanging a tool
    const lender = person(0x6B7E4A, PAL.skin2, 2); lender.position.set(-1.2, 0.35, 0.4); lender.rotation.y = 0.7; g.add(lender)
    ;(lender as any)._anim = (o: any, t: number) => {
      o._armR.rotation.x = -0.5 + Math.sin(t * 2) * 0.1
      o._head.rotation.y = Math.sin(t) * 0.1
    }
    const borrower = person(0x4A6E9E, PAL.skin, 5); borrower.position.set(1.2, 0.35, 0.7); borrower.rotation.y = -0.8; g.add(borrower)
    ;(borrower as any)._anim = (o: any, t: number) => {
      o._armL.rotation.x = -0.4 - Math.sin(t * 2) * 0.1
    }

    // Tool (drill) floating between them
    const drill = new THREE.Group()
    drill.add(box(0.68, 0.32, 0.28, mat(PAL.dark, 0.6), 0, 0, 0))
    const bit = cyl(0.055, 0.055, 0.48, 8, mat(0xC4C4CC, 0.3)); bit.rotation.z = Math.PI / 2; bit.position.set(0.52, 0, 0); drill.add(bit)
    drill.add(box(0.24, 0.38, 0.26, mat(PAL.dark, 0.6), -0.14, -0.33, 0))
    drill.add(box(0.28, 0.18, 0.32, mat(PAL.sun, 0.6), 0.14, 0.02, 0))
    drill.position.set(0, 1.38, 0.55); g.add(drill)
    ;(drill as any)._anim = (o: any, t: number) => { o.position.y = 1.38 + Math.sin(t * 3) * 0.05 }

    // Garden beds along side
    const cr = cropRow(4.5, 3, 0.62); cr.position.set(4.0, 0.36, 1.0); cr.rotation.y = 0.15; g.add(cr)

    // Fence around garden
    const f = fence(4.5); f.position.set(4.0, 0.35, -0.8); g.add(f)
    const f2 = fence(3.5); f2.position.set(4.0, 0.35, 2.8); f2.rotation.y = Math.PI / 2; g.add(f2)

    // Baskets with produce
    ;[[3.2, 1.6], [4.8, 1.2], [5.0, 2.8]].forEach(([bx, bz]) => {
      const b = basket(0.28, 0.32); b.position.set(bx, 0.35, bz); g.add(b)
    })

    // Trees
    const t1 = tree(1.0, PAL.leafA); t1.position.set(-5.0, 0.35, -1.2); g.add(t1)
    const t2 = tree(0.85, PAL.leafB); t2.position.set(3.8, 0.35, -3.0); g.add(t2)

    // Pond corner
    const p = pond(1.2, 0.9); p.position.set(-4.2, 0.35, 2.5); g.add(p)
    const fl = flowers(5, 2.0); fl.position.set(-3.8, 0.35, 4.2); g.add(fl)

    return g
  },

  give() {
    const g = new THREE.Group()
    g.add(island(7.0))

    // House — green roof this time
    const h = house(3.0, 3.0, 3.0, mat(PAL.wall2), mat(PAL.roofGreen, 0.75))
    h.position.set(1.8, 0.35, -2.6); g.add(h)

    // Wide stoop / porch
    g.add(box(3.2, 0.16, 1.4, mat(PAL.stone, 0.88), 1.8, 0.43, -0.7))
    const sp = stonePath(5); sp.position.set(0, 0.36, 0.8); sp.rotation.y = Math.PI / 2; g.add(sp)

    // Stack of chairs (give-away)
    const chairColors = [0xC08040, 0xA86830, 0xB07035]
    for (let i = 0; i < 3; i++) {
      const c = new THREE.Group(); const cm = mat(chairColors[i], 0.88)
      c.add(box(0.72, 0.1, 0.72, cm, 0, 0.5, 0))
      c.add(box(0.72, 0.7, 0.1, cm, 0, 0.86, -0.3))
      ;[-0.27, 0.27].forEach(x => [-0.27, 0.27].forEach(z => c.add(box(0.09, 0.5, 0.09, cm, x, 0.25, z))))
      c.position.set(-2.0 + i * 0.2, i * 0.62 + 0.35, 0.5 - i * 0.14)
      c.rotation.y = i * 0.22; g.add(c)
    }

    // Giver person
    const giver = person(0x5A9E6A, PAL.skin, 3); giver.position.set(0.4, 0.35, 1.2); giver.rotation.y = -0.5; g.add(giver)
    ;(giver as any)._anim = (o: any, t: number) => {
      o._armR.rotation.z = 0.5 + Math.sin(t * 4) * 0.2
      o._armR.rotation.x = -0.3
    }

    // "FREE" sign on stake
    const sign = new THREE.Group()
    sign.add(cyl(0.055, 0.055, 1.1, 6, mat(PAL.wood, 0.8), 0, 0.55, 0))
    sign.add(box(1.1, 0.52, 0.08, mat(0xFFF8E0, 0.7), 0, 1.18, 0))
    sign.position.set(-3.6, 0.35, 1.5); g.add(sign)

    // Large crop field on left side
    const cr = cropRow(6.0, 4, 0.65); cr.position.set(-3.8, 0.36, -1.5); cr.rotation.y = 0.1; g.add(cr)

    // Fences bordering field
    const f1 = fence(6.0); f1.position.set(-3.8, 0.35, 0.8); g.add(f1)
    const f2 = fence(4.5); f2.position.set(-6.2, 0.35, -1.2); f2.rotation.y = Math.PI / 2; g.add(f2)

    // Baskets of produce
    ;[[-5.2, -2.5], [-4.2, -3.2], [-5.8, -3.5]].forEach(([bx, bz]) => {
      const b = basket(0.3, 0.38); b.position.set(bx, 0.36, bz); g.add(b)
    })

    // Trees
    const t1 = tree(1.05, PAL.leafC); t1.position.set(4.8, 0.35, 1.6); g.add(t1)
    const t2 = tree(0.88, PAL.leafA); t2.position.set(4.2, 0.35, -4.0); g.add(t2)

    // Pond with lily pads
    const p = pond(1.4, 1.1); p.position.set(3.8, 0.35, 3.2); g.add(p)

    // Potted plants on porch
    ;[[0.8, -1.2], [2.8, -1.2]].forEach(([px, pz]) => {
      const pp = pot(PAL.flower); pp.position.set(px, 0.36, pz); pp.scale.setScalar(0.75); g.add(pp)
    })
    const fl = flowers(7, 2.8); fl.position.set(4.5, 0.36, 4.5); g.add(fl)

    return g
  },

  workshop() {
    const g = new THREE.Group()
    g.add(island(7.5))

    // Main workshop building — open-sided with brown roof
    const wb = mat(PAL.wall, 0.85), wr = mat(PAL.roofBrown, 0.75)
    const h = house(4.0, 2.8, 3.2, wb, wr); h.position.set(0, 0.35, -2.8); g.add(h)

    // Open-air workbench
    g.add(box(3.2, 0.2, 1.2, mat(PAL.wood, 0.88), 0, 1.35, 0.5))
    ;[-1.5, 1.5].forEach(x => [-0.5, 0.5].forEach(z => g.add(box(0.18, 0.96, 0.18, mat(PAL.wood2, 0.88), x, 0.87, z + 0.5))))

    // Bike on workbench (upside-down for repair)
    const bike = new THREE.Group(); const bm = mat(PAL.blue, 0.65)
    const bw1 = torus(0.58, 0.09, bm, -0.95, 0, 0)
    const bw2 = torus(0.58, 0.09, bm, 0.95, 0, 0)
    bike.add(bw1); bike.add(bw2)
    bike.add(box(1.8, 0.1, 0.1, mat(PAL.coral, 0.72), 0, 0.18, 0))
    bike.add(box(0.1, 0.72, 0.1, mat(PAL.coral, 0.72), 0, 0.42, 0))
    bike.position.set(0, 1.88, 0.5); g.add(bike)

    // Stone path
    const sp = stonePath(7); sp.position.set(0, 0.36, 3.0); g.add(sp)

    // Workers
    const p1 = person(0x4A6E9E, PAL.skin, 1); p1.position.set(-1.8, 0.35, 0.8); p1.rotation.y = 0.5; g.add(p1)
    ;(p1 as any)._anim = (o: any, t: number) => {
       o._armR.rotation.x = -0.8 + Math.sin(t * 8) * 0.2
       o._head.rotation.x = 0.3
    }
    const p2 = person(0x7E5A4E, PAL.skin2, 4); p2.position.set(1.8, 0.35, 0.8); p2.rotation.y = -0.5; g.add(p2)
    ;(p2 as any)._anim = (o: any, t: number) => {
       o._armL.rotation.x = -0.6 + Math.sin(t * 6) * 0.1
       o._head.rotation.x = 0.2
    }
    // Third person watching
    const p3 = person(0x5E7E4A, PAL.skin, 2); p3.position.set(0, 0.35, 2.2); p3.rotation.y = Math.PI; g.add(p3)
    ;(p3 as any)._anim = (o: any, t: number) => {
       o._head.rotation.y = Math.sin(t * 2) * 0.3
    }

    // Tool boxes / crates on ground
    ;[[-2.5, 1.4, 0], [-3.0, 0.9, 1.0]].forEach(([bx, by, bz]) => {
      const cr = box(0.7, 0.6, 0.5, mat(PAL.wood2, 0.85), bx, by, bz); g.add(cr)
    })

    // Crop rows / garden on one side
    const cr = cropRow(5.0, 3, 0.62); cr.position.set(-4.8, 0.36, 0.0); cr.rotation.y = Math.PI / 2; g.add(cr)
    const f1 = fence(5.2); f1.position.set(-6.2, 0.35, 0.0); f1.rotation.y = Math.PI / 2; g.add(f1)

    // Trees framing scene
    ;[[4.8, -4.2], [-5.2, -4.0], [5.2, 2.8], [-5.0, 3.5]].forEach(([x, z], i) => {
      const t = tree(0.9 + i * 0.08, i % 2 === 0 ? PAL.leafA : PAL.leafB); t.position.set(x, 0.35, z); g.add(t)
    })

    // Pond
    const p = pond(1.3, 1.0); p.position.set(4.8, 0.35, 2.5); g.add(p)
    const fl = flowers(6, 2.2); fl.position.set(5.5, 0.36, 4.2); g.add(fl)

    return g
  },

  cleanup() {
    const g = new THREE.Group()
    g.add(island(7.0))

    // Overgrown lot — lots of crop rows being tended
    const cr1 = cropRow(7.0, 5, 0.64); cr1.position.set(-1.5, 0.36, -2.5); g.add(cr1)
    const cr2 = cropRow(4.0, 3, 0.62); cr2.position.set(-3.8, 0.36, 2.5); cr2.rotation.y = 0.2; g.add(cr2)

    // Wooden fence being repaired
    const f1 = fence(6.0); f1.position.set(0, 0.35, -5.5); g.add(f1)
    const f2 = fence(3.5); f2.position.set(-5.8, 0.35, -2.8); f2.rotation.y = Math.PI / 2; g.add(f2)
    // Fallen fence post (detail)
    const fp = box(0.1, 1.0, 0.1, mat(PAL.wood, 0.85), 2.8, 0.38, -5.5)
    fp.rotation.z = 0.35; g.add(fp)

    // Small shed/storage
    const shed = house(2.2, 2.0, 2.0, mat(PAL.wall2), mat(PAL.roofOrange, 0.75))
    shed.position.set(4.5, 0.35, -3.5); shed.rotation.y = -0.4; g.add(shed)

    // Three cleanup workers with brooms
    const cols = [0x5E8E5A, 0xBB6644, 0x4A6A9E]
    const skins = [PAL.skin2, PAL.skin, PAL.skin2]
    ;[[-1.8, 0.8], [0.4, 1.2], [2.0, 0.5]].forEach(([px, pz], i) => {
      const pr = person(cols[i], skins[i], i); pr.position.set(px, 0.35, pz); pr.rotation.y = 0.3 + i * 0.5
      // broom
      const br = cyl(0.045, 0.045, 1.5, 6, mat(PAL.wood, 0.8), 0, -0.2, 0.3); br.rotation.z = 0.45; (pr as any)._armR.add(br)
      const bhead = box(0.4, 0.14, 0.22, mat(PAL.leafD, 0.8), 0.42, -0.75, 0.3); bhead.rotation.z = 0.45; (pr as any)._armR.add(bhead)
      ;(pr as any)._anim = (o: any, t: number) => {
         o._armR.rotation.x = Math.sin(t * 5 + i) * 0.2
         o._armR.rotation.z = 0.2
         o._head.rotation.x = 0.2
      }
      g.add(pr)
    })

    // Trash bags
    g.add(sph(0.42, mat(PAL.dark, 0.7), -2.6, 0.77, 0.8))
    g.add(sph(0.38, mat(0x303838, 0.7), 3.0, 0.73, 1.5))

    // Baskets of debris
    ;[[-4.0, 3.5], [1.6, 3.2]].forEach(([bx, bz]) => {
      const b = basket(0.3, 0.35); b.position.set(bx, 0.35, bz); g.add(b)
    })

    // Trees
    const t1 = tree(1.0, PAL.leafA); t1.position.set(3.5, 0.35, 2.8); g.add(t1)
    const t2 = tree(0.82, PAL.leafC); t2.position.set(-5.5, 0.35, 1.8); g.add(t2)

    // Stone path
    const sp = stonePath(6); sp.position.set(2.0, 0.36, -1.5); sp.rotation.y = 0.4; g.add(sp)

    const fl = flowers(8, 3.5); fl.position.set(4.5, 0.36, 1.5); g.add(fl)

    return g
  },

  movein() {
    const g = new THREE.Group()
    g.add(island(7.0))

    // New home — warm yellow-roof house
    const h = house(3.4, 3.2, 3.2, mat(PAL.wall), mat(PAL.roofPurple, 0.72), mat(PAL.roofPurpleDark, 0.75))
    h.position.set(0, 0.35, -2.4); g.add(h)

    // Stone path to front door
    const sp = stonePath(8); sp.position.set(0, 0.36, 1.5); sp.rotation.y = Math.PI / 2; g.add(sp)

    // Moving boxes (stacked + scattered)
    const bcol = [0xBE9252, 0xD4A862, 0xAA8040]
    ;[[-2.2, 0.87, 0.7, 0], [-1.6, 0.87, 1.6, 0.3], [-2.0, 1.77, 1.1, -0.18]].forEach(([bx, by, bz, ry], i) => {
      const b = box(0.92, 0.92, 0.92, mat(bcol[i], 0.88), bx, by, bz); b.rotation.y = ry; g.add(b)
    })
    // Mover: carries a box from the pile to the front door, then walks back for the next one.
    const mover = person(0xA8842C, PAL.skin2, 1); mover.position.set(-0.9, 0.35, 1.4); g.add(mover)
    const carried = box(0.66, 0.46, 0.52, mat(bcol[1], 0.88), 0, 1.74, 0.18); mover.add(carried)
    const from = { x: -0.9, z: 1.4 }, to = { x: 0, z: -0.45 }
    const ease = (u: number) => u * u * (3 - 2 * u)
    ;(mover as any)._anim = (o: any, t: number) => {
      const cycle = (t * 0.2) % 2.4 // walk in (1), pause (0.2), walk back (1), pause (0.2)
      const goingIn = cycle < 1.2
      const leg = goingIn ? cycle : cycle - 1.2
      const moving = leg < 1
      const k = ease(Math.min(1, leg))
      const a = goingIn ? from : to, b = goingIn ? to : from
      o.position.x = a.x + (b.x - a.x) * k
      o.position.z = a.z + (b.z - a.z) * k
      o.rotation.y = Math.atan2(b.x - a.x, b.z - a.z)
      const step = moving ? Math.sin(t * 9) * 0.45 : 0
      o._legL.rotation.x = step
      o._legR.rotation.x = -step
      o.position.y = 0.35 + (moving ? Math.abs(Math.sin(t * 9)) * 0.04 : 0)
      carried.visible = goingIn
      if (goingIn) {
        // Both arms up, holding the box above the head (visible from behind too).
        o._armL.rotation.set(-2.75, 0, 0)
        o._armR.rotation.set(-2.75, 0, 0)
      } else {
        o._armL.rotation.set(-step * 0.8, 0, 0)
        o._armR.rotation.set(step * 0.8, 0, 0)
      }
    }

    // Welcoming neighbour, waving with a raised arm.
    const welcomer = person(0x7E5A9E, PAL.skin, 4); welcomer.position.set(2.0, 0.35, 0.7); welcomer.rotation.y = -1.0; g.add(welcomer)
    ;(welcomer as any)._anim = (o: any, t: number) => {
      o._armL.rotation.set(0, 0, -2.55 + Math.sin(t * 7) * 0.35)
      o._head.rotation.y = Math.sin(t * 1.2) * 0.15
    }
    // Second neighbour: glances at the newcomer and waves now and then.
    const n2 = person(0x5A8E6A, PAL.skin2, 0); n2.position.set(2.6, 0.35, 1.8); n2.rotation.y = -0.7; g.add(n2)
    ;(n2 as any)._anim = (o: any, t: number) => {
      o._head.rotation.y = Math.sin(t * 1.5) * 0.25
      const waving = Math.sin(t * 0.8) > 0.4
      o._armR.rotation.set(0, 0, waving ? 2.55 + Math.sin(t * 7) * 0.35 : 0)
    }

    // Welcome plants on porch
    ;[[-0.8, -1.0], [0.8, -1.0]].forEach(([px, pz]) => {
      const pp = pot(PAL.leafD); pp.position.set(px, 0.36, pz); g.add(pp)
    })

    // Garden that comes with the house
    const cr = cropRow(5.0, 3, 0.62); cr.position.set(-4.5, 0.36, 1.0); cr.rotation.y = 0.1; g.add(cr)
    const f = fence(5.2); f.position.set(-4.5, 0.35, 2.8); g.add(f)

    // Trees
    const t1 = tree(1.1, PAL.leafA); t1.position.set(-5.5, 0.35, 0.5); g.add(t1)
    const t2 = tree(0.9, PAL.leafB); t2.position.set(4.8, 0.35, -2.5); g.add(t2)
    const t3 = tree(0.75, PAL.leafC); t3.position.set(4.2, 0.35, 2.8); g.add(t3)

    // Pond / small garden feature
    const p = pond(1.1, 0.85); p.position.set(4.5, 0.35, 4.0); g.add(p)
    const fl = flowers(7, 3.0); fl.position.set(4.8, 0.36, 5.5); g.add(fl)

    return g
  },
}

