import React from 'react'
import * as THREE from 'three'

const MeshPanel = ({ position, rotation = [0,0,0], args, transparent, color = '#111' }) => (
  <group position={position} rotation={rotation}>
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* Solid tinted panel */}
      <mesh castShadow receiveShadow>
        <planeGeometry args={args} />
        <meshStandardMaterial 
          color={color} 
          transparent={transparent} 
          opacity={transparent ? 0.6 : 1} 
          side={THREE.DoubleSide} 
          metalness={0.8}
          roughness={0.5}
        />
      </mesh>
      {/* Wireframe overlay to simulate mesh */}
      <mesh position={[0, 0, 0.001]}>
        <planeGeometry args={[args[0], args[1], Math.floor(args[0]*10), Math.floor(args[1]*10)]} />
        <meshBasicMaterial color="#111111" wireframe opacity={0.6} transparent />
      </mesh>
    </group>
  </group>
)

export default function MeshPanels({ dim, transparent }) {
  const { width, depth, height, mainPost, frontOpenW, sideOpenW } = dim
  
  const hw = width / 2
  const hd = depth / 2
  const hp = mainPost / 2
  const ph = height - mainPost // panel height (starts above base plate, up to top beam)

  return (
    <group position={[0, 0, mainPost + ph/2]}>
      {/* Rear Wall - Completely Open */}

      {/* Left Wall - Two panels around the opening */}
      <MeshPanel 
        position={[-hw + hp, -hd/2 - sideOpenW/4, 0]} 
        rotation={[0, 0, -Math.PI / 2]}
        args={[depth/2 - sideOpenW/2, ph]} 
        transparent={transparent} 
      />
      <MeshPanel 
        position={[-hw + hp, hd/2 + sideOpenW/4, 0]} 
        rotation={[0, 0, -Math.PI / 2]}
        args={[depth/2 - sideOpenW/2, ph]} 
        transparent={transparent} 
      />

      {/* Right Wall - Two panels around the opening */}
      <MeshPanel 
        position={[hw - hp, -hd/2 - sideOpenW/4, 0]} 
        rotation={[0, 0, Math.PI / 2]}
        args={[depth/2 - sideOpenW/2, ph]} 
        transparent={transparent} 
      />
      <MeshPanel 
        position={[hw - hp, hd/2 + sideOpenW/4, 0]} 
        rotation={[0, 0, Math.PI / 2]}
        args={[depth/2 - sideOpenW/2, ph]} 
        transparent={transparent} 
      />

      {/* Front Wall - Two panels around the door */}
      <MeshPanel 
        position={[-hw/2 - frontOpenW/4, -hd + hp, 0]} 
        args={[width/2 - frontOpenW/2, ph]} 
        transparent={transparent} 
      />
      <MeshPanel 
        position={[hw/2 + frontOpenW/4, -hd + hp, 0]} 
        args={[width/2 - frontOpenW/2, ph]} 
        transparent={transparent} 
      />
      
      {/* Orange Safety Edge Trim around side openings */}
      {/* Left Opening Trim */}
      <group position={[-hw + hp, 0, 0]}>
        <mesh position={[0.01, -sideOpenW/2, 0]}><boxGeometry args={[0.02, 0.05, ph]} /><meshStandardMaterial color="#ea580c" /></mesh>
        <mesh position={[0.01, sideOpenW/2, 0]}><boxGeometry args={[0.02, 0.05, ph]} /><meshStandardMaterial color="#ea580c" /></mesh>
      </group>
      {/* Right Opening Trim */}
      <group position={[hw - hp, 0, 0]}>
        <mesh position={[-0.01, -sideOpenW/2, 0]}><boxGeometry args={[0.02, 0.05, ph]} /><meshStandardMaterial color="#ea580c" /></mesh>
        <mesh position={[-0.01, sideOpenW/2, 0]}><boxGeometry args={[0.02, 0.05, ph]} /><meshStandardMaterial color="#ea580c" /></mesh>
      </group>
    </group>
  )
}
