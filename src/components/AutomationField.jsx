import React from 'react'
import * as THREE from 'three'
import { Grid } from '@react-three/drei'

export default function AutomationField() {
  // Dimensions for 1 acre field (approx 330 ft x 132 ft)
  // 100 meters wide (X), 40 meters deep (Y)
  const width = 100
  const depth = 40
  const height = 3 // 3 meter tall perimeter fence
  
  // The field starts right behind the pick station cage.
  // The cage's back edge is at Y = 1.1 (since depth is 2.2, centered at 0).
  const startY = 1.1
  const endY = startY + depth
  
  // Center X of the field is 0
  const leftX = -width / 2
  const rightX = width / 2

  // Cage opening dimensions (the "4th door")
  const cageLeftX = -1.5
  const cageRightX = 1.5

  // Fence material (semi-transparent light yellow mesh to look like chainlink)
  const fenceMaterialArgs = {
    color: '#fef08a', // Light yellow color for safety fencing
    transparent: true,
    opacity: 0.8,
    roughness: 0.8,
    wireframe: true // creates a fast, cheap mesh look for massive structures
  }

  // Solid yellow top/bottom rails for the fence
  const railMaterialArgs = {
    color: '#fbbf24', // Safety yellow
    roughness: 0.6
  }

  // Helper to draw a fence panel
  const FencePanel = ({ position, args }) => (
    <group position={position}>
      {/* Mesh Body */}
      <mesh position={[0, 0, height / 2]}>
        <boxGeometry args={[
          args[0], 
          args[1], 
          args[2],
          Math.max(1, Math.floor(args[0] * 5)), // 5 segments per meter for dense mesh look
          Math.max(1, Math.floor(args[1] * 5)),
          Math.max(1, Math.floor(args[2] * 5))
        ]} />
        <meshStandardMaterial {...fenceMaterialArgs} />
      </mesh>
      {/* Top Rail */}
      <mesh position={[0, 0, height]}>
        <boxGeometry args={[args[0] === 0.05 ? 0.1 : args[0], args[1] === 0.05 ? 0.1 : args[1], 0.1]} />
        <meshStandardMaterial {...railMaterialArgs} />
      </mesh>
      {/* Bottom Rail */}
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[args[0] === 0.05 ? 0.1 : args[0], args[1] === 0.05 ? 0.1 : args[1], 0.1]} />
        <meshStandardMaterial {...railMaterialArgs} />
      </mesh>
    </group>
  )

  return (
    <group>
      {/* The Empty Floor of the Automation Field */}
      <group position={[0, startY + depth / 2, 0]}>
        {/* Solid base floor */}
        <mesh receiveShadow>
          <planeGeometry args={[width, depth]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
        </mesh>
        
        {/* High quality Grid mapped perfectly to the field floor */}
        {/* The Grid natively lies in XZ. We rotate it by Math.PI/2 to lay on the local XY plane */}
        <Grid
          position={[0, 0, 0.01]}
          rotation={[Math.PI / 2, 0, 0]}
          args={[width, depth]}
          cellSize={1}
          cellThickness={1.2}
          cellColor="#555555"
          sectionSize={5}
          sectionThickness={1.8}
          sectionColor="#fbbf24" // Yellow section lines like the gridHelper center lines
          fadeDistance={50}
          fadeStrength={1.5}
        />
      </group>

      {/* Perimeter Fences */}
      
      {/* Left Wall */}
      <FencePanel 
        position={[leftX, startY + depth / 2, 0]} 
        args={[0.05, depth, height]} 
      />
      
      {/* Right Wall */}
      <FencePanel 
        position={[rightX, startY + depth / 2, 0]} 
        args={[0.05, depth, height]} 
      />
      
      {/* Back Wall */}
      <FencePanel 
        position={[0, endY, 0]} 
        args={[width, 0.05, height]} 
      />
      
      {/* Front Wall (Split to leave the cage open) */}
      {/* Front Wall - Left Segment */}
      <FencePanel 
        position={[leftX + (cageLeftX - leftX) / 2, startY, 0]} 
        args={[Math.abs(cageLeftX - leftX), 0.05, height]} 
      />
      
      {/* Front Wall - Right Segment */}
      <FencePanel 
        position={[cageRightX + (rightX - cageRightX) / 2, startY, 0]} 
        args={[Math.abs(rightX - cageRightX), 0.05, height]} 
      />

    </group>
  )
}
