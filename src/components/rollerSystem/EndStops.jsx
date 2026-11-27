import React from 'react'
import * as THREE from 'three'

export default function EndStops({ dim }) {
  const { setWidth, setLength, endStopHeight } = dim
  const thickness = 0.010 // 10 mm
  
  // Create triangular gusset shape
  const gussetShape = new THREE.Shape()
  gussetShape.moveTo(0, 0)
  gussetShape.lineTo(0, endStopHeight)
  gussetShape.lineTo(0.1, 0)
  gussetShape.lineTo(0, 0)

  const extrudeSettings = { depth: 0.01, bevelEnabled: false }

  return (
    <group position={[0, setLength, 0]}>
      {/* Main Stop Plate */}
      <mesh position={[setWidth / 2, -thickness / 2, endStopHeight / 2]} castShadow>
        <boxGeometry args={[setWidth, thickness, endStopHeight]} />
        <meshStandardMaterial color="#fbbf24" /> {/* Safety Yellow */}
      </mesh>
      
      {/* Gussets behind the stop plate (Y positive) */}
      {[0.2, 0.5, 0.8, 1.1].map((x, i) => (
        <mesh key={i} position={[x, 0, 0]} rotation={[Math.PI / 2, Math.PI / 2, 0]}>
          <extrudeGeometry args={[gussetShape, extrudeSettings]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      ))}
    </group>
  )
}
