import React from 'react'

export default function FloorGaps({ position, dim }) {
  const { gap, setLength } = dim
  
  return (
    <group position={position}>
      {/* Ergonomic Anti-Fatigue Rubber Mat */}
      <mesh position={[gap / 2, setLength / 2, 0.01]} castShadow receiveShadow>
        {/* Slightly smaller than the gap to show it's a mat placed on the floor */}
        <boxGeometry args={[gap - 0.1, setLength - 0.2, 0.02]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
      {/* Yellow Safety Border for the Mat */}
      <mesh position={[gap / 2, setLength / 2, 0.005]} castShadow receiveShadow>
        <boxGeometry args={[gap - 0.05, setLength - 0.15, 0.01]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.8} />
      </mesh>
    </group>
  )
}
