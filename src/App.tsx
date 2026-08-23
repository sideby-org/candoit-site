import { useState, useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'

const SCENES = [
  {
    id: 'square', art: 'square', pos: [0, 0, 4] as [number, number, number],
    off: [0, 8, 17] as [number, number, number], accent: '#FF6A3D',
    eyebrow: 'Your neighborhood, live',
    title: 'A digital square for the people next door.',
    body: 'candoit is where your street shows up — offers, asks, events, and neighbors, all in one friendly place. No forms. Just say what you need.',
    tags: ['Mutual aid', 'Events', 'Give & borrow', 'Real neighbors'],
  },
  {
    id: 'borrow', art: 'borrow', pos: [-16, 0, -9] as [number, number, number],
    off: [-4.5, 4.2, 9] as [number, number, number], accent: '#FF6A3D',
    eyebrow: 'Chat-first coordination',
    title: '"I need a drill for an hour."',
    body: "Type it like you'd text a friend. candoit finds who nearby has one to lend — and sets up the hand-off. Borrowing beats buying.",
    tags: ['Tool library', 'Borrow nearby'],
    chat: [
      { who: 'you', t: 'i need a drill for an hour today' },
      { who: 'bot', t: '3 neighbors within 4 min have one 👇' },
      { listing: { ic: '🛠️', bg: '#FF6A3D', b: 'Cordless drill · Marta, Rose St.', s: 'Free to borrow · available till 6pm' } },
    ],
  },
  {
    id: 'give', art: 'give', pos: [15, 0, -14] as [number, number, number],
    off: [5, 4.6, 9] as [number, number, number], accent: '#2FA98C',
    eyebrow: 'From a sentence to a listing',
    title: '"I\'m giving away four chairs."',
    body: 'One line becomes a ready-to-post listing — photo prompt, pickup window, and a map pin — so good stuff finds a new home instead of the curb.',
    tags: ['Give away', 'Stoop sale', 'Reuse'],
    chat: [
      { who: 'you', t: 'giving away 4 wooden chairs, porch pickup' },
      { who: 'bot', t: 'Drafted your listing — post it?' },
      { listing: { ic: '🪑', bg: '#2FA98C', b: '4 wooden chairs · Free', s: 'Porch pickup · 12 Elm Ave · today–Sun' } },
    ],
  },
  {
    id: 'workshop', art: 'workshop', pos: [-1, 0, -29] as [number, number, number],
    off: [0.5, 4.6, 9.5] as [number, number, number], accent: '#3E92CC',
    eyebrow: 'Turn an idea into an event',
    title: '"I want to host a bike-repair workshop."',
    body: "candoit spins up an event draft — time, place, what to bring, RSVPs — and lets the neighbors who'd love it know. You just bring the wrenches.",
    tags: ['Host events', 'Skill-share', 'RSVPs'],
    chat: [
      { who: 'you', t: 'want to host a bike repair workshop sat morning' },
      { who: 'bot', t: 'Event draft ready + 9 neighbors interested' },
      { listing: { ic: '🚲', bg: '#3E92CC', b: 'Bike Repair Workshop', s: 'Sat 10am · Corner Park · bring your bike' } },
    ],
  },
  {
    id: 'cleanup', art: 'cleanup', pos: [-17, 0, -34] as [number, number, number],
    off: [-4.5, 4.6, 9] as [number, number, number], accent: '#2FA98C',
    eyebrow: 'Show up for each other',
    title: 'Small asks add up to a better block.',
    body: 'A stray "can anyone help clean the lot Sunday?" becomes a crew. candoit turns quiet good intentions into people standing shoulder to shoulder.',
    tags: ['Volunteer', 'Community care'],
    chat: [
      { who: 'you', t: 'anyone free to help clean the lot sunday?' },
      { who: 'bot', t: "You've got a crew — 6 said yes ✋" },
      { listing: { ic: '🧹', bg: '#2FA98C', b: 'Sunday Lot Cleanup', s: '11am · gloves + bags provided' } },
    ],
  },
  {
    id: 'movein', art: 'movein', pos: [15, 0, -37] as [number, number, number],
    off: [5, 4.6, 9] as [number, number, number], accent: '#FFC65C',
    eyebrow: 'Belong from day one',
    title: 'New here? The block already knows your name.',
    body: 'Just moved in? candoit greets you, points you to nearby help, and quietly connects you with neighbors.',
    tags: ['Welcome', 'Connect', 'Belong'],
    chat: [
      { who: 'you', t: 'just moved to 8 Rose St, what should i know?' },
      { who: 'bot', t: "Welcome! Here's your block, plus 2 hellos 👋" },
      { listing: { ic: '👋', bg: '#FFC65C', b: 'Welcome to Rose St.', s: '2 neighbors said hi · free moving cart nearby' } },
    ],
  },
  {
    id: 'join', art: null, pos: [0, 0, -12] as [number, number, number],
    off: [0, 26, 30] as [number, number, number], accent: '#FF6A3D', cta: true,
    eyebrow: 'candoit',
    title: 'Say it. candoit does it.',
    body: 'Everything your neighborhood can be — lending, giving, gathering, showing up — starts with one plain sentence. Come find your square.',
    tags: null,
  },
]

const PAL = {
  // island / ground
  islandTop: 0xD4C08A, islandSide: 0xB89E68, islandRim: 0xCBAF78,
  soil: 0xC8A86A, soilDark: 0xB08850,
  // vegetation
  leafA: 0x4A7A42, leafB: 0x5C9050, leafC: 0x3D6438, leafD: 0x6AAE5A, leafE: 0x3A5830,
  crop: 0x4E864C, cropDark: 0x3C6A3A, cropLight: 0x62A458,
  // buildings
  wall: 0xFAF0D8, wall2: 0xF5E4BC, wallBeam: 0xC49A60,
  roofPurple: 0x7B6BAA, roofPurpleDark: 0x5C4F88, roofPurpleLight: 0x9080C0,
  roofBrown: 0x8B5E38, roofGreen: 0x4A7848, roofOrange: 0xD4703A,
  // wood & stone
  wood: 0x9B6E3C, wood2: 0x7A5228, woodLight: 0xB8854A,
  stone: 0xC8B890, stoneDark: 0xA89870, stonePath: 0xD4C8A0,
  // water
  water: 0x4E9E98, waterDark: 0x3A7872, waterLight: 0x72BEB8,
  // people & detail
  skin: 0xF0C898, skin2: 0xD4A070,
  hatStraw: 0xDCBE6A, hatDark: 0xB89848,
  basket: 0xBE8228, basketDark: 0x9A6418,
  flower: 0xC080D8, flowerYellow: 0xF0CC44, flowerPink: 0xE87898,
  // accents (UI bubbles etc.)
  coral: 0xFF6B3B, green: 0x1FC59A, blue: 0x2FA6F0, sun: 0xFFC63C,
  purple: 0x9B6FE6, pink: 0xFF7FA8,
  dark: 0x3A3038, table: 0xEEDFB8,
  // aliases kept for courier/bird/lamp
  wood2Alias: 0x7A5228,
}

const MSG: Record<string, string> = {
  square: 'hey, neighbor 👋', borrow: 'I need a drill', give: 'free chairs!',
  workshop: 'bike workshop?', cleanup: 'help clean the lot?', movein: 'just moved in!',
}
const MSGCOL: Record<string, string> = {
  square: '#FF6B3B', borrow: '#FF6B3B', give: '#12B48C',
  workshop: '#2FA6F0', cleanup: '#12B48C', movein: '#E0A21F',
}

function mat(color: number, rough = 0.72, flat = true) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, flatShading: flat })
}

function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
  g.position.set(x, y, z); g.castShadow = g.receiveShadow = true; return g
}
function cyl(rt: number, rb: number, h: number, seg: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m)
  g.position.set(x, y, z); g.castShadow = g.receiveShadow = true; return g
}
function sph(r: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const g = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m)
  g.position.set(x, y, z); g.castShadow = g.receiveShadow = true; return g
}
function cone(r: number, h: number, seg: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const g = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m)
  g.position.set(x, y, z); g.castShadow = g.receiveShadow = true; return g
}
function torus(r: number, t: number, m: THREE.Material, x = 0, y = 0, z = 0) {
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
  // tiled hip roof — main slope + ridge
  const rW = w * 1.18, rD = d * 1.18, rH = h * 0.72
  const rm = roofDarkM || mat(PAL.roofPurpleDark, 0.75)
  g.add(box(rW, 0.1, rD, roofM, 0, h + 0.05, 0))       // flat ceiling
  // four roof planes (hip roof)
  const slope = new THREE.Group()
  const pF = box(rW, 0.1, rD * 0.55, roofM, 0, 0, 0)
  pF.rotation.x = -Math.PI * 0.18; pF.position.set(0, h + rH * 0.38, rD * 0.25); slope.add(pF)
  const pB = box(rW, 0.1, rD * 0.55, roofM, 0, 0, 0)
  pB.rotation.x = Math.PI * 0.18; pB.position.set(0, h + rH * 0.38, -rD * 0.25); slope.add(pB)
  const pL = box(rD * 0.55, 0.1, rW * 0.4, rm, 0, 0, 0)
  pL.rotation.z = Math.PI * 0.18; pL.position.set(-rW * 0.38, h + rH * 0.22, 0); slope.add(pL)
  const pR = box(rD * 0.55, 0.1, rW * 0.4, rm, 0, 0, 0)
  pR.rotation.z = -Math.PI * 0.18; pR.position.set(rW * 0.38, h + rH * 0.22, 0); slope.add(pR)
  // ridge cap
  g.add(box(w * 0.6, 0.16, 0.16, rm, 0, h + rH * 0.68, 0))
  g.add(slope)
  // overhang lip
  g.add(box(rW + 0.2, 0.12, 0.12, rm, 0, h + 0.06, rD / 2 + 0.06))
  g.add(box(rW + 0.2, 0.12, 0.12, rm, 0, h + 0.06, -rD / 2 - 0.06))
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

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r); g.closePath()
}
function makeBubble(text: string, color: string) {
  const fs = 46, pad = 30
  const meas = document.createElement('canvas').getContext('2d')!
  meas.font = `700 ${fs}px 'DM Sans', -apple-system, sans-serif`
  const tw = meas.measureText(text).width
  const w = Math.ceil(tw + pad * 2), h = fs + pad * 2 + 22
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d')!
  g.font = `700 ${fs}px 'DM Sans', -apple-system, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'
  g.shadowColor = 'rgba(40,28,16,.28)'; g.shadowBlur = 22; g.shadowOffsetY = 8
  roundRect(g, 8, 8, w - 16, h - 34, 30); g.fillStyle = '#ffffff'; g.fill()
  g.shadowColor = 'transparent'
  g.beginPath(); g.moveTo(w / 2 - 18, h - 30); g.lineTo(w / 2, h - 6); g.lineTo(w / 2 + 18, h - 30)
  g.closePath(); g.fillStyle = '#ffffff'; g.fill()
  g.lineWidth = 7; g.strokeStyle = color; roundRect(g, 8, 8, w - 16, h - 34, 30); g.stroke()
  g.fillStyle = color; g.fillText(text, w / 2, (h - 26) / 2 + 2)
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
  const scl = 2.0; sp.scale.set(scl * w / h, scl, 1)
  return sp
}

function cyclist() {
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

function bird() {
  const g = new THREE.Group(); const m = mat(PAL.dark, 0.6)
  const l = box(0.5, 0.06, 0.22, m, -0.26, 0, 0)
  const r = box(0.5, 0.06, 0.22, m, 0.26, 0, 0)
  g.add(l); g.add(r); g.add(box(0.2, 0.1, 0.34, m, 0, 0, 0))
  return { g, wings: [l, r] }
}

function lamp() {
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

const ART: Record<string, () => THREE.Group> = {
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
    // Box being carried
    const mover = person(0xA8842C, PAL.skin2, 1); mover.position.set(0.5, 0.35, 1.1); mover.rotation.y = -0.4
    const carried = box(0.72, 0.72, 0.72, mat(bcol[0], 0.88), 0, 0.1, 0.42); (mover as any)._armR.add(carried); g.add(mover)
    ;(mover as any)._anim = (o: any, t: number) => {
      o._armL.rotation.x = -0.8
      o._armR.rotation.x = -0.8
      o.position.z = 1.1 + Math.sin(t * 2) * 0.1
    }

    // Welcoming neighbor — waving
    const welcomer = person(0x7E5A9E, PAL.skin, 4); welcomer.position.set(2.0, 0.35, 0.7); welcomer.rotation.y = -1.0; g.add(welcomer)
    ;(welcomer as any)._anim = (o: any, t: number) => {
      o._armL.rotation.z = -0.5 - Math.sin(t * 6) * 0.3
      o._armL.rotation.x = -0.5
    }
    // Second neighbor
    const n2 = person(0x5A8E6A, PAL.skin2, 0); n2.position.set(2.6, 0.35, 1.8); n2.rotation.y = -0.7; g.add(n2)
    ;(n2 as any)._anim = (o: any, t: number) => {
      o._head.rotation.y = Math.sin(t * 1.5) * 0.2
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

type ChatItem = { who: string; t: string } | { listing: { ic: string; bg: string; b: string; s: string } }

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [curScene, setCurScene] = useState(0)
  const [showHint, setShowHint] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [dark, setDark] = useState(false)
  const [noWebGL, setNoWebGL] = useState(false)
  const mouseRef = useRef({ x: 0, y: 0 })
  const afRef = useRef<number>(0)

  const isDark = useCallback((t?: string | null) => {
    return t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)
  }, [])

  useEffect(() => {
    let saved = ''
    try { saved = localStorage.getItem('candoit-theme') || '' } catch (e) { /* */ }
    const d = isDark(saved)
    setDark(d)
    if (saved) document.documentElement.setAttribute('data-theme', saved)
  }, [isDark])

  useEffect(() => {
    const canvas = canvasRef.current
    const track = trackRef.current
    if (!canvas || !track) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) { setLoaded(true); setNoWebGL(true); return }

    // Probe WebGL support on a throwaway canvas to avoid context-attribute conflicts
    // with the one Three.js will create on the real canvas.
    const probe = document.createElement('canvas')
    let probeOk = false
    try {
      probeOk = !!(probe.getContext('webgl') || probe.getContext('experimental-webgl'))
    } catch (e) { /* */ }
    if (!probeOk) { setNoWebGL(true); setLoaded(true); return }

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
    } catch (e) {
      setNoWebGL(true); setLoaded(true); return
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(innerWidth, innerHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    const N = SCENES.length
    track.style.height = (N * 100) + 'vh'

    // Build scene
    const scene = new THREE.Scene()
    const clock = new THREE.Clock()

    const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 48), mat(PAL.table, 1, false))
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.5; ground.receiveShadow = true; scene.add(ground)

    type AnimObj = THREE.Object3D & { _anim?: (o: THREE.Object3D, t: number) => void }
    const animated: AnimObj[] = []

    SCENES.forEach(s => {
      if (!s.art || !ART[s.art]) return
      const d = ART[s.art]()
      d.position.set(s.pos[0], s.pos[1], s.pos[2])
      if (s.art !== 'square') d.rotation.y = (Math.random() - 0.5) * 0.6
      d.traverse((child: any) => { if (child._anim) animated.push(child) })
      scene.add(d)
    })

    for (let i = 0; i < SCENES.length - 1; i++) {
      const a = SCENES[i].pos, b = SCENES[i + 1].pos
      if (!SCENES[i].art || !SCENES[i + 1].art) continue
      const mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2
      const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz) - 8
      if (len <= 0) continue
      const path = box(1.2, 0.1, len, mat(PAL.stone, 1), mx, -0.42, mz)
      path.rotation.y = Math.atan2(dx, dz); scene.add(path)
    }

    const bubbles: (THREE.Sprite & { _baseY: number; _ph: number })[] = []
    SCENES.forEach(s => {
      if (!s.art || !MSG[s.id]) return
      const b = makeBubble(MSG[s.id], MSGCOL[s.id]) as THREE.Sprite & { _baseY: number; _ph: number }
      const by = s.art === 'square' ? 5.9 : 5.0
      b.position.set(s.pos[0] + (s.art === 'square' ? 0 : 0.3), by, s.pos[2])
      b._baseY = by; b._ph = Math.random() * 6.28
      bubbles.push(b); scene.add(b)
    })

    const courierCurve = new THREE.CatmullRomCurve3(
      SCENES.filter(s => s.art).map(s => new THREE.Vector3(s.pos[0], 0, s.pos[2])),
      true, 'catmullrom', 0.4
    )
    const { g: courierGroup, wheels: courierWheels } = cyclist()
    courierGroup.traverse((child: any) => { if (child._anim) animated.push(child) })
    scene.add(courierGroup)

    type BirdObj = { g: THREE.Group; wings: THREE.Mesh[]; _r: number; _cx: number; _cz: number; _y: number; _sp: number; _ph: number }
    const birds: BirdObj[] = []
    for (let i = 0; i < 5; i++) {
      const { g: bg, wings } = bird()
      const bd: BirdObj = {
        g: bg, wings,
        _r: 10 + Math.random() * 18, _cx: (Math.random() - 0.5) * 20,
        _cz: -16 + (Math.random() - 0.5) * 26, _y: 16 + Math.random() * 8,
        _sp: 0.14 + Math.random() * 0.2, _ph: Math.random() * 6.28,
      }
      birds.push(bd); scene.add(bg)
    }

    ;[[3.6, 0, 2.2], [-3.6, 0, 2.6], [0.2, 0, -15], [-10, 0, -20], [11, 0, -24]].forEach(([x, , z]) => {
      const L = lamp(); L.position.set(x, 0, z); scene.add(L)
    })

    // Warm clay lighting — strong golden key, cool sky fill, warm bounce
    const hemi = new THREE.HemisphereLight(0xFFF8E8, 0xB8D4A0, 1.3); scene.add(hemi)
    scene.add(new THREE.AmbientLight(0xFFF4E0, 0.42))
    const key = new THREE.DirectionalLight(0xFFEAC0, 1.8)
    key.position.set(22, 35, 18); key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    const sc = key.shadow.camera as THREE.OrthographicCamera
    sc.near = 1; sc.far = 130; sc.left = -50; sc.right = 50; sc.top = 50; sc.bottom = -50
    key.shadow.bias = -0.0003; key.shadow.radius = 4; scene.add(key); scene.add(key.target)
    const fill = new THREE.DirectionalLight(0xC8E0F8, 0.55); fill.position.set(-18, 14, -10); scene.add(fill)
    const rim = new THREE.DirectionalLight(0xFFD8A8, 0.4); rim.position.set(4, 10, -34); scene.add(rim)

    const camPts: THREE.Vector3[] = [], lookPts: THREE.Vector3[] = []
    SCENES.forEach((s, i) => {
      const c = new THREE.Vector3(...s.pos)
      const f = c.clone().add(new THREE.Vector3(...s.off))
      camPts.push(f)
      lookPts.push(c.clone().add(new THREE.Vector3(0, 1.2, 0)))
      if (i < SCENES.length - 1) {
        const s2 = SCENES[i + 1]
        const c2 = new THREE.Vector3(...s2.pos)
        const f2 = c2.clone().add(new THREE.Vector3(...s2.off))
        const mid = f.clone().add(f2).multiplyScalar(0.5).add(new THREE.Vector3(0, 9, 3))
        camPts.push(mid)
        lookPts.push(c.clone().add(c2).multiplyScalar(0.5).add(new THREE.Vector3(0, 1, 0)))
      }
    })
    const camCurve = new THREE.CatmullRomCurve3(camPts, false, 'catmullrom', 0.5)
    const lookCurve = new THREE.CatmullRomCurve3(lookPts, false, 'catmullrom', 0.5)

    const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.5, 300)
    camera.position.copy(camCurve.getPoint(0))
    camera.lookAt(lookCurve.getPoint(0))

    const applyAtmosphere = (d: boolean) => {
      const bg = d ? 0x1A1410 : 0xE8D9C0
      scene.background = new THREE.Color(bg)
      scene.fog = new THREE.Fog(bg, 58, 150)
      renderer.toneMappingExposure = d ? 0.95 : 1.22
    }

    const savedTheme = (() => { try { return localStorage.getItem('candoit-theme') || '' } catch (e) { return '' } })()
    applyAtmosphere(isDark(savedTheme))

    const smooth = (t: number) => t * t * (3 - 2 * t)
    let curSceneLocal = -1, camT = 0, targetT = 0

    const scrollProgress = () => {
      if (!track) return 0
      const max = track.offsetHeight - innerHeight
      return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0
    }
    const updateTarget = () => {
      const p = scrollProgress()
      const seg = p * (N - 1), i = Math.min(N - 2, Math.floor(seg)), local = smooth(seg - i)
      targetT = (i + local) / (N - 1)
      const near = Math.round(seg)
      if (near !== curSceneLocal) {
        curSceneLocal = near
        setCurScene(near)
        setShowHint(p <= 0.02)
      }
    }

    // expose applyAtmosphere to theme toggle
    ;(window as unknown as Record<string, unknown>).__candoit_atmosphere = applyAtmosphere

    const frameLoop = () => {
      const dt = Math.min(2, clock.getDelta() * 60)
      updateTarget()
      camT += (targetT - camT) * (1 - Math.pow(0.86, dt))
      const t = Math.min(1, Math.max(0, camT))
      const pos = camCurve.getPoint(t), look = lookCurve.getPoint(t)
      camera.position.copy(pos); camera.lookAt(look)
      camera.translateX(mouseRef.current.x * 0.7)
      camera.translateY(-mouseRef.current.y * 0.45)
      const el = clock.elapsedTime
      for (const o of animated) o._anim?.(o, el)
      for (const b of bubbles) b.position.y = b._baseY + Math.sin(el * 1.3 + b._ph) * 0.18
      const u = (el * 0.017) % 1
      const cp = courierCurve.getPoint(u), tan = courierCurve.getTangent(u)
      courierGroup.position.set(cp.x, 0, cp.z)
      courierGroup.rotation.y = Math.atan2(tan.x, tan.z)
      courierWheels.forEach(w => { w.rotation.z = -el * 7 })
      for (const bd of birds) {
        const a = el * bd._sp + bd._ph
        bd.g.position.set(bd._cx + Math.cos(a) * bd._r, bd._y + Math.sin(el + bd._ph) * 0.6, bd._cz + Math.sin(a) * bd._r)
        bd.g.rotation.y = -a + Math.PI / 2
        const f = Math.sin(el * 10 + bd._ph) * 0.6
        bd.wings[0].rotation.z = f; bd.wings[1].rotation.z = -f
      }
      renderer.render(scene, camera)
      afRef.current = requestAnimationFrame(frameLoop)
    }
    afRef.current = requestAnimationFrame(frameLoop)
    setTimeout(() => setLoaded(true), 350)

    const onResize = () => {
      camera.aspect = innerWidth / innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(innerWidth, innerHeight)
    }
    const onMouse = (e: PointerEvent) => {
      mouseRef.current = {
        x: (e.clientX / innerWidth - 0.5) * 2,
        y: (e.clientY / innerHeight - 0.5) * 2,
      }
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onMouse, { passive: true })

    return () => {
      cancelAnimationFrame(afRef.current)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMouse)
      renderer.dispose()
    }
  }, [isDark])

  const toggleTheme = () => {
    const newDark = !dark
    setDark(newDark)
    const val = newDark ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', val)
    try { localStorage.setItem('candoit-theme', val) } catch (e) { /* */ }
    const atm = (window as unknown as Record<string, unknown>).__candoit_atmosphere as ((d: boolean) => void) | undefined
    atm?.(newDark)
  }

  const scrollToScene = (i: number) => {
    if (!trackRef.current) return
    const max = trackRef.current.offsetHeight - innerHeight
    window.scrollTo({ top: (i / (SCENES.length - 1)) * max, behavior: 'smooth' })
  }

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Loader */}
      <div
        style={{
          position: 'fixed', inset: 0, zIndex: 20,
          display: 'grid', placeItems: 'center',
          background: 'var(--bg)',
          transition: 'opacity 0.7s ease',
          opacity: loaded ? 0 : 1,
          pointerEvents: loaded ? 'none' : 'auto',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, color: 'var(--ink-soft)' }}>
          <div style={{
            width: 40, height: 40, borderRadius: 13,
            background: 'var(--accent)', display: 'grid', placeItems: 'center',
            color: '#fff', fontSize: 20, animation: 'pulse 1.2s ease-in-out infinite',
            boxShadow: '0 12px 28px -10px var(--accent)',
          }}>◆</div>
          <span style={{ fontWeight: 700, letterSpacing: '0.06em', fontSize: 13 }}>building your neighborhood…</span>
        </div>
      </div>

      {/* Topbar */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 6,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: 'clamp(14px,2.5vh,20px) clamp(16px,4vw,40px)',
        paddingTop: 'calc(clamp(14px,2.5vh,20px) + env(safe-area-inset-top))',
      }}>
        <a
          href="#"
          onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            fontFamily: "'Fraunces', Georgia, serif",
            fontWeight: 800, fontSize: 20, letterSpacing: '-0.03em',
            color: 'var(--ink)', textDecoration: 'none',
          }}
        >
          <span style={{
            width: 28, height: 28, borderRadius: 9,
            background: 'var(--accent)', display: 'grid', placeItems: 'center',
            color: '#fff', fontSize: 15, boxShadow: '0 6px 18px -6px var(--accent)',
          }}>◆</span>
          candoit
        </a>
        <a
          href="#join"
          style={{
            fontWeight: 700, fontSize: 14, textDecoration: 'none',
            color: '#fff', background: 'var(--accent)',
            padding: '10px 20px', borderRadius: 999,
            boxShadow: '0 10px 24px -10px var(--accent)',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            display: 'inline-block',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 14px 28px -10px var(--accent)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.transform = ''; (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 10px 24px -10px var(--accent)' }}
        >
          Join your square
        </a>
      </header>

      {/* Rail */}
      <nav
        aria-label="Sections"
        style={{
          position: 'fixed', right: 'clamp(14px,2.4vw,28px)', top: '50%',
          transform: 'translateY(-50%)', zIndex: 6,
          display: 'flex', flexDirection: 'column', gap: 14,
        }}
      >
        {SCENES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-current={curScene === i ? 'true' : 'false'}
            onClick={() => scrollToScene(i)}
            style={{
              appearance: 'none', border: 'none', background: 'transparent',
              cursor: 'pointer', padding: '5px 4px',
              display: 'flex', alignItems: 'center', gap: 10,
              color: 'var(--ink-soft)',
            }}
          >
            <span style={{
              fontSize: 12, fontWeight: 600,
              opacity: curScene === i ? 1 : 0,
              transform: curScene === i ? 'translateX(0)' : 'translateX(8px)',
              transition: 'all 0.25s ease',
              whiteSpace: 'nowrap',
            }}>{s.eyebrow}</span>
            <span style={{
              width: 9, height: 9, borderRadius: '50%',
              background: curScene === i ? 'var(--accent)' : 'var(--card-line)',
              boxShadow: curScene === i ? '0 0 0 4px color-mix(in srgb, var(--accent) 22%, transparent)' : 'none',
              transition: 'all 0.3s ease',
              display: 'block', flexShrink: 0,
            }} />
          </button>
        ))}
      </nav>

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        aria-label="Toggle dark mode"
        style={{
          position: 'fixed', right: 'clamp(16px,4vw,40px)', bottom: 24,
          zIndex: 6, width: 44, height: 44, borderRadius: '50%',
          border: '1px solid var(--card-line)',
          background: 'color-mix(in srgb, var(--card) 88%, transparent)',
          backdropFilter: 'blur(8px)',
          cursor: 'pointer', fontSize: 18,
          display: 'grid', placeItems: 'center',
          color: 'var(--ink)', boxShadow: '0 10px 24px -14px var(--shadow)',
          transition: 'transform 0.15s ease',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.1)' }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = '' }}
      >
        {dark ? '☀' : '☾'}
      </button>

      {/* Scroll hint */}
      <div style={{
        position: 'fixed', left: '50%', bottom: 24,
        transform: 'translateX(-50%)', zIndex: 5,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
        color: 'var(--ink-soft)', fontSize: 11, fontWeight: 700,
        letterSpacing: '0.08em', transition: 'opacity 0.5s ease',
        opacity: showHint ? 1 : 0, pointerEvents: 'none',
      }}>
        <div style={{
          width: 22, height: 34, border: '2px solid var(--ink-soft)',
          borderRadius: 12, position: 'relative',
        }}>
          <div style={{
            position: 'absolute', left: '50%', top: 6,
            width: 3, height: 6, marginLeft: -1.5,
            background: 'var(--ink-soft)', borderRadius: 2,
            animation: 'wheel 1.5s infinite',
          }} />
        </div>
        <span>SCROLL TO EXPLORE</span>
      </div>

      {/* 3D Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed', inset: 0,
          width: '100vw', height: '100vh',
          zIndex: 1, display: noWebGL ? 'none' : 'block',
        }}
      />

      {/* Copy overlay panels */}
      {!noWebGL && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 3, pointerEvents: 'none' }}>
          {SCENES.map((s, i) => (
            <div
              key={s.id}
              style={{
                position: 'absolute', left: 0, right: 0,
                bottom: 'clamp(28px,7vh,80px)',
                display: 'flex', justifyContent: 'center', padding: '0 20px',
                opacity: curScene === i ? 1 : 0,
                transform: curScene === i ? 'translateY(0)' : 'translateY(22px)',
                transition: 'opacity 0.5s ease, transform 0.5s ease',
              }}
            >
              <SceneCard scene={s} />
            </div>
          ))}
        </div>
      )}

      {/* Scroll track */}
      <div ref={trackRef} style={{ position: 'relative', width: '100%', zIndex: 2 }} />

      {/* Fallback for no WebGL */}
      {noWebGL && (
        <main style={{
          position: 'relative', zIndex: 2,
          background: 'var(--bg)', padding: '10vh 20px 12vh',
        }}>
          <div style={{ maxWidth: 640, margin: '0 auto' }}>
            <h1 style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontSize: 42, letterSpacing: '-0.03em',
              fontWeight: 800, margin: '0 0 12px',
            }}>candoit</h1>
            <p style={{ color: 'var(--ink-soft)', fontSize: 18, marginBottom: 48, lineHeight: 1.5 }}>
              Your neighborhood, one message away.
            </p>
            {SCENES.filter(s => !s.cta).map(s => (
              <section key={s.id} style={{
                margin: '0 0 40px', paddingBottom: 32,
                borderBottom: '1px solid var(--card-line)',
              }}>
                <p style={{
                  color: s.accent, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                  fontSize: 11, marginBottom: 8,
                }}>{s.eyebrow}</p>
                <h2 style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  margin: '0 0 10px', fontSize: 24, fontWeight: 700,
                }}>{s.title}</h2>
                <p style={{ color: 'var(--ink-soft)', lineHeight: 1.6 }}>{s.body}</p>
              </section>
            ))}
            <a
              id="join"
              href="#"
              style={{
                display: 'inline-block', fontWeight: 700, fontSize: 16,
                textDecoration: 'none', color: '#fff',
                background: 'var(--accent)', padding: '14px 28px',
                borderRadius: 999, boxShadow: '0 10px 24px -10px var(--accent)',
                marginTop: 12,
              }}
            >Join your square — it&apos;s free</a>
          </div>
        </main>
      )}
    </div>
  )
}

type SceneData = typeof SCENES[number]

function SceneCard({ scene: s }: { scene: SceneData }) {
  const chat = (s as SceneData & { chat?: ChatItem[] }).chat
  const cta = (s as SceneData & { cta?: boolean }).cta

  return (
    <div
      style={{
        pointerEvents: 'auto', maxWidth: 580, width: '100%',
        background: 'color-mix(in srgb, var(--card) 92%, transparent)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid var(--card-line)',
        borderRadius: 24, padding: '30px 32px',
        boxShadow: '0 24px 64px -20px var(--shadow), 0 1px 0 0 rgba(255,255,255,0.6) inset',
      }}
    >
      <p style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        fontSize: 12, fontWeight: 700, letterSpacing: '0.09em',
        textTransform: 'uppercase', color: s.accent, margin: '0 0 12px',
      }}>
        <span style={{ width: 22, height: 2, background: 'currentColor', borderRadius: 2, display: 'inline-block' }} />
        {s.eyebrow}
      </p>
      <h2 style={{
        margin: '0 0 12px',
        fontFamily: "'Fraunces', Georgia, serif",
        fontSize: 'clamp(24px,4.5vw,38px)',
        lineHeight: 1.08, letterSpacing: '-0.025em', fontWeight: 800,
        color: 'var(--ink)',
      }}>{s.title}</h2>
      <p style={{
        margin: 0, color: 'color-mix(in srgb, var(--ink) 85%, transparent)',
        fontSize: 'clamp(15px,2.4vw,17px)', lineHeight: 1.6,
      }}>{s.body}</p>

      {chat && (
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {chat.map((c, i) => {
            if ('listing' in c && c.listing) {
              const lst = c.listing
              return (
                <div key={i} style={{
                  alignSelf: 'flex-start', maxWidth: '90%',
                  marginTop: 2, background: 'var(--card)',
                  border: '1px solid var(--card-line)', borderRadius: 14,
                  padding: '10px 12px', display: 'flex', gap: 10, alignItems: 'center',
                  boxShadow: '0 8px 18px -12px var(--shadow)',
                }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: 9, flexShrink: 0,
                    display: 'grid', placeItems: 'center', fontSize: 18,
                    background: lst.bg,
                  }}>{lst.ic}</div>
                  <div>
                    <b style={{ fontSize: 13.5, display: 'block' }}>{lst.b}</b>
                    <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>{lst.s}</span>
                  </div>
                </div>
              )
            }
            return (
              <div key={i} style={{
                maxWidth: '82%', padding: '9px 13px', borderRadius: 16,
                fontSize: 14, lineHeight: 1.35,
                alignSelf: c.who === 'you' ? 'flex-end' : 'flex-start',
                background: c.who === 'you' ? 'var(--chat-you)' : 'var(--chat-bot)',
                color: c.who === 'you' ? '#fff' : 'var(--ink)',
                borderBottomRightRadius: c.who === 'you' ? 5 : 16,
                borderBottomLeftRadius: c.who === 'bot' ? 5 : 16,
              }}>{c.t}</div>
            )
          })}
        </div>
      )}

      {s.tags && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
          {s.tags.map(tag => (
            <span key={tag} style={{
              fontSize: 12.5, fontWeight: 600, padding: '6px 12px',
              borderRadius: 999, background: 'var(--bg2)',
              color: 'var(--ink)', border: '1px solid var(--card-line)',
            }}>{tag}</span>
          ))}
        </div>
      )}

      {cta && (
        <div style={{ marginTop: 22 }}>
          <a
            id="join"
            href="#"
            style={{
              display: 'inline-block', fontWeight: 700, fontSize: 15,
              textDecoration: 'none', color: '#fff',
              background: 'var(--accent)', padding: '14px 26px',
              borderRadius: 999, boxShadow: '0 10px 28px -10px var(--accent)',
              transition: 'transform 0.15s ease',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-2px)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.transform = '' }}
          >Join your square — it&apos;s free</a>
        </div>
      )}
    </div>
  )
}
