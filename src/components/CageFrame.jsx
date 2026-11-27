import React from 'react'

const SteelTube = ({ position, args, color = '#e5e7eb' }) => (
  <mesh position={position} castShadow receiveShadow>
    <boxGeometry args={args} />
    <meshStandardMaterial color={color} roughness={0.7} metalness={0.4} />
  </mesh>
)

const BasePlate = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.25, 0.25, 0.012]} />
      <meshStandardMaterial color="#666" roughness={0.8} metalness={0.5} />
    </mesh>
    {/* 4 Bolts */}
    {[
      [0.09, 0.09], [-0.09, 0.09], [0.09, -0.09], [-0.09, -0.09]
    ].map((bp, i) => (
      <mesh key={i} position={[bp[0], bp[1], 0.015]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.02, 6]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#888" roughness={0.4} metalness={0.8} />
      </mesh>
    ))}
  </group>
)

export default function CageFrame({ dim }) {
  const { width, depth, height, mainPost, secFrame, frontOpenW, sideOpenW } = dim
  
  const hw = width / 2
  const hd = depth / 2
  const hp = mainPost / 2

  return (
    <group>
      {/* 4 Main Corner Posts (Light Grey) */}
      <SteelTube position={[-hw + hp, -hd + hp, height/2]} args={[mainPost, mainPost, height]} />
      <SteelTube position={[hw - hp, -hd + hp, height/2]} args={[mainPost, mainPost, height]} />
      <SteelTube position={[-hw + hp, hd - hp, height/2]} args={[mainPost, mainPost, height]} />
      <SteelTube position={[hw - hp, hd - hp, height/2]} args={[mainPost, mainPost, height]} />

      {/* Top Beams (Vibrant Orange) */}
      {/* Front/Rear Top Beams */}
      <SteelTube position={[0, -hd + hp, height - hp]} args={[width - mainPost*2, mainPost, mainPost]} color="#ea580c" />
      <SteelTube position={[0, hd - hp, height - hp]} args={[width - mainPost*2, mainPost, mainPost]} color="#ea580c" />
      {/* Left/Right Top Beams */}
      <SteelTube position={[-hw + hp, 0, height - hp]} args={[mainPost, depth, mainPost]} color="#ea580c" />
      <SteelTube position={[hw - hp, 0, height - hp]} args={[mainPost, depth, mainPost]} color="#ea580c" />
      
      {/* Lower Base Perimeter Members (exclude openings) (Vibrant Orange) */}
      {/* Rear base (REMOVED: to allow robots to enter the cage from the automation field) */}
      {/* Left Base - Continuous (forms a step across the side opening) */}
      <SteelTube position={[-hw + hp, 0, hp]} args={[mainPost, depth, mainPost]} color="#ea580c" />
      {/* Right Base - Continuous (forms a step across the side opening) */}
      <SteelTube position={[hw - hp, 0, hp]} args={[mainPost, depth, mainPost]} color="#ea580c" />
      {/* Front Base - split by front opening */}
      <SteelTube position={[-hw/2 - frontOpenW/4, -hd + hp, hp]} args={[width/2 - frontOpenW/2, mainPost, mainPost]} color="#ea580c" />
      <SteelTube position={[hw/2 + frontOpenW/4, -hd + hp, hp]} args={[width/2 - frontOpenW/2, mainPost, mainPost]} color="#ea580c" />

      {/* Intermediate Posts for Openings (Black/Dark Grey) */}
      {/* Front Opening Posts */}
      <SteelTube position={[-frontOpenW/2 - secFrame/2, -hd + hp, height/2]} args={[secFrame, secFrame, height]} color="#111111" />
      <SteelTube position={[frontOpenW/2 + secFrame/2, -hd + hp, height/2]} args={[secFrame, secFrame, height]} color="#111111" />
      
      {/* Left Opening Posts */}
      <SteelTube position={[-hw + hp, -sideOpenW/2 - secFrame/2, height/2]} args={[secFrame, secFrame, height]} color="#111111" />
      <SteelTube position={[-hw + hp, sideOpenW/2 + secFrame/2, height/2]} args={[secFrame, secFrame, height]} color="#111111" />

      {/* Right Opening Posts */}
      <SteelTube position={[hw - hp, -sideOpenW/2 - secFrame/2, height/2]} args={[secFrame, secFrame, height]} color="#111111" />
      <SteelTube position={[hw - hp, sideOpenW/2 + secFrame/2, height/2]} args={[secFrame, secFrame, height]} color="#111111" />

      {/* Base Plates */}
      <BasePlate position={[-hw + hp, -hd + hp, 0]} />
      <BasePlate position={[hw - hp, -hd + hp, 0]} />
      <BasePlate position={[-hw + hp, hd - hp, 0]} />
      <BasePlate position={[hw - hp, hd - hp, 0]} />
      
      {/* Additional base plates for intermediate posts */}
      {/* Front opening base plates */}
      <BasePlate position={[-frontOpenW/2 - secFrame/2, -hd + hp, 0]} />
      <BasePlate position={[frontOpenW/2 + secFrame/2, -hd + hp, 0]} />
    </group>
  )
}
