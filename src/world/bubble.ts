import * as THREE from 'three'

const AVATAR_COLOURS = ['#E85D04', '#0F6E6E', '#F2B134', '#C2410C']
const FONT = "600 44px Geist, system-ui, -apple-system, sans-serif"

/**
 * A received-message bubble, as in a chat app: avatar on the left, white bubble
 * with a tail at the bottom-left corner. Rendered to a canvas and used as a sprite.
 */
export function makeMessageBubble(text: string, seed = text.length): THREE.Sprite {
  const scale = 2
  const fs = 44, padX = 34, padY = 26, avatar = 64, gap = 16, tail = 18, shadow = 26
  const measure = document.createElement('canvas').getContext('2d')!
  measure.font = FONT
  const textW = measure.measureText(text).width
  const bubbleW = Math.ceil(textW + padX * 2)
  const bubbleH = fs + padY * 2
  const w = shadow * 2 + avatar + gap + bubbleW
  const h = shadow * 2 + bubbleH + tail

  const c = document.createElement('canvas')
  c.width = w * scale
  c.height = h * scale
  const g = c.getContext('2d')!
  g.scale(scale, scale)

  // Avatar
  const ax = shadow + avatar / 2, ay = shadow + bubbleH - avatar / 2 + tail / 2
  g.fillStyle = AVATAR_COLOURS[seed % AVATAR_COLOURS.length]
  g.beginPath(); g.arc(ax, ay, avatar / 2, 0, Math.PI * 2); g.fill()
  g.fillStyle = '#FFFBF7'
  g.beginPath(); g.arc(ax - 11, ay - 4, 7, 0, Math.PI * 2); g.arc(ax + 11, ay - 4, 7, 0, Math.PI * 2); g.fill()
  g.strokeStyle = '#FFFBF7'; g.lineWidth = 4; g.lineCap = 'round'
  g.beginPath(); g.arc(ax, ay + 6, 10, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke()

  // Bubble with a small tail at the bottom-left, pointing at the avatar.
  const x = shadow + avatar + gap, y = shadow, r = 30, rs = 8
  g.save()
  g.shadowColor = 'rgba(73, 47, 31, 0.22)'
  g.shadowBlur = 24
  g.shadowOffsetY = 8
  g.fillStyle = '#FFFFFF'
  g.beginPath()
  g.moveTo(x + r, y)
  g.lineTo(x + bubbleW - r, y)
  g.arcTo(x + bubbleW, y, x + bubbleW, y + r, r)
  g.lineTo(x + bubbleW, y + bubbleH - r)
  g.arcTo(x + bubbleW, y + bubbleH, x + bubbleW - r, y + bubbleH, r)
  g.lineTo(x + rs + 10, y + bubbleH)
  g.quadraticCurveTo(x - 4, y + bubbleH + tail * 0.9, x - 12, y + bubbleH + tail * 0.6)
  g.quadraticCurveTo(x, y + bubbleH, x, y + bubbleH - rs - 6)
  g.lineTo(x, y + r)
  g.arcTo(x, y, x + r, y, r)
  g.closePath()
  g.fill()
  g.restore()

  g.font = FONT
  g.fillStyle = '#1C1210'
  g.textBaseline = 'middle'
  g.fillText(text, x + padX, y + bubbleH / 2 + 2)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }))
  const height = 1.9
  sprite.scale.set((height * w) / h, height, 1)
  return sprite
}
