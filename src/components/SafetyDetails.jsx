import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getHazardStripeTexture } from '../utils/textures'

const Estop = ({ position, rotation, eStop, onToggleEStop }) => (
  <group
    position={position}
    rotation={rotation}
    onClick={(e) => {
      e.stopPropagation()
      onToggleEStop?.()
    }}
    onPointerOver={(e) => {
      e.stopPropagation()
      document.body.style.cursor = 'pointer'
    }}
    onPointerOut={() => {
      document.body.style.cursor = 'auto'
    }}
  >
    {/* Yellow Safety Backing Box */}
    <mesh position={[0, -0.02, 0]} castShadow>
      <boxGeometry args={[0.1, 0.05, 0.11]} />
      <meshStandardMaterial color="#fbbf24" roughness={0.5} />
    </mesh>
    {/* Status Ring */}
    <mesh position={[0, -0.046, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.028, 0.004, 8, 20]} />
      <meshStandardMaterial
        color={eStop ? '#ef4444' : '#334155'}
        emissive={eStop ? '#ef4444' : '#000000'}
        emissiveIntensity={eStop ? 1.8 : 0}
      />
    </mesh>
    {/* Mushroom Red Button (depressed when active) */}
    <mesh position={[0, eStop ? -0.048 : -0.058, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.023, 0.021, 0.025, 16]} />
      <meshStandardMaterial
        color="#ef4444"
        emissive={eStop ? '#dc2626' : '#000000'}
        emissiveIntensity={eStop ? 0.8 : 0}
        roughness={0.35}
      />
    </mesh>
  </group>
)

const StackLight = ({ position, doorOpen, isWrongSku, eStop }) => {
  const greenRef = useRef()
  const amberRef = useRef()
  const redRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const fastPulse = Math.sin(t * 14) > 0 ? 2.4 : 0.2
    const slowPulse = 0.7 + 0.7 * Math.sin(t * 4)

    if (greenRef.current) {
      greenRef.current.emissiveIntensity = !eStop && !isWrongSku && !doorOpen ? 1.5 : 0.05
    }
    if (amberRef.current) {
      amberRef.current.emissiveIntensity = eStop
        ? 0.05
        : isWrongSku
          ? (Math.sin(t * 10) < 0 ? 1.8 : 0.1)
          : doorOpen
            ? slowPulse
            : 0.05
    }
    if (redRef.current) {
      redRef.current.emissiveIntensity = eStop
        ? fastPulse
        : isWrongSku
          ? (Math.sin(t * 10) >= 0 ? 2.2 : 0.15)
          : 0.05
    }
  })

  return (
    <group position={position}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.2, 16]} />
          <meshStandardMaterial color="#71717a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.08, 16]} />
          <meshStandardMaterial
            ref={greenRef}
            color="#22c55e"
            emissive="#22c55e"
            emissiveIntensity={1.2}
            transparent
            opacity={0.92}
          />
        </mesh>
        <mesh position={[0, 0.33, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.08, 16]} />
          <meshStandardMaterial
            ref={amberRef}
            color="#f59e0b"
            emissive="#f59e0b"
            emissiveIntensity={0.05}
            transparent
            opacity={0.92}
          />
        </mesh>
        <mesh position={[0, 0.41, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.08, 16]} />
          <meshStandardMaterial
            ref={redRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={0.05}
            transparent
            opacity={0.92}
          />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.02, 16]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
      </group>
    </group>
  )
}

const LightCurtain = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0, 1.0]} castShadow>
      <boxGeometry args={[0.045, 0.045, 2.0]} />
      <meshStandardMaterial color="#fbbf24" roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.023, 1.0]}>
      <boxGeometry args={[0.022, 0.002, 1.9]} />
      <meshStandardMaterial color="#09090b" roughness={0.15} metalness={0.6} />
    </mesh>
  </group>
)

const Bollard = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0, 0.01]} castShadow receiveShadow>
      <boxGeometry args={[0.26, 0.26, 0.02]} />
      <meshStandardMaterial color="#374151" roughness={0.7} metalness={0.5} />
    </mesh>
    <mesh position={[0, 0, 0.48]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.075, 0.075, 0.94, 16]} />
      <meshStandardMaterial color="#fbbf24" roughness={0.5} metalness={0.45} />
    </mesh>
    {[0.65, 0.84].map((z, i) => (
      <mesh key={`stripe-${i}`} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.077, 0.077, 0.09, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.85} />
      </mesh>
    ))}
    {/* Dome Cap */}
    <mesh position={[0, 0, 0.95]} castShadow>
      <sphereGeometry args={[0.075, 16, 8]} />
      <meshStandardMaterial color="#111827" roughness={0.6} />
    </mesh>
  </group>
)

export default function SafetyDetails({ dim, doorOpen, isWrongSku, eStop, onToggleEStop }) {
  const { width, depth, height, mainPost, frontOpenW } = dim

  const hw = width / 2
  const hd = depth / 2
  const hp = mainPost / 2

  const hazardTexture = useMemo(() => getHazardStripeTexture(8), [])
  const beamMatRef = useRef()

  const beamHeights = useMemo(() => Array.from({ length: 9 }, (_, i) => 0.25 + i * 0.21), [])

  useFrame((state) => {
    if (!beamMatRef.current) return
    if (eStop) {
      beamMatRef.current.opacity = 0.3 + 0.25 * Math.sin(state.clock.elapsedTime * 12)
    } else if (doorOpen) {
      beamMatRef.current.opacity = 0.09
    } else {
      beamMatRef.current.opacity = 0.22 + 0.06 * Math.sin(state.clock.elapsedTime * 3)
    }
  })

  const beamColor = eStop ? '#ef4444' : doorOpen ? '#f59e0b' : '#22d3ee'

  return (
    <group>
      {/* Interactive E-Stops on front posts */}
      <Estop
        position={[-hw + hp, -hd - 0.005, 1.2]}
        rotation={[0, 0, 0]}
        eStop={eStop}
        onToggleEStop={onToggleEStop}
      />
      <Estop
        position={[hw - hp, -hd - 0.005, 1.2]}
        rotation={[0, 0, 0]}
        eStop={eStop}
        onToggleEStop={onToggleEStop}
      />

      {/* Animated Stack Lights on top front corners */}
      <StackLight
        position={[-hw + hp, -hd + hp, height]}
        doorOpen={doorOpen}
        isWrongSku={isWrongSku}
        eStop={eStop}
      />
      <StackLight
        position={[hw - hp, -hd + hp, height]}
        doorOpen={doorOpen}
        isWrongSku={isWrongSku}
        eStop={eStop}
      />

      {/* Safety Light Curtains */}
      <LightCurtain position={[-frontOpenW / 2 + 0.05, -hd - 0.05, 0]} />
      <LightCurtain position={[frontOpenW / 2 - 0.05, -hd - 0.05, 0]} />

      {/* Optical Laser Curtain Beams */}
      <group position={[0, -hd - 0.05, 0]}>
        {beamHeights.map((z, idx) => (
          <mesh key={idx} position={[0, 0, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.003, 0.003, frontOpenW - 0.14, 6]} />
            <meshBasicMaterial
              ref={idx === 0 ? beamMatRef : undefined}
              color={beamColor}
              transparent
              opacity={eStop ? 0.45 : doorOpen ? 0.09 : 0.24}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* Protective Steel Safety Bollards */}
      <Bollard position={[-1.75, -1.35, 0]} />
      <Bollard position={[1.75, -1.35, 0]} />
      <Bollard position={[-4.85, -4.95, 0]} />
      <Bollard position={[4.85, -4.95, 0]} />

      {/* Clean Textured Hazard Striping at Front Threshold */}
      <mesh position={[0, -hd + hp, 0.006]} receiveShadow>
        <planeGeometry args={[frontOpenW, 0.22]} />
        <meshStandardMaterial map={hazardTexture} roughness={0.65} />
      </mesh>
    </group>
  )
}
