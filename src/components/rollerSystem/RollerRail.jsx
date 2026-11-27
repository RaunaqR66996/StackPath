import React from 'react'

export default function RollerRail({ position, dim }) {
  const { railWidth, railHeight, setLength, basePlateThick, rollerPitch, rollerDia, rollerWidth } = dim
  
  // Base plate
  const baseWidth = 0.100 // 100mm
  
  // Calculate rollers
  const numRollers = Math.floor(setLength / rollerPitch)
  const rollers = []
  
  // Rollers should sit slightly above rail
  const rollerZ = railHeight + rollerDia / 2 + 0.005
  
  for (let i = 0; i < numRollers; i++) {
    const yPos = (i + 0.5) * rollerPitch
    rollers.push(
      <group key={`roller-${i}`} position={[0, yPos, rollerZ]}>
        {/* Black Rubber Roller */}
        {/* Rotate around Z-up Y-axis equivalent (which is Three.js Z axis since we rotated the main group) */}
        {/* Actually, inside this group, we are still in Z-up because parent is rotated -90 on X */}
        <mesh rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[rollerDia / 2, rollerDia / 2, rollerWidth, 16]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
        {/* Metal Axle Pin */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.004, 0.004, railWidth + 0.01, 8]} />
          <meshStandardMaterial color="#ccc" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
    )
  }

  // Anchor bolts every 304.8 mm
  const boltSpacing = 0.3048
  const numBolts = Math.floor(setLength / boltSpacing)
  const bolts = []
  for (let i = 0; i <= numBolts; i++) {
    const yPos = i * boltSpacing
    bolts.push(
      <mesh key={`bolt-l-${i}`} position={[-baseWidth/2 + 0.015, yPos, basePlateThick]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.015, 6]} />
        <meshStandardMaterial color="#888" metalness={0.8} />
      </mesh>,
      <mesh key={`bolt-r-${i}`} position={[baseWidth/2 - 0.015, yPos, basePlateThick]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.015, 6]} />
        <meshStandardMaterial color="#888" metalness={0.8} />
      </mesh>
    )
  }

  return (
    <group position={position}>
      {/* Base Plate */}
      <mesh position={[0, setLength / 2, basePlateThick / 2]} castShadow receiveShadow>
        <boxGeometry args={[baseWidth, setLength, basePlateThick]} />
        <meshStandardMaterial color="#333" roughness={0.7} />
      </mesh>
      
      {/* Rail Beam */}
      <mesh position={[0, setLength / 2, basePlateThick + railHeight / 2]} castShadow receiveShadow>
        <boxGeometry args={[railWidth, setLength, railHeight]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.6} roughness={0.4} /> {/* Galvanized steel look */}
      </mesh>

      {/* Bracket Plates Front/Rear */}
      <mesh position={[0, 0.02, basePlateThick + railHeight / 2]} castShadow>
        <boxGeometry args={[railWidth + 0.02, 0.04, railHeight - 0.02]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[0, setLength - 0.02, basePlateThick + railHeight / 2]} castShadow>
        <boxGeometry args={[railWidth + 0.02, 0.04, railHeight - 0.02]} />
        <meshStandardMaterial color="#333" />
      </mesh>

      {/* Rollers */}
      {rollers}

      {/* Bolts */}
      {bolts}
    </group>
  )
}
