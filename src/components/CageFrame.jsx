import React from 'react'

const SteelTube = ({ position, args, color = '#e5e7eb' }) => (
  <mesh position={position} castShadow receiveShadow>
    <boxGeometry args={args} />
    <meshStandardMaterial color={color} roughness={0.45} metalness={0.55} />
  </mesh>
)

const CornerGusset = ({ position, rotationZ = 0 }) => (
  <mesh position={position} rotation={[0, 0, rotationZ]} castShadow>
    <boxGeometry args={[0.18, 0.18, 0.016]} />
    <meshStandardMaterial color="#ea580c" roughness={0.45} metalness={0.5} />
  </mesh>
)

const BasePlate = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0, 0.006]} castShadow receiveShadow>
      <boxGeometry args={[0.25, 0.25, 0.012]} />
      <meshStandardMaterial color="#4b5563" roughness={0.65} metalness={0.6} />
    </mesh>
    {/* 4 Anchor Bolts */}
    {[
      [0.09, 0.09], [-0.09, 0.09], [0.09, -0.09], [-0.09, -0.09]
    ].map((bp, i) => (
      <mesh key={i} position={[bp[0], bp[1], 0.018]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 0.02, 6]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.35} metalness={0.85} />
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
      <SteelTube position={[-hw + hp, -hd + hp, height / 2]} args={[mainPost, mainPost, height]} />
      <SteelTube position={[hw - hp, -hd + hp, height / 2]} args={[mainPost, mainPost, height]} />
      <SteelTube position={[-hw + hp, hd - hp, height / 2]} args={[mainPost, mainPost, height]} />
      <SteelTube position={[hw - hp, hd - hp, height / 2]} args={[mainPost, mainPost, height]} />

      {/* Top Beams (Vibrant Safety Orange) */}
      <SteelTube position={[0, -hd + hp, height - hp]} args={[width - mainPost * 2, mainPost, mainPost]} color="#ea580c" />
      <SteelTube position={[0, hd - hp, height - hp]} args={[width - mainPost * 2, mainPost, mainPost]} color="#ea580c" />
      <SteelTube position={[-hw + hp, 0, height - hp]} args={[mainPost, depth, mainPost]} color="#ea580c" />
      <SteelTube position={[hw - hp, 0, height - hp]} args={[mainPost, depth, mainPost]} color="#ea580c" />

      {/* Top Corner Reinforcement Gussets */}
      <CornerGusset position={[-hw + 0.14, -hd + 0.14, height - hp]} />
      <CornerGusset position={[hw - 0.14, -hd + 0.14, height - hp]} />
      <CornerGusset position={[-hw + 0.14, hd - 0.14, height - hp]} />
      <CornerGusset position={[hw - 0.14, hd - 0.14, height - hp]} />

      {/* Lower Base Perimeter Members (Rear base open for AMR entry) */}
      <SteelTube position={[-hw + hp, 0, hp]} args={[mainPost, depth, mainPost]} color="#ea580c" />
      <SteelTube position={[hw - hp, 0, hp]} args={[mainPost, depth, mainPost]} color="#ea580c" />
      <SteelTube position={[-hw / 2 - frontOpenW / 4, -hd + hp, hp]} args={[width / 2 - frontOpenW / 2, mainPost, mainPost]} color="#ea580c" />
      <SteelTube position={[hw / 2 + frontOpenW / 4, -hd + hp, hp]} args={[width / 2 - frontOpenW / 2, mainPost, mainPost]} color="#ea580c" />

      {/* Intermediate Posts for Openings (Dark Powder-Coated Steel) */}
      <SteelTube position={[-frontOpenW / 2 - secFrame / 2, -hd + hp, height / 2]} args={[secFrame, secFrame, height]} color="#18181b" />
      <SteelTube position={[frontOpenW / 2 + secFrame / 2, -hd + hp, height / 2]} args={[secFrame, secFrame, height]} color="#18181b" />

      <SteelTube position={[-hw + hp, -sideOpenW / 2 - secFrame / 2, height / 2]} args={[secFrame, secFrame, height]} color="#18181b" />
      <SteelTube position={[-hw + hp, sideOpenW / 2 + secFrame / 2, height / 2]} args={[secFrame, secFrame, height]} color="#18181b" />

      <SteelTube position={[hw - hp, -sideOpenW / 2 - secFrame / 2, height / 2]} args={[secFrame, secFrame, height]} color="#18181b" />
      <SteelTube position={[hw - hp, sideOpenW / 2 + secFrame / 2, height / 2]} args={[secFrame, secFrame, height]} color="#18181b" />

      {/* Base Plates */}
      <BasePlate position={[-hw + hp, -hd + hp, 0]} />
      <BasePlate position={[hw - hp, -hd + hp, 0]} />
      <BasePlate position={[-hw + hp, hd - hp, 0]} />
      <BasePlate position={[hw - hp, hd - hp, 0]} />
      <BasePlate position={[-frontOpenW / 2 - secFrame / 2, -hd + hp, 0]} />
      <BasePlate position={[frontOpenW / 2 + secFrame / 2, -hd + hp, 0]} />
    </group>
  )
}
