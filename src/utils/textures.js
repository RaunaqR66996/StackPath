import * as THREE from 'three'

const textureCache = new Map()

function configureTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.anisotropy = 8
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace
  }
  tex.needsUpdate = true
  return tex
}

export function getHazardStripeTexture(repeatX = 4) {
  const key = `hazard-${repeatX}`
  if (textureCache.has(key)) return textureCache.get(key)

  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(0, 0, 256, 256)

  ctx.fillStyle = '#111827'
  const stripeW = 64
  for (let i = -256; i < 512; i += stripeW * 2) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + stripeW, 0)
    ctx.lineTo(i + stripeW - 256, 256)
    ctx.lineTo(i - 256, 256)
    ctx.closePath()
    ctx.fill()
  }

  const tex = configureTexture(canvas, { repeatX, repeatY: 1 })
  textureCache.set(key, tex)
  return tex
}

export function getConcreteFloorTexture() {
  const key = 'concrete-floor'
  if (textureCache.has(key)) return textureCache.get(key)

  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#6b7280'
  ctx.fillRect(0, 0, 512, 512)

  // Deterministic pseudo-random aggregate speckle & trowel variation
  let seed = 1337
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512
    const y = rand() * 512
    const r = 0.6 + rand() * 1.8
    const shade = Math.floor(85 + rand() * 55)
    ctx.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade + 5}, 0.28)`
    ctx.fillRect(x, y, r, r)
  }

  // Subtle trowel arcs
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)'
  ctx.lineWidth = 3
  for (let i = 0; i < 24; i++) {
    ctx.beginPath()
    ctx.arc(rand() * 512, rand() * 512, 30 + rand() * 70, 0, Math.PI * 0.8)
    ctx.stroke()
  }

  // Expansion joint grid lines
  ctx.strokeStyle = 'rgba(31, 41, 55, 0.32)'
  ctx.lineWidth = 2
  ctx.strokeRect(1, 1, 510, 510)
  ctx.beginPath()
  ctx.moveTo(256, 0)
  ctx.lineTo(256, 512)
  ctx.moveTo(0, 256)
  ctx.lineTo(512, 256)
  ctx.stroke()

  const tex = configureTexture(canvas, { repeatX: 25, repeatY: 25 })
  textureCache.set(key, tex)
  return tex
}

export function getWoodPalletTexture() {
  const key = 'wood-pallet'
  if (textureCache.has(key)) return textureCache.get(key)

  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#c99b68'
  ctx.fillRect(0, 0, 256, 256)

  let seed = 4242
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  // Wood grain streaks
  for (let i = 0; i < 180; i++) {
    const y = rand() * 256
    const h = 1 + rand() * 2.5
    const dark = rand() > 0.45
    ctx.fillStyle = dark ? 'rgba(110, 72, 36, 0.22)' : 'rgba(232, 198, 152, 0.2)'
    ctx.fillRect(0, y, 256, h)
  }

  // Occasional small knot
  ctx.fillStyle = 'rgba(92, 58, 28, 0.35)'
  ctx.beginPath()
  ctx.ellipse(84, 140, 12, 5, 0.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(190, 55, 9, 4, -0.1, 0, Math.PI * 2)
  ctx.fill()

  const tex = configureTexture(canvas, { repeatX: 1, repeatY: 1 })
  textureCache.set(key, tex)
  return tex
}

const CARDBOARD_PALETTES = {
  kraft: { base: '#c69a67', flute: 'rgba(130, 88, 46, 0.12)', tape: '#d9b98b' },
  darkKraft: { base: '#ad804f', flute: 'rgba(92, 58, 26, 0.14)', tape: '#c5a273' },
  whiteBox: { base: '#e2e8f0', flute: 'rgba(100, 116, 139, 0.1)', tape: '#cbd5e1' }
}

export function getCardboardTexture(variant = 'kraft') {
  const safeVariant = CARDBOARD_PALETTES[variant] ? variant : 'kraft'
  const key = `cardboard-${safeVariant}`
  if (textureCache.has(key)) return textureCache.get(key)

  const palette = CARDBOARD_PALETTES[safeVariant]
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = palette.base
  ctx.fillRect(0, 0, 256, 256)

  // Corrugation rib lines
  ctx.fillStyle = palette.flute
  for (let y = 0; y < 256; y += 6) {
    ctx.fillRect(0, y, 256, 2)
  }

  // Border crease
  ctx.strokeStyle = 'rgba(40, 25, 10, 0.18)'
  ctx.lineWidth = 4
  ctx.strokeRect(4, 4, 248, 248)

  // Center packing tape strip
  ctx.fillStyle = palette.tape
  ctx.fillRect(108, 0, 40, 256)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)'
  ctx.lineWidth = 1
  ctx.strokeRect(108, 0, 40, 256)

  // Shipping barcode label
  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(24, 34, 74, 52)
  ctx.strokeStyle = '#334155'
  ctx.lineWidth = 1
  ctx.strokeRect(24, 34, 74, 52)

  ctx.fillStyle = '#0f172a'
  ctx.font = 'bold 8px monospace'
  ctx.fillText('STACKPATH', 30, 46)

  // Barcode bars
  const barWidths = [2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 2, 3, 1, 2, 1, 2, 1]
  let bx = 30
  for (let i = 0; i < barWidths.length; i++) {
    if (i % 2 === 0) {
      ctx.fillRect(bx, 52, barWidths[i] * 1.8, 22)
    }
    bx += barWidths[i] * 1.9
  }
  ctx.font = '7px monospace'
  ctx.fillText('SKU-SP-04', 30, 82)

  // Handling "This Side Up" arrows
  ctx.fillStyle = 'rgba(30, 41, 59, 0.65)'
  ctx.fillRect(190, 200, 38, 34)
  ctx.fillStyle = palette.base
  ctx.fillRect(193, 203, 32, 28)
  ctx.fillStyle = 'rgba(30, 41, 59, 0.75)'
  for (const ax of [202, 216]) {
    ctx.beginPath()
    ctx.moveTo(ax, 207)
    ctx.lineTo(ax - 5, 215)
    ctx.lineTo(ax + 5, 215)
    ctx.closePath()
    ctx.fill()
    ctx.fillRect(ax - 1.5, 215, 3, 10)
  }

  const tex = configureTexture(canvas, { repeatX: 1, repeatY: 1 })
  textureCache.set(key, tex)
  return tex
}

export function getFloorLaneTexture() {
  const key = 'floor-lane'
  if (textureCache.has(key)) return textureCache.get(key)

  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, 256, 512)

  // Outer safety yellow guide lines
  ctx.fillStyle = 'rgba(251, 191, 36, 0.72)'
  ctx.fillRect(8, 0, 10, 512)
  ctx.fillRect(238, 0, 10, 512)

  // Center dashed cyan AMR guide strip
  ctx.fillStyle = 'rgba(14, 165, 233, 0.6)'
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(124, y, 8, 36)
  }

  const tex = configureTexture(canvas, { repeatX: 1, repeatY: 12 })
  textureCache.set(key, tex)
  return tex
}
