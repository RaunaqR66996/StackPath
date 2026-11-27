// Pallet footprint: 1.016m (W) x 1.2192m (D)
// RollerRail center Z = railHeight (0.0889) + rollerDia/2 (0.0254) + 0.005 = 0.1193
// Roller top Z = 0.1193 + 0.0254 = 0.1447
// Pallet center Z = 0.1447 + palletHeight/2 (0.075) = 0.2197
// Top of pallet (0.2197 + 0.075 = 0.2947) + 4mm slip sheet = 0.2987
export const PALLET_TOP_SURFACE_Z = 0.2987
export const CARTONS_PER_PALLET = 12

export const LANE_CONFIG = [
  {
    index: 0,
    laneNumber: 1,
    zone: 'A',
    label: 'Lane 1 (Left Rear)',
    baseOrderNum: 8821,
    // Set 1: x = -4.5544 + 1.27/2 = -3.9194, y = -4.6 + (5.25 - 1.2192/2 - 0.2) = -0.1596
    palletCenterLocal: [-3.9194, -0.1596],
    pickOriginLocal: [-1.45, -0.16, 1.05]
  },
  {
    index: 1,
    laneNumber: 2,
    zone: 'A',
    label: 'Lane 2 (Front Left)',
    baseOrderNum: 8822,
    // Set 2: x = -4.5544 + 1.27 + 0.9144 + 1.27/2 = -1.735, y = -4.6 + 1.2192/2 + 0.3 = -3.6904
    palletCenterLocal: [-1.735, -3.6904],
    pickOriginLocal: [-0.25, -1.6, 1.02]
  },
  {
    index: 2,
    laneNumber: 3,
    zone: 'B',
    label: 'Lane 3 (Front Right)',
    baseOrderNum: 8823,
    // Set 3: x = -4.5544 + 2*1.27 + 0.9144 + 2.2 + 1.27/2 = +1.735, y = -3.6904
    palletCenterLocal: [1.735, -3.6904],
    pickOriginLocal: [0.25, -1.6, 1.02]
  },
  {
    index: 3,
    laneNumber: 4,
    zone: 'B',
    label: 'Lane 4 (Right Rear)',
    baseOrderNum: 8824,
    // Set 4: x = +3.9194, y = -0.1596
    palletCenterLocal: [3.9194, -0.1596],
    pickOriginLocal: [1.45, -0.16, 1.05]
  }
]

const LAYER_HEIGHTS = [0.28, 0.26, 0.24]

const LAYER_TEMPLATES = [
  // Layer 0 (Base): classic StackPath footprints inside 1.016 x 1.2192
  [
    { x: -0.22, y: -0.35, w: 0.40, d: 0.30, label: '40x30', weightKg: 8.4, variant: 'kraft' },
    { x: 0.22, y: -0.35, w: 0.40, d: 0.30, label: '40x30', weightKg: 7.9, variant: 'darkKraft' },
    { x: -0.12, y: 0.10, w: 0.60, d: 0.40, label: '60x40', weightKg: 14.2, variant: 'kraft' },
    { x: 0.28, y: 0.35, w: 0.30, d: 0.30, label: '30x30', weightKg: 6.1, variant: 'whiteBox' }
  ],
  // Layer 1 (Interlocking Tie Layer)
  [
    { x: -0.21, y: -0.30, w: 0.48, d: 0.34, label: '48x34', weightKg: 10.6, variant: 'darkKraft' },
    { x: 0.24, y: -0.28, w: 0.38, d: 0.36, label: '38x36', weightKg: 9.2, variant: 'whiteBox' },
    { x: -0.22, y: 0.22, w: 0.42, d: 0.42, label: '42x42', weightKg: 11.4, variant: 'kraft' },
    { x: 0.23, y: 0.24, w: 0.42, d: 0.38, label: '42x38', weightKg: 10.1, variant: 'kraft' }
  ],
  // Layer 2 (Top Cap Layer)
  [
    { x: -0.21, y: -0.34, w: 0.40, d: 0.30, label: '40x30', weightKg: 7.3, variant: 'whiteBox' },
    { x: 0.21, y: -0.34, w: 0.40, d: 0.30, label: '40x30', weightKg: 7.5, variant: 'kraft' },
    { x: -0.13, y: 0.14, w: 0.54, d: 0.36, label: '54x36', weightKg: 11.8, variant: 'darkKraft' },
    { x: 0.27, y: 0.28, w: 0.32, d: 0.32, label: '32x32', weightKg: 6.4, variant: 'kraft' }
  ]
]

export function getLayerBaseOffset(layerIndex) {
  let offset = 0
  for (let i = 0; i < layerIndex; i++) {
    offset += LAYER_HEIGHTS[i] || 0.25
  }
  return offset
}

export function generatePalletBuildPlan(laneIndex) {
  const plan = []
  let idx = 0
  const laneOffsets = [0, 1, 2, 3]
  const shift = laneOffsets[laneIndex % 4]

  for (let layer = 0; layer < LAYER_TEMPLATES.length; layer++) {
    const h = LAYER_HEIGHTS[layer]
    const baseZ = getLayerBaseOffset(layer)
    const template = LAYER_TEMPLATES[layer]

    for (let i = 0; i < template.length; i++) {
      // Slightly vary slot order per lane for realistic mixed-SKU picking
      const t = template[(i + shift) % template.length]
      const skuNum = 100 + laneIndex * 20 + idx + 1
      plan.push({
        slotIndex: idx,
        layer,
        x: t.x,
        y: t.y,
        w: t.w,
        d: t.d,
        h,
        label: t.label,
        sku: `SP-${skuNum}`,
        weightKg: t.weightKg,
        variant: t.variant,
        // Z relative to pallet top surface (slip sheet)
        relZ: baseZ + h / 2,
        layerBaseRelZ: baseZ,
        // Local scene Z for FlyingCarton target
        worldLocalZ: PALLET_TOP_SURFACE_Z + baseZ + h / 2
      })
      idx++
    }
  }
  return plan
}

export const LANE_PLANS = [0, 1, 2, 3].map((i) => generatePalletBuildPlan(i))
