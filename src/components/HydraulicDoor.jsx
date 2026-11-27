import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { getHazardStripeTexture } from '../utils/textures'

const HydraulicCylinder = ({ position, rodRef }) => (
  <group position={position}>
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* Cylinder Barrel */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.026, 0.026, 0.9, 16]} />
        <meshStandardMaterial color="#18181b" roughness={0.5} metalness={0.5} />
      </mesh>
      {/* Top Gland Cap */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.032, 0.032, 0.04, 16]} />
        <meshStandardMaterial color="#4b5563" roughness={0.4} metalness={0.7} />
      </mesh>
      {/* Animated Chrome Piston Rod (unit height 1 scaled by extension) */}
      <mesh ref={rodRef} position={[0, 0.5, 0]} scale={[1, 0.1, 1]} castShadow receiveShadow>
        <cylinderGeometry args={[0.013, 0.013, 1, 16]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.92} roughness={0.12} />
      </mesh>
    </group>
  </group>
)

export default function HydraulicDoor({ dim, isOpen, eStop, showLabels }) {
  const { frontOpenW, frontOpenH, depth, mainPost, secFrame } = dim

  const doorGroup = useRef()
  const rodLeftRef = useRef()
  const rodRightRef = useRef()
  const statusLedRef = useRef()

  const hazardTexture = useMemo(() => getHazardStripeTexture(6), [])

  const targetZ = isOpen ? 2.0 : 0

  useFrame((state, delta) => {
    if (!doorGroup.current) return

    if (!eStop) {
      doorGroup.current.position.z += (targetZ - doorGroup.current.position.z) * Math.min(1, 5 * delta)
    }

    const currentZ = doorGroup.current.position.z
    const ext = Math.max(0.08, currentZ + 0.08)

    if (rodLeftRef.current) {
      rodLeftRef.current.scale.y = ext
      rodLeftRef.current.position.y = 0.45 + ext / 2
    }
    if (rodRightRef.current) {
      rodRightRef.current.scale.y = ext
      rodRightRef.current.position.y = 0.45 + ext / 2
    }

    if (statusLedRef.current) {
      const moving = Math.abs(targetZ - currentZ) > 0.03
      if (eStop) {
        statusLedRef.current.emissiveIntensity = 1.6
      } else if (moving || isOpen) {
        statusLedRef.current.emissiveIntensity = 0.7 + 0.6 * Math.sin(state.clock.elapsedTime * 6)
      } else {
        statusLedRef.current.emissiveIntensity = 0.15
      }
    }
  })

  const doorY = -depth / 2 + mainPost / 2

  return (
    <group>
      {/* Ghosted Open Door Envelope (visible when open or inspecting labels) */}
      {(isOpen || showLabels) && (
        <group position={[0, doorY, 2.0]}>
          <mesh position={[0, 0, frontOpenH / 2]}>
            <boxGeometry args={[frontOpenW, secFrame, frontOpenH]} />
            <meshStandardMaterial color="#fbbf24" transparent opacity={0.09} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Moving Hydraulic Door */}
      <group ref={doorGroup} position={[0, doorY, 0]}>
        {/* Vertical Stiles */}
        <mesh position={[-frontOpenW / 2 + secFrame / 2, 0, frontOpenH / 2]} castShadow>
          <boxGeometry args={[secFrame, secFrame, frontOpenH]} />
          <meshStandardMaterial color="#ea580c" roughness={0.45} metalness={0.4} />
        </mesh>
        <mesh position={[frontOpenW / 2 - secFrame / 2, 0, frontOpenH / 2]} castShadow>
          <boxGeometry args={[secFrame, secFrame, frontOpenH]} />
          <meshStandardMaterial color="#ea580c" roughness={0.45} metalness={0.4} />
        </mesh>
        {/* Top & Bottom Rails */}
        <mesh position={[0, 0, frontOpenH - secFrame / 2]} castShadow>
          <boxGeometry args={[frontOpenW - secFrame * 2, secFrame, secFrame]} />
          <meshStandardMaterial color="#ea580c" roughness={0.45} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0, secFrame / 2]} castShadow>
          <boxGeometry args={[frontOpenW - secFrame * 2, secFrame, secFrame]} />
          <meshStandardMaterial color="#ea580c" roughness={0.45} metalness={0.4} />
        </mesh>

        {/* Bottom Safety Hazard Bumper Strip */}
        <mesh position={[0, -secFrame / 2 - 0.002, secFrame / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[frontOpenW - secFrame * 2, secFrame]} />
          <meshStandardMaterial map={hazardTexture} roughness={0.6} />
        </mesh>

        {/* Header Status LED Strip */}
        <mesh position={[0, -secFrame / 2 - 0.002, frontOpenH - secFrame / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[frontOpenW * 0.6, 0.018]} />
          <meshStandardMaterial
            ref={statusLedRef}
            color={eStop ? '#ef4444' : isOpen ? '#f59e0b' : '#22c55e'}
            emissive={eStop ? '#ef4444' : isOpen ? '#f59e0b' : '#22c55e'}
            emissiveIntensity={0.2}
          />
        </mesh>

        {/* Mesh Infill */}
        <group position={[0, 0, frontOpenH / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <planeGeometry
              args={[
                frontOpenW - secFrame * 2,
                frontOpenH - secFrame * 2,
                Math.floor((frontOpenW - secFrame * 2) * 10),
                Math.floor((frontOpenH - secFrame * 2) * 10)
              ]}
            />
            <meshBasicMaterial color="#18181b" wireframe transparent opacity={0.65} />
          </mesh>
        </group>

        {/* Interlock Locking Latches */}
        <mesh position={[-frontOpenW / 2 - 0.02, 0, 1.0]} castShadow>
          <boxGeometry args={[0.04, 0.1, 0.2]} />
          <meshStandardMaterial color={isOpen ? '#f59e0b' : '#dc2626'} metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[frontOpenW / 2 + 0.02, 0, 1.0]} castShadow>
          <boxGeometry args={[0.04, 0.1, 0.2]} />
          <meshStandardMaterial color={isOpen ? '#f59e0b' : '#dc2626'} metalness={0.5} roughness={0.4} />
        </mesh>
      </group>

      {/* Dual Synchronized Hydraulic Cylinders */}
      <HydraulicCylinder position={[-frontOpenW / 2 - 0.1, doorY, 1.5]} rodRef={rodLeftRef} />
      <HydraulicCylinder position={[frontOpenW / 2 + 0.1, doorY, 1.5]} rodRef={rodRightRef} />
    </group>
  )
}
