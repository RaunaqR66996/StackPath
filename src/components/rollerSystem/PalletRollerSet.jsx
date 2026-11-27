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
  isActiveLane,
  placedCount,
  isDispatching
}) {
  const rails = dim.railCenters.map((centerX, i) => (
    <RollerRail key={`rail-${i}`} position={[centerX, 0, 0]} dim={dim} />
  ))

  // Roller top Z = railHeight (0.0889) + rollerDia (0.0508) + 0.005 = 0.1447
  // Pallet center sits cleanly on top of rollers at 0.1447 + palletHeight/2 (0.075) = 0.2197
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
          isActiveLane={isActiveLane}
          laneIndex={setIndex - 1}
          placedCount={placedCount}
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
