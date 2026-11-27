import React from 'react'
import PalletRollerSet from './PalletRollerSet'
import FloorGaps from './FloorGaps'
import SystemLabels from './SystemLabels'

export const SYS_DIM = {
  numSets: 4,
  setWidth: 1.27,
  setLength: 1.8288,
  gap: 0.9144,
  middleGap: 2.2,
  totalWidth: 9.1088,
  railWidth: 0.0762,
  railHeight: 0.0889,
  rollerDia: 0.0508,
  rollerWidth: 0.0254,
  rollerPitch: 0.0762,
  sideGuideHeight: 0.0762,
  sideGuideThickness: 0.025,
  endStopHeight: 0.1016,
  basePlateThick: 0.00635,
  anchorDia: 0.0095,
  palletWidth: 1.016,
  palletDepth: 1.2192,
  palletHeight: 0.15,
  railCenters: [0.2032, 0.4826, 0.7874, 1.0668]
}

export default function RollerSystem({
  position,
  showLabels,
  showPallets,
  transparentPallets,
  isWrongSku,
  eStop,
  showProjectors,
  projectedLane = null,
  currentTask = null,
  lastPlacedConfirm = null,
  laneOrders = [],
  dispatchingLanes = {}
}) {
  const sets = []
  const gaps = []

  let currentX = 0
  for (let i = 0; i < SYS_DIM.numSets; i++) {
    const isSideSet = i === 0 || i === 3
    const customLength = isSideSet ? 5.25 : SYS_DIM.setLength

    sets.push(
      <PalletRollerSet
        key={`set-${i}`}
        position={[currentX, 0, 0]}
        dim={{ ...SYS_DIM, setLength: customLength }}
        setIndex={i + 1}
        showPallets={showPallets}
        transparentPallets={transparentPallets}
        isWrongSku={isWrongSku}
        eStop={eStop}
        showProjectors={showProjectors}
        isProjectedLane={projectedLane === i}
        projectedSlot={projectedLane === i ? currentTask?.slot || null : null}
        placedFlashSlot={
          lastPlacedConfirm && lastPlacedConfirm.laneIndex === i ? lastPlacedConfirm.slot : null
        }
        order={laneOrders[i] || null}
        isDispatching={Boolean(dispatchingLanes[i])}
      />
    )

    if (i < SYS_DIM.numSets - 1) {
      const isMiddleGap = i === 1
      const currentGapWidth = isMiddleGap ? SYS_DIM.middleGap : SYS_DIM.gap

      gaps.push(
        <FloorGaps
          key={`gap-${i}`}
          position={[currentX + SYS_DIM.setWidth, 0, 0]}
          dim={{ ...SYS_DIM, gap: currentGapWidth }}
        />
      )
      currentX += SYS_DIM.setWidth + currentGapWidth
    }
  }

  return (
    <group position={position}>
      {sets}
      {gaps}
      {showLabels && <SystemLabels dim={SYS_DIM} />}
    </group>
  )
}
