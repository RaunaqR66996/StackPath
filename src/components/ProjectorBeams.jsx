import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const ProjectorBoom = ({
  mountPoint,
  targetPoint,
  supportPoint,
  isLit,
  isFault
}) => {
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

  const lightTarget = useMemo(() => new THREE.Object3D(), [])

  const lightColor = isFault ? '#ff1f1f' : isLit ? '#39ff14' : '#14532d'

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (beamMatRef.current) {
      if (isFault) {
        beamMatRef.current.opacity = 0.1 + 0.09 * Math.abs(Math.sin(t * 8))
      } else if (isLit) {
        beamMatRef.current.opacity = 0.13 + 0.03 * Math.sin(t * 4)
      } else {
        beamMatRef.current.opacity = 0
      }
    }
    if (scanRingRef.current) {
      if (isLit && !isFault) {
        const phase = (t * 0.95) % 1
        scanRingRef.current.position.z = -0.32 - phase * (mountPoint[2] - 0.72)
        const s = 0.22 + phase * 0.78
        scanRingRef.current.scale.set(s, s, 1)
        scanRingRef.current.visible = true
      } else {
        scanRingRef.current.visible = false
      }
    }
  })

  return (
    <group>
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

        {/* Optical Lens (dim standby dot when OFF, bright laser green/red when ON) */}
        <mesh position={[0, 0, -0.201]} rotation={[Math.PI, 0, 0]}>
          <circleGeometry args={[isLit || isFault ? 0.072 : 0.025, 16]} />
          <meshBasicMaterial color={lightColor} />
        </mesh>

        {(isLit || isFault) && (
          <spotLight
            position={[0, 0, -0.21]}
            target={lightTarget}
            angle={0.42}
            penumbra={0.45}
            intensity={55}
            distance={9}
            color={lightColor}
            castShadow
          />
        )}

        {/* Volumetric Laser Pyramid — ONLY visible when this lane is actively projecting! */}
        <group
          position={[0, 0, -mountPoint[2] / 2]}
          scale={[1.0 / 1.1313, 1.2 / 1.1313, 1]}
          visible={isLit || isFault}
        >
          <mesh rotation={[Math.PI / 2, Math.PI / 4, 0]}>
            <cylinderGeometry args={[0.025, 0.82, mountPoint[2], 4, 1, true]} />
            <meshBasicMaterial
              ref={beamMatRef}
              color={lightColor}
              transparent
              opacity={0.13}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Animated Alignment Scan Frame */}
        <mesh ref={scanRingRef} position={[0, 0, -1.0]} visible={false}>
          <ringGeometry args={[0.58, 0.62, 4]} />
          <meshBasicMaterial
            color={lightColor}
            transparent
            opacity={0.5}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  )
}

export default function ProjectorBeams({ projectedLane = null, isWrongSku = false, eStop = false }) {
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
      {booms.map((b, idx) => {
        const isLit = projectedLane === idx
        const isFault = eStop || (isWrongSku && isLit)
        return (
          <ProjectorBoom
            key={`boom-${idx}`}
            mountPoint={b.mountPoint}
            targetPoint={b.targetPoint}
            supportPoint={b.supportPoint}
            isLit={isLit}
            isFault={isFault}
          />
        )
      })}
    </group>
  )
}
