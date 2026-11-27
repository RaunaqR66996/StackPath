import React, { useMemo } from 'react'
import { getHazardStripeTexture } from '../../utils/textures'

export default function FrontEntryPlate({ dim }) {
  const { setWidth, basePlateThick } = dim
  const plateDepth = 0.3
  const hazardTexture = useMemo(() => getHazardStripeTexture(6), [])

  return (
    <group position={[0, -plateDepth, 0]}>
      {/* Base lead-in plate */}
      <mesh position={[setWidth / 2, plateDepth / 2, basePlateThick / 2]} castShadow receiveShadow>
        <boxGeometry args={[setWidth, plateDepth, basePlateThick]} />
        <meshStandardMaterial color="#4b5563" roughness={0.75} metalness={0.5} />
      </mesh>

      {/* Clean Hazard Striping along front edge */}
      <mesh position={[setWidth / 2, 0.055, basePlateThick + 0.001]} receiveShadow>
        <planeGeometry args={[setWidth, 0.1]} />
        <meshStandardMaterial map={hazardTexture} roughness={0.6} />
      </mesh>
    </group>
  )
}
