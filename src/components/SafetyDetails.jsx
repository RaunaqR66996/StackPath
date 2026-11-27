import React from 'react'

const Estop = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    {/* Yellow Backing Plate */}
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[0.08, 0.1, 0.01]} />
      <meshStandardMaterial color="#fbbf24" />
    </mesh>
    {/* Red Button */}
    <mesh position={[0, 0, 0.015]} rotation={[Math.PI/2, 0, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.02, 16]} />
      <meshStandardMaterial color="#ef4444" roughness={0.4} />
    </mesh>
  </group>
)

const StackLight = ({ position }) => (
  <group position={position}>
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* Base pole */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.2, 16]} />
        <meshStandardMaterial color="#888" />
      </mesh>
      {/* Green */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.08, 16]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.5} transparent opacity={0.9} />
      </mesh>
      {/* Amber */}
      <mesh position={[0, 0.33, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.08, 16]} />
        <meshStandardMaterial color="#f59e0b" transparent opacity={0.9} />
      </mesh>
      {/* Red */}
      <mesh position={[0, 0.41, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.08, 16]} />
        <meshStandardMaterial color="#ef4444" transparent opacity={0.9} />
      </mesh>
      {/* Top Cap */}
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.02, 16]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
  </group>
)

const LightCurtain = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0, 1.0]} castShadow>
      <boxGeometry args={[0.04, 0.04, 2.0]} />
      <meshStandardMaterial color="#fbbf24" />
    </mesh>
    {/* Black lens area */}
    <mesh position={[0, 0.021, 1.0]}>
      <boxGeometry args={[0.02, 0.001, 1.9]} />
      <meshStandardMaterial color="#111" roughness={0.1} />
    </mesh>
  </group>
)

const Bollard = ({ position }) => (
  <group position={position}>
    {/* Base plate */}
    <mesh position={[0, 0, 0.01]} castShadow>
      <boxGeometry args={[0.3, 0.3, 0.02]} />
      <meshStandardMaterial color="#333" />
    </mesh>
    {/* Yellow Steel Pipe */}
    <mesh position={[0, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.08, 0.08, 1.0, 16]} />
      <meshStandardMaterial color="#fbbf24" roughness={0.6} metalness={0.5} />
    </mesh>
    {/* Black Stripes (Painted) */}
    {[0.7, 0.9].map((z, i) => (
      <mesh key={`stripe-${i}`} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.081, 0.081, 0.1, 16]} />
        <meshStandardMaterial color="#111" roughness={0.9} />
      </mesh>
    ))}
  </group>
)

export default function SafetyDetails({ dim }) {
  const { width, depth, height, mainPost, frontOpenW } = dim
  
  const hw = width / 2
  const hd = depth / 2
  const hp = mainPost / 2

  return (
    <group>
      {/* E-Stops on front posts */}
      <Estop position={[-hw + hp, -hd - 0.005, 1.2]} rotation={[0, 0, 0]} />
      <Estop position={[hw - hp, -hd - 0.005, 1.2]} rotation={[0, 0, 0]} />

      {/* Stack lights on top front corners */}
      <StackLight position={[-hw + hp, -hd + hp, height]} />
      <StackLight position={[hw - hp, -hd + hp, height]} />

      {/* Light curtains near front door */}
      <LightCurtain position={[-frontOpenW/2 + 0.05, -hd - 0.05, 0]} />
      <LightCurtain position={[frontOpenW/2 - 0.05, -hd - 0.05, 0]} />

      {/* Hazard Striping at Front Threshold */}
      <group position={[0, -hd + hp, 0.005]}>
        <mesh>
          <planeGeometry args={[frontOpenW, 0.2]} />
          {/* A simple material since we don't have a texture loaded */}
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
        {/* Simulate stripes with multiple thin black planes */}
        {Array.from({ length: 20 }).map((_, i) => (
          <mesh key={i} position={[-frontOpenW/2 + 0.05 + i * 0.08, 0, 0.001]} rotation={[0, 0, Math.PI / 4]}>
            <planeGeometry args={[0.04, 0.3]} />
            <meshBasicMaterial color="#111" />
          </mesh>
        ))}
      </group>
    </group>
  )
}
