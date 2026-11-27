import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export default function CartonFlowBed({ isUp }) {
  const groupRef = useRef()
  
  // Animation loop
  useFrame((state, delta) => {
    if (groupRef.current) {
      const targetZ = isUp ? 0.75 : 0.04 // 0.04 rests slightly above floor when retracted
      groupRef.current.position.z += (targetZ - groupRef.current.position.z) * 5 * delta
    }
  })

  // Bed spans from Y = -1.1 (cage door) to Y = -4.6 (front of pallet rollers)
  // Length = 3.5m. Center Y = -2.85m.
  const length = 3.5
  const width = 0.8
  const sideRailHeight = 0.08
  const sideRailWidth = 0.04
  
  // Generate wheels
  const wheelRows = []
  const numRows = Math.floor(length / 0.08)
  const numCols = 6
  const rowSpacing = length / numRows
  
  for (let i = 0; i < numRows; i++) {
    const yPos = -length/2 + (i + 0.5) * rowSpacing
    for (let j = 0; j < numCols; j++) {
      const xPos = -width/2 + sideRailWidth + 0.04 + j * ((width - sideRailWidth*2 - 0.08) / (numCols - 1))
      wheelRows.push(
        <mesh key={`wheel-${i}-${j}`} position={[xPos, yPos, 0]} rotation={[0, 0, Math.PI/2]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.02, 12]} />
          <meshStandardMaterial color="#111" roughness={0.6} />
        </mesh>
      )
    }
    // Axle
    wheelRows.push(
      <mesh key={`axle-${i}`} position={[0, yPos, 0]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.005, 0.005, width - sideRailWidth*2, 8]} />
        <meshStandardMaterial color="#ccc" metalness={0.8} />
      </mesh>
    )
  }

  return (
    <group position={[0, -2.85, 0]}>
      {/* Animated bed */}
      <group ref={groupRef} position={[0, 0, 0.75]}>
        {/* Left Rail */}
        <mesh position={[-width/2 + sideRailWidth/2, 0, 0]} castShadow>
          <boxGeometry args={[sideRailWidth, length, sideRailHeight]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.4} roughness={0.5} /> {/* White accent */}
        </mesh>
        
        {/* Right Rail */}
        <mesh position={[width/2 - sideRailWidth/2, 0, 0]} castShadow>
          <boxGeometry args={[sideRailWidth, length, sideRailHeight]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.4} roughness={0.5} />
        </mesh>

        {/* Wheels */}
        {wheelRows}
        
        {/* End Plates */}
        <mesh position={[0, length/2, 0]} castShadow>
          <boxGeometry args={[width, 0.02, sideRailHeight]} />
          <meshStandardMaterial color="#e5e7eb" />
        </mesh>
        <mesh position={[0, -length/2, 0]} castShadow>
          <boxGeometry args={[width, 0.02, sideRailHeight]} />
          <meshStandardMaterial color="#e5e7eb" />
        </mesh>
      </group>
      
      {/* Legs */}
      <Legs isUp={isUp} length={length} width={width} />
    </group>
  )
}

function Legs({ isUp, length, width }) {
  const legsRef = useRef()
  
  useFrame((state, delta) => {
    if (legsRef.current) {
      const targetScale = isUp ? 1 : 0.01 // shrink to almost 0 when retracted
      legsRef.current.scale.z += (targetScale - legsRef.current.scale.z) * 5 * delta
    }
  })

  const legZ = 0.75 / 2
  const legH = 0.75
  const insetX = width/2 - 0.06
  const insetY = length/2 - 0.2

  return (
    <group ref={legsRef}>
      <mesh position={[-insetX, insetY, legZ]} castShadow>
        <boxGeometry args={[0.04, 0.04, legH]} />
        <meshStandardMaterial color="#666" />
      </mesh>
      <mesh position={[insetX, insetY, legZ]} castShadow>
        <boxGeometry args={[0.04, 0.04, legH]} />
        <meshStandardMaterial color="#666" />
      </mesh>
      <mesh position={[-insetX, -insetY, legZ]} castShadow>
        <boxGeometry args={[0.04, 0.04, legH]} />
        <meshStandardMaterial color="#666" />
      </mesh>
      <mesh position={[insetX, -insetY, legZ]} castShadow>
        <boxGeometry args={[0.04, 0.04, legH]} />
        <meshStandardMaterial color="#666" />
      </mesh>
    </group>
  )
}
