import React from 'react'
import RollerRail from './RollerRail'
import SideGuides from './SideGuides'
import EndStops from './EndStops'
import WoodenPallet from './WoodenPallet'
import FrontEntryPlate from './FrontEntryPlate'

export default function PalletRollerSet({ position, dim, setIndex, showPallets, transparentPallets, isWrongSku }) {
  const rails = dim.railCenters.map((centerX, i) => (
    <RollerRail key={`rail-${i}`} position={[centerX, 0, 0]} dim={dim} />
  ))

  return (
    <group position={position}>
      {/* 4 Roller Rails */}
      {rails}
      
      {/* Side Guides */}
      <SideGuides dim={dim} />
      
      {/* End Stop */}
      <EndStops dim={dim} />
      
      {/* Front Entry Lead-in */}
      <FrontEntryPlate dim={dim} />

      {/* Optional Pallet */}
      {showPallets && (
        <WoodenPallet 
          dim={dim} 
          transparent={transparentPallets} 
          isWrongSku={isWrongSku}
          position={[
            dim.setWidth / 2, 
            (setIndex === 1 || setIndex === 4) 
              ? dim.setLength - dim.palletDepth / 2 - 0.2 // Back of the lane
              : dim.palletDepth / 2 + 0.3,                 // Front of the lane
            dim.railHeight + dim.rollerDia / 2
          ]} 
        />
      )}
    </group>
  )
}
