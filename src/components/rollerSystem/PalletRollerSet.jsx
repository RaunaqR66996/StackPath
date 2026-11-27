import React from 'react'
import RollerRail from './RollerRail'
import SideGuides from './SideGuides'
import EndStops from './EndStops'
import WoodenPallet from './WoodenPallet'
import FrontEntryPlate from './FrontEntryPlate'

export default function PalletRollerSet({
  position,
  dim,
  setIndex,
  showPallets,
  transparentPallets,
  isWrongSku,
  eStop,
  showProjectors,
  isProjectedLane,
  projectedSlot,
  placedFlashSlot = null,
  order,
  isDispatching
}) {
  const rails = dim.railCenters.map((centerX, i) => (
    <RollerRail key={`rail-${i}`} position={[centerX, 0, 0]} dim={dim} />
  ))

  const palletBaseZ = dim.railHeight + dim.rollerDia + 0.005 + dim.palletHeight / 2

  return (
    <group position={position}>
      {rails}
      <SideGuides dim={dim} />
      <EndStops dim={dim} />
      <FrontEntryPlate dim={dim} />

      {showPallets && (
        <WoodenPallet
          dim={dim}
          transparent={transparentPallets}
          isWrongSku={isWrongSku}
          eStop={eStop}
          showProjectors={showProjectors}
          isProjectedLane={isProjectedLane}
          projectedSlot={projectedSlot}
          placedFlashSlot={placedFlashSlot}
          order={order}
          isDispatching={isDispatching}
          position={[
            dim.setWidth / 2,
            setIndex === 1 || setIndex === 4
              ? dim.setLength - dim.palletDepth / 2 - 0.2
              : dim.palletDepth / 2 + 0.3,
            palletBaseZ
          ]}
        />
      )}
    </group>
  )
}
