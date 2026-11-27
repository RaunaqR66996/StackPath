import React from 'react'
import * as THREE from 'three'
import { Text } from '@react-three/drei'

export default function WoodenPallet({ position, dim, transparent, isWrongSku }) {
  const { palletWidth, palletDepth, palletHeight } = dim
  
  // A standard pallet consists of:
  // - Top deck boards
  // - Stringers (3 beams in the middle)
  // - Bottom deck boards
  
  const boardThickness = 0.02
  const stringerWidth = 0.04
  const numTopBoards = 7
  const boardSpacing = (palletDepth - (numTopBoards * boardThickness)) / (numTopBoards - 1)

  const opacity = transparent ? 0.3 : 1
  const woodMaterial = <meshStandardMaterial color="#d4a373" transparent={transparent} opacity={opacity} roughness={0.9} />

  const topBoards = []
  for (let i = 0; i < numTopBoards; i++) {
    const yPos = -palletDepth/2 + boardThickness/2 + i * (boardThickness + boardSpacing)
    topBoards.push(
      <mesh key={`top-${i}`} position={[0, yPos, palletHeight/2 - boardThickness/2]} castShadow={!transparent}>
        <boxGeometry args={[palletWidth, boardThickness, boardThickness]} />
        {woodMaterial}
      </mesh>
    )
  }

  // 3 Stringers
  const stringers = [-palletWidth/2 + stringerWidth/2, 0, palletWidth/2 - stringerWidth/2].map((x, i) => (
    <mesh key={`stringer-${i}`} position={[x, 0, 0]} castShadow={!transparent}>
      <boxGeometry args={[stringerWidth, palletDepth, palletHeight - boardThickness * 2]} />
      {woodMaterial}
    </mesh>
  ))

  // 3 Bottom boards
  const bottomBoards = [-palletDepth/2 + boardThickness/2, 0, palletDepth/2 - boardThickness/2].map((y, i) => (
    <mesh key={`bottom-${i}`} position={[0, y, -palletHeight/2 + boardThickness/2]} castShadow={!transparent}>
      <boxGeometry args={[palletWidth, boardThickness, boardThickness]} />
      {woodMaterial}
    </mesh>
  ))

  // Slip Sheet (Cardboard)
  const slipSheetThickness = 0.004 // 4mm thick corrugated cardboard
  const slipSheet = (
    <mesh position={[0, 0, palletHeight/2 + slipSheetThickness/2]} castShadow={!transparent}>
      <boxGeometry args={[palletWidth - 0.04, palletDepth - 0.04, slipSheetThickness]} />
      <meshStandardMaterial color="#c2a476" roughness={1.0} transparent={transparent} opacity={opacity} />
    </mesh>
  )

  const lightColor = isWrongSku ? "#ff1f1f" : "#39ff14"

  // Augmented Reality Carton Projections (Neon Green or Red)
  const ProjectedCarton = ({ x, y, w, d, label }) => (
    <group position={[x, y, palletHeight/2 + slipSheetThickness + 0.001]}>
      {/* Glowing inner fill with AdditiveBlending for intense light effect */}
      <mesh>
        <planeGeometry args={[w, d]} />
        <meshBasicMaterial 
          color={lightColor} 
          transparent 
          opacity={0.4} 
          depthWrite={false} 
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* Intense wireframe outline */}
      <mesh>
        <planeGeometry args={[w, d]} />
        <meshBasicMaterial 
          color={lightColor} 
          wireframe 
          transparent 
          opacity={1.0} 
          depthWrite={false} 
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* Size Label */}
      <Text 
        position={[0, 0, 0.002]} 
        color="#ffffff" // White core for the laser text
        outlineColor={lightColor} // Glow around the text
        outlineWidth={0.005}
        fontSize={0.08}
        anchorX="center" 
        anchorY="middle"
        depthWrite={false}
      >
        {label}
      </Text>
    </group>
  )

  const projectedCartons = !transparent ? (
    <group>
      <ProjectedCarton x={-0.22} y={-0.35} w={0.4} d={0.3} label="40x30" />
      <ProjectedCarton x={0.22} y={-0.35} w={0.4} d={0.3} label="40x30" />
      <ProjectedCarton x={-0.12} y={0.10} w={0.6} d={0.4} label="60x40" />
      <ProjectedCarton x={0.28} y={0.35} w={0.3} d={0.3} label="30x30" />
    </group>
  ) : null

  return (
    <group position={position}>
      {topBoards}
      {stringers}
      {bottomBoards}
      {slipSheet}
      {projectedCartons}
    </group>
  )
}
