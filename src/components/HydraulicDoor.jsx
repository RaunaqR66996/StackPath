import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

const HydraulicCylinder = ({ position, rotation, extension }) => (
  <group position={position} rotation={rotation}>
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* Cylinder Body */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.9, 16]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.6} />
      </mesh>
      {/* Rod */}
      <mesh position={[0, 0.45 + extension / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.0125, 0.0125, extension || 0.1, 16]} />
        <meshStandardMaterial color="#cccccc" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  </group>
)

export default function HydraulicDoor({ dim, isOpen }) {
  const { frontOpenW, frontOpenH, depth, mainPost, secFrame } = dim
  
  const doorGroup = useRef()
  const cylLeft = useRef()
  const cylRight = useRef()
  
  // Door target Z position (closed = 0, open = 2.0m up)
  const targetZ = isOpen ? 2.0 : 0
  
  useFrame((state, delta) => {
    if (doorGroup.current) {
      // Simple lerp for animation
      doorGroup.current.position.z += (targetZ - doorGroup.current.position.z) * 5 * delta
    }
  })

  // Door is on the front plane: Y = -depth/2 + mainPost/2
  const doorY = -depth / 2 + mainPost / 2

  return (
    <group>
      {/* Ghosted Open Door (always visible as transparent) */}
      <group position={[0, doorY, 2.0]}>
        <mesh position={[0, 0, frontOpenH / 2]}>
          <boxGeometry args={[frontOpenW, secFrame, frontOpenH]} />
          <meshStandardMaterial color="#fbbf24" transparent opacity={0.1} depthWrite={false} />
        </mesh>
      </group>

      {/* Moving Door */}
      <group ref={doorGroup} position={[0, doorY, 0]}>
        {/* Door Frame Left/Right */}
        <mesh position={[-frontOpenW/2 + secFrame/2, 0, frontOpenH/2]} castShadow>
          <boxGeometry args={[secFrame, secFrame, frontOpenH]} />
          <meshStandardMaterial color="#ea580c" />
        </mesh>
        <mesh position={[frontOpenW/2 - secFrame/2, 0, frontOpenH/2]} castShadow>
          <boxGeometry args={[secFrame, secFrame, frontOpenH]} />
          <meshStandardMaterial color="#ea580c" />
        </mesh>
        {/* Door Frame Top/Bottom */}
        <mesh position={[0, 0, frontOpenH - secFrame/2]} castShadow>
          <boxGeometry args={[frontOpenW - secFrame*2, secFrame, secFrame]} />
          <meshStandardMaterial color="#ea580c" />
        </mesh>
        <mesh position={[0, 0, secFrame/2]} castShadow>
          <boxGeometry args={[frontOpenW - secFrame*2, secFrame, secFrame]} />
          <meshStandardMaterial color="#ea580c" />
        </mesh>
        
        {/* Mesh Infill (Segmented to look like real mesh) */}
        <group position={[0, 0, frontOpenH/2]} rotation={[Math.PI/2, 0, 0]}>
          <mesh castShadow>
            <planeGeometry args={[
              frontOpenW - secFrame*2, 
              frontOpenH - secFrame*2, 
              Math.floor((frontOpenW - secFrame*2)*10), 
              Math.floor((frontOpenH - secFrame*2)*10)
            ]} />
            <meshBasicMaterial color="#111111" wireframe transparent opacity={0.6} />
          </mesh>
        </group>

        {/* Locking Latches */}
        <mesh position={[-frontOpenW/2 - 0.02, 0, 1.0]} castShadow>
          <boxGeometry args={[0.04, 0.1, 0.2]} />
          <meshStandardMaterial color="#cc0000" metalness={0.5} />
        </mesh>
        <mesh position={[frontOpenW/2 + 0.02, 0, 1.0]} castShadow>
          <boxGeometry args={[0.04, 0.1, 0.2]} />
          <meshStandardMaterial color="#cc0000" metalness={0.5} />
        </mesh>
      </group>

      {/* Static Hydraulic Cylinders on Frame */}
      {/* Positioned just outside the door frame */}
      <HydraulicCylinder 
        position={[-frontOpenW/2 - 0.1, doorY, 1.5]} 
        rotation={[0, 0, 0]} 
        extension={isOpen ? 2.0 : 0.1} 
      />
      <HydraulicCylinder 
        position={[frontOpenW/2 + 0.1, doorY, 1.5]} 
        rotation={[0, 0, 0]} 
        extension={isOpen ? 2.0 : 0.1} 
      />
    </group>
  )
}
