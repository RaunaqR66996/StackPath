export const PALLET_TOP_SURFACE_Z = 0.2987
export const CARTONS_PER_PALLET = 12

export const LANE_CONFIG = [
  {
    index: 0,
    laneNumber: 1,
    zone: 'A',
    label: 'Lane 1 (Left Rear)',
    palletCenterLocal: [-3.9194, -0.1596],
    // Side pick window transfer point inside/at edge of cage left opening
    stationOriginLocal: [-1.15, -0.16, 0.96],
    handoffLocal: [-1.85, -0.16, 0.96]
  },
  {
    index: 1,
    laneNumber: 2,
    zone: 'A',
    label: 'Lane 2 (Front Left)',
    palletCenterLocal: [-1.735, -3.6904],
    // Inside cage pick window onto front Carton Flow Bed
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

export const SKU_CATALOG = {
  'SKU-4010': {
    sku: 'SKU-4010',
    name: 'Hydraulic Fluid 4×5L',
    w: 0.56,
    d: 0.40,
    h: 0.28,
    label: '56×40',
    weightKg: 18.4,
    crushClass: 'HEAVY',
    variant: 'darkKraft'
  },
  'SKU-4025': {
    sku: 'SKU-4025',
    name: 'Organic Olive Oil 6×1L',
    w: 0.40,
    d: 0.30,
    h: 0.28,
    label: '40×30',
    weightKg: 12.6,
    crushClass: 'HEAVY',
    variant: 'kraft'
  },
  'SKU-4040': {
    sku: 'SKU-4040',
    name: 'Ceramic Tile Sample Kit',
    w: 0.40,
    d: 0.32,
    h: 0.28,
    label: '40×32',
    weightKg: 14.8,
    crushClass: 'HEAVY',
    variant: 'darkKraft'
  },
  'SKU-4088': {
    sku: 'SKU-4088',
    name: 'Precision Bearings Box',
    w: 0.32,
    d: 0.30,
    h: 0.28,
    label: '32×30',
    weightKg: 15.2,
    crushClass: 'HEAVY',
    variant: 'kraft'
  },
  'SKU-5110': {
    sku: 'SKU-5110',
    name: 'Sparkling Water 24pk',
    w: 0.44,
    d: 0.34,
    h: 0.26,
    label: '44×34',
    weightKg: 11.2,
    crushClass: 'MEDIUM',
    variant: 'whiteBox'
  },
  'SKU-5140': {
    sku: 'SKU-5140',
    name: 'Cold-Brew Coffee Case',
    w: 0.38,
    d: 0.34,
    h: 0.26,
    label: '38×34',
    weightKg: 9.8,
    crushClass: 'MEDIUM',
    variant: 'kraft'
  },
  'SKU-5180': {
    sku: 'SKU-5180',
    name: 'Stretch Film 4-Roll',
    w: 0.42,
    d: 0.40,
    h: 0.26,
    label: '42×40',
    weightKg: 10.4,
    crushClass: 'MEDIUM',
    variant: 'darkKraft'
  },
  'SKU-5210': {
    sku: 'SKU-5210',
    name: 'Medical Gloves 10bx',
    w: 0.40,
    d: 0.36,
    h: 0.26,
    label: '40×36',
    weightKg: 7.6,
    crushClass: 'MEDIUM',
    variant: 'whiteBox'
  },
  'SKU-6015': {
    sku: 'SKU-6015',
    name: 'LED High-Bay Fixtures',
    w: 0.50,
    d: 0.36,
    h: 0.24,
    label: '50×36',
    weightKg: 6.4,
    crushClass: 'LIGHT',
    variant: 'whiteBox'
  },
  'SKU-6042': {
    sku: 'SKU-6042',
    name: 'Industrial Paper Towels',
    w: 0.38,
    d: 0.30,
    h: 0.24,
    label: '38×30',
    weightKg: 4.5,
    crushClass: 'LIGHT',
    variant: 'kraft'
  },
  'SKU-6075': {
    sku: 'SKU-6075',
    name: 'Sensor Control Modules',
    w: 0.32,
    d: 0.30,
    h: 0.24,
    label: '32×30',
    weightKg: 5.1,
    crushClass: 'LIGHT',
    variant: 'whiteBox'
  },
  'SKU-6090': {
    sku: 'SKU-6090',
    name: 'Corrugated Mailer Pack',
    w: 0.38,
    d: 0.28,
    h: 0.24,
    label: '38×28',
    weightKg: 3.9,
    crushClass: 'LIGHT',
    variant: 'darkKraft'
  }
}

const LAYER_HEIGHTS = [0.28, 0.26, 0.24]

export function getLayerBaseOffset(layerIndex) {
  let offset = 0
  for (let i = 0; i < layerIndex; i++) {
    offset += LAYER_HEIGHTS[i] || 0.25
  }
  return offset
}

// Guaranteed non-overlapping 4-slot templates per interlocking layer inside 1.016 x 1.2192
const LAYER_SLOT_POSITIONS = [
  // Layer 0 (Base Heavy)
  [
    { slotCode: 'L1-A1', x: -0.23, y: -0.34, maxW: 0.44, maxD: 0.42 },
    { slotCode: 'L1-A2', x: 0.23, y: -0.34, maxW: 0.44, maxD: 0.42 },
    { slotCode: 'L1-B1', x: -0.14, y: 0.18, maxW: 0.6, maxD: 0.44 },
    { slotCode: 'L1-B2', x: 0.30, y: 0.24, maxW: 0.34, maxD: 0.40 }
  ],
  // Layer 1 (Interlocking Medium Tie)
  [
    { slotCode: 'L2-A1', x: -0.22, y: -0.31, maxW: 0.46, maxD: 0.40 },
    { slotCode: 'L2-A2', x: 0.24, y: -0.30, maxW: 0.42, maxD: 0.40 },
    { slotCode: 'L2-B1', x: -0.22, y: 0.23, maxW: 0.44, maxD: 0.44 },
    { slotCode: 'L2-B2', x: 0.23, y: 0.24, maxW: 0.44, maxD: 0.44 }
  ],
  // Layer 2 (Top Cap Light)
  [
    { slotCode: 'L3-A1', x: -0.22, y: -0.33, maxW: 0.42, maxD: 0.38 },
    { slotCode: 'L3-A2', x: 0.22, y: -0.33, maxW: 0.42, maxD: 0.38 },
    { slotCode: 'L3-B1', x: -0.15, y: 0.18, maxW: 0.56, maxD: 0.42 },
    { slotCode: 'L3-B2', x: 0.28, y: 0.26, maxW: 0.34, maxD: 0.36 }
  ]
]

const CRUSH_RANK = { HEAVY: 0, MEDIUM: 1, LIGHT: 2 }

export function computeOrderPalletSlots(order) {
  // Expand all order lines into individual carton items
  const expanded = []
  order.lines.forEach((line) => {
    const spec = SKU_CATALOG[line.sku]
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

  // Sort heaviest / non-crushable items first so Layer 0 gets heavy base cartons
  expanded.sort((a, b) => {
    const rankDiff = CRUSH_RANK[a.crushClass] - CRUSH_RANK[b.crushClass]
    if (rankDiff !== 0) return rankDiff
    return b.weightKg - a.weightKg
  })

  // Assign into up to 12 physical pallet slots across 3 layers
  return expanded.slice(0, CARTONS_PER_PALLET).map((item, slotIndex) => {
    const layer = Math.floor(slotIndex / 4)
    const posInLayer = slotIndex % 4
    const slotGeom = LAYER_SLOT_POSITIONS[layer][posInLayer]
    const h = LAYER_HEIGHTS[layer]
    const layerBaseRelZ = getLayerBaseOffset(layer)

    const w = Math.min(item.w, slotGeom.maxW)
    const d = Math.min(item.d, slotGeom.maxD)

    return {
      slotIndex,
      slotCode: slotGeom.slotCode,
      layer,
      x: slotGeom.x,
      y: slotGeom.y,
      w,
      d,
      h,
      label: item.label,
      sku: item.sku,
      name: item.name,
      weightKg: item.weightKg,
      crushClass: item.crushClass,
      variant: item.variant,
      orderId: item.orderId,
      lineIndex: item.lineIndex,
      lineUnitNum: item.lineUnitNum,
      lineQty: item.lineQty,
      relZ: layerBaseRelZ + h / 2,
      layerBaseRelZ,
      worldLocalZ: PALLET_TOP_SURFACE_Z + layerBaseRelZ + h / 2
    }
  })
}

const WAVE_TEMPLATES = [
  {
    orderId: 'ORD-1001',
    customer: 'Northstar Logistics',
    priority: 'EXPRESS',
    initialPlaced: 3,
    lines: [
      { sku: 'SKU-4010', qty: 1 },
      { sku: 'SKU-4025', qty: 2 },
      { sku: 'SKU-5110', qty: 3 },
      { sku: 'SKU-6042', qty: 2 }
    ]
  },
  {
    orderId: 'ORD-1002',
    customer: 'Apex Retail Hub',
    priority: 'EXPRESS',
    initialPlaced: 1,
    lines: [
      { sku: 'SKU-4040', qty: 2 },
      { sku: 'SKU-4088', qty: 1 },
      { sku: 'SKU-5140', qty: 3 },
      { sku: 'SKU-6075', qty: 2 }
    ]
  },
  {
    orderId: 'ORD-1003',
    customer: 'MetroMed Supply',
    priority: 'STANDARD',
    initialPlaced: 2,
    lines: [
      { sku: 'SKU-4025', qty: 2 },
      { sku: 'SKU-5210', qty: 4 },
      { sku: 'SKU-6075', qty: 2 }
    ]
  },
  {
    orderId: 'ORD-1004',
    customer: 'Harbor Hardware',
    priority: 'STANDARD',
    initialPlaced: 0,
    lines: [
      { sku: 'SKU-4010', qty: 1 },
      { sku: 'SKU-4088', qty: 2 },
      { sku: 'SKU-5180', qty: 2 },
      { sku: 'SKU-6015', qty: 2 }
    ]
  },
  {
    orderId: 'ORD-1005',
    customer: 'Summit Grocers',
    priority: 'EXPRESS',
    initialPlaced: 0,
    lines: [
      { sku: 'SKU-4025', qty: 3 },
      { sku: 'SKU-5110', qty: 3 },
      { sku: 'SKU-5140', qty: 2 },
      { sku: 'SKU-6042', qty: 2 }
    ]
  },
  {
    orderId: 'ORD-1006',
    customer: 'Vanguard Auto Parts',
    priority: 'STANDARD',
    initialPlaced: 0,
    lines: [
      { sku: 'SKU-4010', qty: 2 },
      { sku: 'SKU-4088', qty: 2 },
      { sku: 'SKU-5180', qty: 2 },
      { sku: 'SKU-6090', qty: 2 }
    ]
  },
  {
    orderId: 'ORD-1007',
    customer: 'Cascade Builders',
    priority: 'STANDARD',
    initialPlaced: 0,
    lines: [
      { sku: 'SKU-4040', qty: 3 },
      { sku: 'SKU-5180', qty: 3 },
      { sku: 'SKU-6015', qty: 2 }
    ]
  },
  {
    orderId: 'ORD-1008',
    customer: 'Brightline Clinics',
    priority: 'EXPRESS',
    initialPlaced: 0,
    lines: [
      { sku: 'SKU-4025', qty: 2 },
      { sku: 'SKU-5210', qty: 4 },
      { sku: 'SKU-6075', qty: 3 }
    ]
  },
  {
    orderId: 'ORD-1009',
    customer: 'Pacific Packaging',
    priority: 'STANDARD',
    initialPlaced: 0,
    lines: [
      { sku: 'SKU-4088', qty: 2 },
      { sku: 'SKU-5140', qty: 2 },
      { sku: 'SKU-6042', qty: 3 },
      { sku: 'SKU-6090', qty: 3 }
    ]
  },
  {
    orderId: 'ORD-1010',
    customer: 'Atlas Cold Chain',
    priority: 'EXPRESS',
    initialPlaced: 0,
    lines: [
      { sku: 'SKU-4010', qty: 2 },
      { sku: 'SKU-4040', qty: 2 },
      { sku: 'SKU-5110', qty: 4 },
      { sku: 'SKU-6015', qty: 2 }
    ]
  }
]

export function createInitialWaveOrders() {
  return WAVE_TEMPLATES.map((tpl, idx) => {
    const lines = tpl.lines.map((l, lineIndex) => {
      const spec = SKU_CATALOG[l.sku]
      return {
        lineIndex,
        sku: l.sku,
        name: spec.name,
        label: spec.label,
        weightKg: spec.weightKg,
        qty: l.qty,
        pickedQty: 0
      }
    })

    const draftOrder = {
      orderId: tpl.orderId,
      customer: tpl.customer,
      priority: tpl.priority,
      status: idx < 4 ? 'ACTIVE' : 'QUEUED',
      laneIndex: idx < 4 ? idx : null,
      placedCount: tpl.initialPlaced,
      lines
    }

    const slots = computeOrderPalletSlots(draftOrder)

    // Sync initial pre-placed cartons to each order line's pickedQty
    for (let s = 0; s < tpl.initialPlaced && s < slots.length; s++) {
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
