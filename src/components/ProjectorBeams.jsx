import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const ProjectorBoom = ({ mountPoint, targetPoint, supportPoint, isWrongSku, eStop, isActive }) => {
  const beamMatRef = useRef()
  const scanRingRef = useRef()

  const start = new THREE.Vector3(...mountPoint)
  const target = new THREE.Vector3(targetPoint[0], targetPoint[1], mountPoint[2])
  const support = new THREE.Vector3(supportPoint[0], supportPoint[1], mountPoint[2])

  const distToTarget = start.distanceTo(target)
  const midPoint = start.clone().lerp(target, 0.5)
  const angle = Math.atan2(target.y - start.y, target.x - start.x)

  const crossDist = support.distanceTo(target)
  const crossMid = support.clone().lerp(target, 0.5)
  const crossAngle = Math.atan2(target.y - support.y, target.x - support.x)

  // Explicit Object3D target so SpotLight aims straight down at the pallet
  const lightTarget = useMemo(() => new THREE.Object3D(), [])

  const isFault = eStop || (isWrongSku && isActive)
  const lightColor = isFault ? '#ff1f1f' : '#39ff14'

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (beamMatRef.current) {
      if (isFault) {
        beamMatRef.current.opacity = 0.09 + 0.08 * Math.abs(Math.sin(t * 7))
      } else if (isActive) {
        beamMatRef.current.opacity = 0.1 + 0.04 * Math.sin(t * 3.5)
      } else {
        beamMatRef.current.opacity = 0.04
      }
    }
    if (scanRingRef.current) {
      if (isActive && !eStop) {
        const phase = (t * 0.85) % 1
        scanRingRef.current.position.z = -0.35 - phase * (mountPoint[2] - 0.75)
        const s = 0.25 + phase * 0.75
        scanRingRef.current.scale.set(s, s, 1)
        scanRingRef.current.visible = true
      } else {
        scanRingRef.current.visible = false
      }
    }
  })

  return (
    <group>
      {/* Target anchor on floor directly under projector */}
      <primitive object={lightTarget} position={[targetPoint[0], targetPoint[1], 0.25]} />

      {/* Main Horizontal Boom */}
      <mesh position={midPoint} rotation={[0, 0, angle]} castShadow>
        <boxGeometry args={[distToTarget, 0.055, 0.1]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.55} metalness={0.45} />
      </mesh>

      {/* Cross Support Beam */}
      <mesh position={crossMid} rotation={[0, 0, crossAngle]} castShadow>
        <boxGeometry args={[crossDist, 0.055, 0.1]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.55} metalness={0.45} />
      </mesh>

      {/* Vertical Support Pillar */}
      <mesh position={[support.x, support.y, mountPoint[2] / 2]} castShadow receiveShadow>
        <boxGeometry args={[0.08, 0.08, mountPoint[2]]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.55} metalness={0.45} />
      </mesh>

      {/* Pillar Base Plate */}
      <mesh position={[support.x, support.y, 0.01]} castShadow receiveShadow>
        <boxGeometry args={[0.22, 0.22, 0.02]} />
        <meshStandardMaterial color="#374151" metalness={0.5} roughness={0.6} />
      </mesh>

      {/* Cage Mount Plate */}
      <mesh position={start} castShadow>
        <boxGeometry args={[0.16, 0.16, 0.15]} />
        <meshStandardMaterial color="#374151" metalness={0.5} roughness={0.6} />
      </mesh>

      {/* Overhead AR Laser Projector Housing */}
      <group position={target}>
        <mesh position={[0, 0, -0.1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.125, 0.2, 16]} />
          <meshStandardMaterial color="#18181b" roughness={0.5} metalness={0.6} />
        </mesh>

        {/* Glowing Optical Lens */}
        <mesh position={[0, 0, -0.201]} rotation={[Math.PI, 0, 0]}>
          <circleGeometry args={[0.072, 16]} />
          <meshBasicMaterial color={lightColor} />
        </mesh>

        <spotLight
          position={[0, 0, -0.21]}
          target={lightTarget}
          angle={0.42}
          penumbra={0.5}
          intensity={isActive || isFault ? 48 : 16}
          distance={9}
          color={lightColor}
          castShadow={isActive}
        />

        {/* Volumetric Laser Pyramid */}
        <group
          position={[0, 0, -mountPoint[2] / 2]}
          scale={[1.0 / 1.1313, 1.2 / 1.1313, 1]}
        >
          <mesh rotation={[Math.PI / 2, Math.PI / 4, 0]}>
            <cylinderGeometry args={[0.025, 0.82, mountPoint[2], 4, 1, true]} />
            <meshBasicMaterial
              ref={beamMatRef}
              color={lightColor}
              transparent
              opacity={isActive ? 0.11 : 0.04}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Animated Scan Pulse Frame descending onto active pallet */}
        <mesh ref={scanRingRef} position={[0, 0, -1.0]}>
          <ringGeometry args={[0.58, 0.62, 4]} />
          <meshBasicMaterial
            color={lightColor}
            transparent
            opacity={0.45}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  )
}

export default function ProjectorBeams({ isWrongSku, eStop, activeLane = 1 }) {
  const zHeight = 2.7432 + 0.05

  const booms = [
    {
      mountPoint: [-1.5, -0.16, zHeight],
      targetPoint: [-3.919, -0.16, 0],
      supportPoint: [-3.919, 0.5]
    },
    {
      mountPoint: [-1.5, -1.1, zHeight],
      targetPoint: [-1.735, -3.69, 0],
      supportPoint: [-2.4, -3.69]
    },
    {
      mountPoint: [1.5, -1.1, zHeight],
      targetPoint: [1.735, -3.69, 0],
      supportPoint: [2.4, -3.69]
    },
    {
      mountPoint: [1.5, -0.16, zHeight],
      targetPoint: [3.919, -0.16, 0],
      supportPoint: [3.919, 0.5]
    }
  ]

  return (
    <group>
      {booms.map((b, idx) => (
        <ProjectorBoom
          key={`boom-${idx}`}
          mountPoint={b.mountPoint}
          targetPoint={b.targetPoint}
          supportPoint={b.supportPoint}
          isWrongSku={isWrongSku}
          eStop={eStop}
          isActive={idx === activeLane}
        />
      ))}
    </group>
  )
}
