import React from 'react'

export default function SideGuides({ dim }) {
  const { setWidth, setLength, sideGuideHeight, sideGuideThickness } = dim
  
  // Left Guide
  const xLeft = sideGuideThickness / 2
  // Right Guide
  const xRight = setWidth - sideGuideThickness / 2
  
  return (
    <group>
      {/* Left Guide */}
      <mesh position={[xLeft, setLength / 2, sideGuideHeight / 2]} castShadow receiveShadow>
        <boxGeometry args={[sideGuideThickness, setLength, sideGuideHeight]} />
        <meshStandardMaterial color="#ea580c" /> {/* Safety Orange */}
      </mesh>
      
      {/* Right Guide */}
      <mesh position={[xRight, setLength / 2, sideGuideHeight / 2]} castShadow receiveShadow>
        <boxGeometry args={[sideGuideThickness, setLength, sideGuideHeight]} />
        <meshStandardMaterial color="#ea580c" /> {/* Safety Orange */}
      </mesh>
    </group>
  )
}
