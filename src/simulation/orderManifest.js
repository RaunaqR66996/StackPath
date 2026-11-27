export const PALLET_TOP_SURFACE_Z = 0.2987
export const CARTONS_PER_PALLET = 14

export const LANE_CONFIG = [
  {
    index: 0,
    laneNumber: 1,
    zone: 'A',
    label: 'Lane 1 (Left Rear)',
    palletCenterLocal: [-3.9194, -0.1596],
    stationOriginLocal: [-1.15, -0.16, 0.96],
    handoffLocal: [-1.85, -0.16, 0.96]
  },
  {
    index: 1,
    laneNumber: 2,
    zone: 'A',
    label: 'Lane 2 (Front Left)',
    palletCenterLocal: [-1.735, -3.6904],
    stationOriginLocal: [-0.18, -1.25, 0.96],
    handoffLocal: [-0.22, -3.55, 0.96]
  },
  {
    index: 2,
    laneNumber: 3,
    zone: 'B',
    label: 'Lane 3 (Front Right)',
    palletCenterLocal: [1.735, -3.6904],
    stationOriginLocal: [0.18, -1.25, 0.96],
    handoffLocal: [0.22, -3.55, 0.96]
  },
  {
    index: 3,
    laneNumber: 4,
    zone: 'B',
    label: 'Lane 4 (Right Rear)',
    palletCenterLocal: [3.9194, -0.1596],
    stationOriginLocal: [1.15, -0.16, 0.96],
    handoffLocal: [1.85, -0.16, 0.96]
  }
]

// Official web-sourced HP package / master-carton dimensions (meters) & weights (kg)
export const SKU_CATALOG = {
  W2182A: {
    sku: 'W2182A',
    name: 'HP 218A Yellow LaserJet Toner',
    packLabel: '1/cs',
    w: 0.363,
    d: 0.096,
    h: 0.111,
    dimsMm: '363×96×111',
    weightKg: 0.73,
    crushClass: 'LIGHT',
    variant: 'whiteBox'
  },
  CF287A: {
    sku: 'CF287A',
    name: 'HP 87A Black LaserJet Toner',
    packLabel: '1/cs',
    w: 0.362,
    d: 0.102,
    h: 0.227,
    dimsMm: '362×102×227',
    weightKg: 1.3,
    crushClass: 'MEDIUM',
    variant: 'whiteBox'
  },
  CF258A: {
    sku: 'CF258A',
    name: 'HP 58A Black LaserJet Toner',
    packLabel: '1/cs',
    w: 0.362,
    d: 0.102,
    h: 0.198,
    dimsMm: '362×102×198',
    weightKg: 1.07,
    crushClass: 'MEDIUM',
    variant: 'whiteBox'
  },
  CF248A: {
    sku: 'CF248A',
    name: 'HP 48A Black LaserJet Toner',
    packLabel: '1/cs',
    w: 0.375,
    d: 0.108,
    h: 0.125,
    dimsMm: '375×108×125',
    weightKg: 0.81,
    crushClass: 'LIGHT',
    variant: 'whiteBox'
  },
  CR331A: {
    sku: 'CR331A',
    name: 'HP 881 5L Cyan Latex Ink',
    packLabel: '1/cs',
    w: 0.206,
    d: 0.206,
    h: 0.253,
    dimsMm: '206×206×253',
    weightKg: 6.25,
    crushClass: 'HEAVY',
    variant: 'kraft'
  },
  CR332A: {
    sku: 'CR332A',
    name: 'HP 881 5L Magenta Latex Ink',
    packLabel: '1/cs',
    w: 0.206,
    d: 0.206,
    h: 0.253,
    dimsMm: '206×206×253',
    weightKg: 6.25,
    crushClass: 'HEAVY',
    variant: 'kraft'
  },
  CR333A: {
    sku: 'CR333A',
    name: 'HP 881 5L Yellow Latex Ink',
    packLabel: '1/cs',
    w: 0.206,
    d: 0.206,
    h: 0.253,
    dimsMm: '206×206×253',
    weightKg: 6.25,
    crushClass: 'HEAVY',
    variant: 'kraft'
  },
  CR335A: {
    sku: 'CR335A',
    name: 'HP 881 5L Lt Cyan Latex Ink',
    packLabel: '1/cs',
    w: 0.206,
    d: 0.206,
    h: 0.253,
    dimsMm: '206×206×253',
    weightKg: 6.25,
    crushClass: 'HEAVY',
    variant: 'kraft'
  },
  CR336A: {
    sku: 'CR336A',
    name: 'HP 881 5L Lt Magenta Latex Ink',
    packLabel: '1/cs',
    w: 0.206,
    d: 0.206,
    h: 0.253,
    dimsMm: '206×206×253',
    weightKg: 6.25,
    crushClass: 'HEAVY',
    variant: 'kraft'
  },
  CR337A: {
    sku: 'CR337A',
    name: 'HP 881 5L Latex Optimizer',
    packLabel: '1/cs',
    w: 0.206,
    d: 0.206,
    h: 0.253,
    dimsMm: '206×206×253',
    weightKg: 6.25,
    crushClass: 'HEAVY',
    variant: 'darkKraft'
  },
  CR339B: {
    sku: 'CR339B',
    name: 'HP 881 Latex Cleaning Roll',
    packLabel: '1/cs',
    w: 0.450,
    d: 0.246,
    h: 0.376,
    dimsMm: '450×246×376',
    weightKg: 10.1,
    crushClass: 'HEAVY',
    variant: 'darkKraft'
  },
  G0Y74A: {
    sku: 'G0Y74A',
    name: 'HP 891 10L Yellow Latex Ink',
    packLabel: '1/cs',
    w: 0.236,
    d: 0.221,
    h: 0.305,
    dimsMm: '236×221×305',
    weightKg: 10.7,
    crushClass: 'HEAVY',
    variant: 'darkKraft'
  },
  G0Y77A: {
    sku: 'G0Y77A',
    name: 'HP 891 10L Lt Magenta Ink',
    packLabel: '1/cs',
    w: 0.236,
    d: 0.221,
    h: 0.305,
    dimsMm: '236×221×305',
    weightKg: 10.7,
    crushClass: 'HEAVY',
    variant: 'darkKraft'
  },
  G0Y78A: {
    sku: 'G0Y78A',
    name: 'HP 891 10L Latex Optimizer',
    packLabel: '1/cs',
    w: 0.236,
    d: 0.221,
    h: 0.305,
    dimsMm: '236×221×305',
    weightKg: 10.7,
    crushClass: 'HEAVY',
    variant: 'kraft'
  },
  G0Z31A: {
    sku: 'G0Z31A',
    name: 'HP 883 5L Black Latex Ink',
    packLabel: '1/cs',
    w: 0.191,
    d: 0.189,
    h: 0.229,
    dimsMm: '191×189×229',
    weightKg: 6.25,
    crushClass: 'HEAVY',
    variant: 'darkKraft'
  },
  G0Z34A: {
    sku: 'G0Z34A',
    name: 'HP 883 5L Optimizer Ink',
    packLabel: '1/cs',
    w: 0.191,
    d: 0.189,
    h: 0.229,
    dimsMm: '191×189×229',
    weightKg: 6.25,
    crushClass: 'HEAVY',
    variant: 'kraft'
  },
  G0Z24A: {
    sku: 'G0Z24A',
    name: 'HP 886 Latex Printhead (8/cs)',
    packLabel: '8/cs',
    w: 0.599,
    d: 0.241,
    h: 0.205,
    dimsMm: '599×241×205',
    weightKg: 5.3,
    crushClass: 'MEDIUM',
    variant: 'whiteBox'
  },
  '4UV63A': {
    sku: '4UV63A',
    name: 'HP 638 10L Black Stitch Dye Ink',
    packLabel: '1/cs',
    w: 0.244,
    d: 0.235,
    h: 0.318,
    dimsMm: '244×235×318',
    weightKg: 10.5,
    crushClass: 'HEAVY',
    variant: 'darkKraft'
  },
  V1Q63A: {
    sku: 'V1Q63A',
    name: 'HP 3D700 5L Fusing Agent',
    packLabel: '1/cs',
    w: 0.203,
    d: 0.203,
    h: 0.203,
    dimsMm: '203×203×203',
    weightKg: 6.35,
    crushClass: 'HEAVY',
    variant: 'kraft'
  },
  V1Q64A: {
    sku: 'V1Q64A',
    name: 'HP 3D700 5L Detailing Agent',
    packLabel: '1/cs',
    w: 0.203,
    d: 0.203,
    h: 0.203,
    dimsMm: '203×203×203',
    weightKg: 6.35,
    crushClass: 'HEAVY',
    variant: 'darkKraft'
  },
  Q6638A: {
    sku: 'Q6638A',
    name: 'HP Adv Glossy Photo 4×6 (5/cs)',
    packLabel: '5/cs',
    w: 0.195,
    d: 0.178,
    h: 0.140,
    dimsMm: '195×178×140',
    weightKg: 2.35,
    crushClass: 'MEDIUM',
    variant: 'whiteBox'
  },
  Q8723A: {
    sku: 'Q8723A',
    name: 'HP Everyday Photo 8.5×11 (5/cs)',
    packLabel: '5/cs',
    w: 0.312,
    d: 0.250,
    h: 0.085,
    dimsMm: '312×250×85',
    weightKg: 4.44,
    crushClass: 'MEDIUM',
    variant: 'whiteBox'
  },
  '6QH46A': {
    sku: '6QH46A',
    name: 'HP Matte Photo 4×6 (10/cs)',
    packLabel: '10/cs',
    w: 0.199,
    d: 0.143,
    h: 0.156,
    dimsMm: '199×143×156',
    weightKg: 1.15,
    crushClass: 'LIGHT',
    variant: 'whiteBox'
  },
  '6L6S2TN': {
    sku: '6L6S2TN',
    name: 'HP 68 Ink 2-Pk Case (24/cs)',
    packLabel: '24/cs',
    w: 0.391,
    d: 0.251,
    h: 0.232,
    dimsMm: '391×251×232',
    weightKg: 2.68,
    crushClass: 'MEDIUM',
    variant: 'kraft'
  },
  C0PA5AN: {
    sku: 'C0PA5AN',
    name: 'HP 61 Tri-Color Case (24/cs)',
    packLabel: '24/cs',
    w: 0.357,
    d: 0.140,
    h: 0.170,
    dimsMm: '357×140×170',
    weightKg: 1.7,
    crushClass: 'LIGHT',
    variant: 'kraft'
  },
  '1VV24AN': {
    sku: '1VV24AN',
    name: 'HP 32XL Black Bottle Case (24/cs)',
    packLabel: '24/cs',
    w: 0.376,
    d: 0.259,
    h: 0.184,
    dimsMm: '376×259×184',
    weightKg: 4.54,
    crushClass: 'MEDIUM',
    variant: 'darkKraft'
  },
  'N9J91AN#RFD': {
    sku: 'N9J91AN#RFD',
    name: 'HP 64XL Tri-Color Case (24/cs)',
    packLabel: '24/cs',
    w: 0.357,
    d: 0.138,
    h: 0.170,
    dimsMm: '357×138×170',
    weightKg: 1.64,
    crushClass: 'LIGHT',
    variant: 'kraft'
  },
  'X4D92AN#RFD': {
    sku: 'X4D92AN#RFD',
    name: 'HP 64 2-Pk Master Case (24/cs)',
    packLabel: '24/cs',
    w: 0.391,
    d: 0.251,
    h: 0.232,
    dimsMm: '391×251×232',
    weightKg: 2.84,
    crushClass: 'MEDIUM',
    variant: 'kraft'
  },
  'T6L98AN#RFD': {
    sku: 'T6L98AN#RFD',
    name: 'HP 902 Black Master Case (24/cs)',
    packLabel: '24/cs',
    w: 0.252,
    d: 0.250,
    h: 0.108,
    dimsMm: '252×250×108',
    weightKg: 1.42,
    crushClass: 'LIGHT',
    variant: 'whiteBox'
  }
}

export function getSkuSpec(sku) {
  if (SKU_CATALOG[sku]) return SKU_CATALOG[sku]
  // Deterministic fallback for arbitrary CSV SKUs outside the 29 curated SKUs
  let hash = 0
  for (let i = 0; i < sku.length; i++) {
    hash = (hash * 31 + sku.charCodeAt(i)) >>> 0
  }
  const w = Number((0.22 + (hash % 18) * 0.01).toFixed(3))
  const d = Number((0.16 + ((hash >> 4) % 12) * 0.01).toFixed(3))
  const h = Number((0.14 + ((hash >> 8) % 12) * 0.01).toFixed(3))
  return {
    sku,
    name: `HP Supply ${sku}`,
    packLabel: '1/cs',
    w,
    d,
    h,
    dimsMm: `${Math.round(w * 1000)}×${Math.round(d * 1000)}×${Math.round(h * 1000)}`,
    weightKg: Number((2.5 + (hash % 60) * 0.1).toFixed(2)),
    crushClass: 'MEDIUM',
    variant: hash % 2 === 0 ? 'kraft' : 'whiteBox'
  }
}

const CRUSH_RANK = { HEAVY: 0, MEDIUM: 1, LIGHT: 2 }

/**
 * Ergonomic back-to-front (+Y -> -Y), left-to-right (-X -> +X), support-verified
 * 3D pallet packer inside a standard 1.016m x 1.2192m GMA pallet.
 */
export function computeOrderPalletSlots(order) {
  const expanded = []
  order.lines.forEach((line) => {
    const spec = getSkuSpec(line.sku)
    for (let u = 1; u <= line.qty; u++) {
      expanded.push({
        orderId: order.orderId,
        lineIndex: line.lineIndex,
        lineUnitNum: u,
        lineQty: line.qty,
        ...spec
      })
    }
  })

  // Sort by crush class (HEAVY base first), then height desc (flat layers), then footprint desc
  expanded.sort((a, b) => {
    const cr = CRUSH_RANK[a.crushClass] - CRUSH_RANK[b.crushClass]
    if (cr !== 0) return cr
    if (Math.abs(b.h - a.h) > 0.015) return b.h - a.h
    const areaDiff = b.w * b.d - a.w * a.d
    if (Math.abs(areaDiff) > 0.001) return areaDiff
    return a.sku.localeCompare(b.sku)
  })

  let minBoundX = -0.475
  let maxBoundX = 0.475
  let minBoundY = -0.57
  let maxBoundY = 0.57

  if (expanded.length >= 6) {
    let totalArea = 0
    let maxW = 0
    let maxD = 0
    expanded.forEach((it) => {
      totalArea += it.w * it.d
      maxW = Math.max(maxW, Math.min(it.w, it.d))
      maxD = Math.max(maxD, Math.max(it.w, it.d))
    })
    const scale = Math.min(
      1,
      Math.max(0.54, Math.sqrt(totalArea / 2.15 / (0.95 * 1.14)) * 1.18)
    )
    const layerW = Math.min(0.95, Math.max(maxW + 0.04, 0.95 * scale))
    const layerD = Math.min(1.14, Math.max(maxD + 0.04, 1.14 * scale))
    minBoundX = Number((-layerW / 2).toFixed(4))
    maxBoundX = Number((layerW / 2).toFixed(4))
    minBoundY = Number((-layerD / 2).toFixed(4))
    maxBoundY = Number((layerD / 2).toFixed(4))
  }

  const gap = 0.012
  const eps = 0.0005

  const placedBoxes = []
  const packed = []

  for (let i = 0; i < expanded.length; i++) {
    const item = expanded[i]

    const zSet = new Set([0])
    placedBoxes.forEach((b) => zSet.add(Number(b.maxZ.toFixed(4))))
    const zLevels = [...zSet].sort((a, b) => a - b)

    const xStartsSet = new Set([minBoundX])
    const yEndsSet = new Set([maxBoundY])
    placedBoxes.forEach((b) => {
      xStartsSet.add(Number((b.maxX + gap).toFixed(4)))
      yEndsSet.add(Number((b.minY - gap).toFixed(4)))
      xStartsSet.add(Number(b.minX.toFixed(4)))
      yEndsSet.add(Number(b.maxY.toFixed(4)))
    })
    const xStarts = [...xStartsSet].sort((a, b) => a - b)
    const yEnds = [...yEndsSet].sort((a, b) => b - a)

    const orientations =
      Math.abs(item.w - item.d) < 0.002
        ? [{ bw: item.w, bd: item.d, rotated: false }]
        : [
            { bw: item.w, bd: item.d, rotated: false },
            { bw: item.d, bd: item.w, rotated: true }
          ]

    let best = null

    for (let zi = 0; zi < zLevels.length; zi++) {
      const zBase = zLevels[zi]
      const minZ = zBase
      const maxZ = zBase + item.h

      for (const orient of orientations) {
        const { bw, bd, rotated } = orient

        for (const yEnd of yEnds) {
          const maxY = yEnd
          const minY = yEnd - bd
          if (minY < minBoundY - eps || maxY > maxBoundY + eps) continue

          for (const xStart of xStarts) {
            const minX = xStart
            const maxX = xStart + bw
            if (minX < minBoundX - eps || maxX > maxBoundX + eps) continue

            let collides = false
            for (const b of placedBoxes) {
              const ox = Math.min(maxX, b.maxX) - Math.max(minX, b.minX)
              const oy = Math.min(maxY, b.maxY) - Math.max(minY, b.minY)
              const oz = Math.min(maxZ, b.maxZ) - Math.max(minZ, b.minZ)
              if (ox > eps && oy > eps && oz > eps) {
                collides = true
                break
              }
            }
            if (collides) continue

            let supportRatio = 1.0
            if (zBase > 0.001) {
              let supportedArea = 0
              for (const b of placedBoxes) {
                if (Math.abs(b.maxZ - zBase) <= 0.008) {
                  const ox = Math.max(0, Math.min(maxX, b.maxX) - Math.max(minX, b.minX))
                  const oy = Math.max(0, Math.min(maxY, b.maxY) - Math.max(minY, b.minY))
                  supportedArea += ox * oy
                }
              }
              supportRatio = supportedArea / (bw * bd)
              if (supportRatio < 0.72) continue
            }

            const cx = (minX + maxX) / 2
            const cy = (minY + maxY) / 2

            const candidate = {
              layer: zi,
              zBase,
              cx: Number(cx.toFixed(4)),
              cy: Number(cy.toFixed(4)),
              minX,
              maxX,
              minY,
              maxY,
              minZ,
              maxZ,
              bw,
              bd,
              rotated
            }

            if (
              !best ||
              candidate.cy > best.cy + 0.002 ||
              (Math.abs(candidate.cy - best.cy) <= 0.002 && candidate.cx < best.cx - 0.002) ||
              (Math.abs(candidate.cy - best.cy) <= 0.002 &&
                Math.abs(candidate.cx - best.cx) <= 0.002 &&
                !candidate.rotated &&
                best.rotated)
            ) {
              best = candidate
            }
          }
        }
      }

      if (best) break
    }

    if (!best) {
      const topZ = placedBoxes.reduce((m, b) => Math.max(m, b.maxZ), 0)
      best = {
        layer: zLevels.length,
        zBase: topZ,
        cx: 0,
        cy: 0,
        minX: -item.w / 2,
        maxX: item.w / 2,
        minY: -item.d / 2,
        maxY: item.d / 2,
        minZ: topZ,
        maxZ: topZ + item.h,
        bw: item.w,
        bd: item.d,
        rotated: false
      }
    }

    placedBoxes.push({
      minX: best.minX,
      maxX: best.maxX,
      minY: best.minY,
      maxY: best.maxY,
      minZ: best.minZ,
      maxZ: best.maxZ
    })

    const relZ = best.zBase + item.h / 2
    packed.push({
      slotIndex: i,
      slotCode: `L${best.layer + 1}-S${i + 1}`,
      layer: best.layer,
      x: best.cx,
      y: best.cy,
      w: best.bw,
      d: best.bd,
      h: item.h,
      rotated: best.rotated,
      label: item.dimsMm,
      sku: item.sku,
      name: item.name,
      packLabel: item.packLabel,
      weightKg: item.weightKg,
      crushClass: item.crushClass,
      variant: item.variant,
      orderId: item.orderId,
      lineIndex: item.lineIndex,
      lineUnitNum: item.lineUnitNum,
      lineQty: item.lineQty,
      relZ,
      layerBaseRelZ: best.zBase,
      worldLocalZ: PALLET_TOP_SURFACE_Z + relZ
    })
  }

  return packed
}

// 10 Real Multi-SKU LTL Orders extracted from outbound_11th-Sep-2026-7_55-am.csv
const REAL_CSV_WAVE_TEMPLATES = [
  {
    orderId: '7436608',
    customer: 'PPS-10 • Gladys',
    priority: 'TLNOP01',
    initialPlaced: 3,
    lines: [
      { sku: 'CF287A', qty: 3, units: 3 },
      { sku: 'W2182A', qty: 9, units: 9 }
    ]
  },
  {
    orderId: '7417606',
    customer: 'PPS-16 • Roshenita',
    priority: 'TLNOP01',
    initialPlaced: 6,
    lines: [
      { sku: 'CR331A', qty: 2, units: 2 },
      { sku: 'CR332A', qty: 3, units: 3 },
      { sku: 'CR333A', qty: 3, units: 3 },
      { sku: 'CR335A', qty: 2, units: 2 },
      { sku: 'CR336A', qty: 2, units: 2 },
      { sku: 'CR337A', qty: 1, units: 1 }
    ]
  },
  {
    orderId: '7417446',
    customer: 'PPS-15 • Margaret',
    priority: 'TLNOP01',
    initialPlaced: 2,
    lines: [
      { sku: 'CF258A', qty: 6, units: 6 },
      { sku: '6L6S2TN', qty: 2, units: 48 },
      { sku: 'C0PA5AN', qty: 1, units: 24 },
      { sku: 'Q6638A', qty: 1, units: 5 }
    ]
  },
  {
    orderId: '7401539',
    customer: 'PPS-16 • JoseV',
    priority: 'TLNOP01',
    initialPlaced: 1,
    lines: [
      { sku: '4UV63A', qty: 2, units: 2 },
      { sku: 'G0Z34A', qty: 4, units: 4 },
      { sku: 'G0Z31A', qty: 4, units: 4 },
      { sku: 'G0Z24A', qty: 1, units: 8 }
    ]
  },
  {
    orderId: '7402486',
    customer: 'PPS-10 • Darlin',
    priority: 'TLNOP01',
    initialPlaced: 0,
    lines: [
      { sku: 'G0Y74A', qty: 4, units: 4 },
      { sku: 'G0Y77A', qty: 3, units: 3 },
      { sku: 'CR339B', qty: 2, units: 2 }
    ]
  },
  {
    orderId: '7402496',
    customer: 'PPS-16 • Roshenita',
    priority: 'TLNOP01',
    initialPlaced: 0,
    lines: [
      { sku: 'V1Q63A', qty: 6, units: 6 },
      { sku: 'V1Q64A', qty: 6, units: 6 }
    ]
  },
  {
    orderId: '7401521',
    customer: 'PPS-15 • Nahomi',
    priority: 'TLNOP01',
    initialPlaced: 0,
    lines: [
      { sku: 'Q8723A', qty: 7, units: 35 },
      { sku: '6QH46A', qty: 3, units: 30 }
    ]
  },
  {
    orderId: '7405009',
    customer: 'PPS-15 • LTL Wave',
    priority: 'TLNOP01',
    initialPlaced: 0,
    lines: [
      { sku: 'G0Y74A', qty: 2, units: 2 },
      { sku: 'G0Y77A', qty: 2, units: 2 },
      { sku: 'G0Y78A', qty: 2, units: 2 }
    ]
  },
  {
    orderId: '7378051',
    customer: 'PPS-13 • Dawn',
    priority: 'TLNOP01',
    initialPlaced: 0,
    lines: [
      { sku: '1VV24AN', qty: 2, units: 48 },
      { sku: 'N9J91AN#RFD', qty: 3, units: 72 },
      { sku: 'CF248A', qty: 1, units: 1 }
    ]
  },
  {
    orderId: '7408614',
    customer: 'PPS-10 • nicole',
    priority: 'TLNOP01',
    initialPlaced: 0,
    lines: [
      { sku: 'X4D92AN#RFD', qty: 4, units: 96 },
      { sku: 'T6L98AN#RFD', qty: 2, units: 48 }
    ]
  }
]

function hydrateWaveTemplates(templates) {
  return templates.map((tpl, idx) => {
    const lines = tpl.lines.map((l, lineIndex) => {
      const spec = getSkuSpec(l.sku)
      return {
        lineIndex,
        sku: l.sku,
        name: spec.name,
        label: spec.dimsMm,
        packLabel: spec.packLabel,
        weightKg: spec.weightKg,
        qty: l.qty,
        units: l.units ?? l.qty,
        pickedQty: 0
      }
    })

    const draftOrder = {
      orderId: tpl.orderId,
      customer: tpl.customer,
      priority: tpl.priority,
      status: idx < 4 ? 'ACTIVE' : 'QUEUED',
      laneIndex: idx < 4 ? idx : null,
      placedCount: tpl.initialPlaced || 0,
      lines
    }

    const slots = computeOrderPalletSlots(draftOrder)

    for (let s = 0; s < draftOrder.placedCount && s < slots.length; s++) {
      const lineIdx = slots[s].lineIndex
      lines[lineIdx].pickedQty = Math.min(lines[lineIdx].qty, lines[lineIdx].pickedQty + 1)
    }

    return {
      ...draftOrder,
      slots,
      totalQty: slots.length
    }
  })
}

export function createInitialWaveOrders() {
  return hydrateWaveTemplates(REAL_CSV_WAVE_TEMPLATES)
}

function parseCsvLine(line) {
  const cols = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      cols.push(cur)
      cur = ''
    } else {
      cur += ch
    }
  }
  cols.push(cur)
  return cols
}

export function parseOutboundCsv(csvText) {
  const rawLines = csvText.trim().split(/\r?\n/)
  if (rawLines.length < 2) return []

  const hdr = parseCsvLine(rawLines[0])
  const idx = (name) => hdr.indexOf(name)

  const iOrder = idx('Order ID')
  const iSku = idx('SKU')
  const iPps = idx('PPS')
  const iOp = idx('Operator')
  const iTag = idx('Order tag')
  const iType = idx('Order Type')
  const iUomQty = idx('UOMpickedQty')
  const iExpQty = idx('TotalExpectedQty')

  if (iOrder === -1 || iSku === -1) return []

  const orderMap = new Map()
  for (let r = 1; r < rawLines.length; r++) {
    const cols = parseCsvLine(rawLines[r])
    if (cols.length < 10) continue
    const orderId = (cols[iOrder] || '').trim()
    const orderType = (cols[iType] || '').trim()
    if (!orderId || orderId.startsWith('Recall_')) continue
    if (orderType && orderType !== 'non_over_pack_ltl') continue

    const sku = (cols[iSku] || '').replace(/'/g, '').trim()
    if (!sku) continue

    const cases = Math.max(1, parseInt(cols[iUomQty], 10) || 1)
    const units = Math.max(1, parseInt(cols[iExpQty], 10) || cases)

    if (!orderMap.has(orderId)) {
      const pps = (cols[iPps] || '--').trim()
      const op = (cols[iOp] || '--').trim()
      const tag = (cols[iTag] || 'LTL').trim()
      orderMap.set(orderId, {
        orderId,
        customer: `PPS-${pps}${op && op !== '--' ? ` • ${op}` : ''}`,
        priority: tag,
        initialPlaced: 0,
        skuLines: new Map()
      })
    }

    const entry = orderMap.get(orderId)
    const prev = entry.skuLines.get(sku) || { sku, qty: 0, units: 0 }
    prev.qty += cases
    prev.units += units
    entry.skuLines.set(sku, prev)
  }

  const selected = []
  for (const entry of orderMap.values()) {
    const lines = [...entry.skuLines.values()]
    const totalCases = lines.reduce((s, l) => s + l.qty, 0)
    if (lines.length >= 2 && totalCases >= 5 && totalCases <= 16) {
      selected.push({
        orderId: entry.orderId,
        customer: entry.customer,
        priority: entry.priority,
        initialPlaced: 0,
        lines
      })
    }
    if (selected.length >= 10) break
  }

  return selected.length > 0 ? hydrateWaveTemplates(selected) : []
}

// High-volume real Full-Pallet LTL bulk orders from outbound_11th-Sep-2026-7_55-am.csv
export const FULL_PALLET_ORDERS = [
  {
    orderId: '7411968',
    customer: 'PPS-14 • Durrell',
    tag: 'TLNOP01',
    sku: 'CF258A',
    name: 'HP 58A Black LaserJet Toner (Full Pallet)',
    casesPerPallet: 48,
    layers: 3,
    rows: 4,
    cols: 4,
    totalWeightKg: 51.4,
    variant: 'whiteBox'
  },
  {
    orderId: '7403951',
    customer: 'PPS-10 • Crisbeili',
    tag: 'TLNOP01',
    sku: 'CF226A',
    name: 'HP 26A Black LaserJet Toner (Full Pallet)',
    casesPerPallet: 48,
    layers: 3,
    rows: 4,
    cols: 4,
    totalWeightKg: 48.0,
    variant: 'whiteBox'
  },
  {
    orderId: '7404740',
    customer: 'PPS-10 • nicole',
    tag: 'TLNOP01',
    sku: 'W1480X',
    name: 'HP 148X High-Yield Toner (Full Pallet)',
    casesPerPallet: 36,
    layers: 3,
    rows: 3,
    cols: 4,
    totalWeightKg: 54.0,
    variant: 'kraft'
  },
  {
    orderId: '7402486',
    customer: 'PPS-10 • Darlin',
    tag: 'TLNOP01',
    sku: 'G0Y74A',
    name: 'HP 891 10L Latex Ink (Full Pallet)',
    casesPerPallet: 36,
    layers: 3,
    rows: 3,
    cols: 4,
    totalWeightKg: 385.2,
    variant: 'darkKraft'
  }
]
