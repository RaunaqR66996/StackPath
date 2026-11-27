import React from 'react'

export default function FrontEntryPlate({ dim }) {
  const { setWidth, basePlateThick } = dim
  const plateDepth = 0.3 // 300 mm deep entry plate
  
  return (
    <group position={[0, -plateDepth, 0]}>
      {/* Base lead-in plate */}
      <mesh position={[setWidth / 2, plateDepth / 2, basePlateThick / 2]} castShadow receiveShadow>
        <boxGeometry args={[setWidth, plateDepth, basePlateThick]} />
        <meshStandardMaterial color="#666" roughness={0.8} />
      </mesh>
      
      {/* Hazard Striping at the very front edge */}
      <group position={[setWidth / 2, 0.05, basePlateThick + 0.001]}>
        <mesh>
          <planeGeometry args={[setWidth, 0.1]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
        {Array.from({ length: Math.floor(setWidth / 0.1) }).map((_, i) => (
          <mesh key={i} position={[-setWidth/2 + 0.05 + i * 0.1, 0, 0.001]} rotation={[0, 0, Math.PI / 4]}>
            <planeGeometry args={[0.05, 0.15]} />
            <meshBasicMaterial color="#111" />
          </mesh>
        ))}
      </group>
    </group>
  )
}
