import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { PALLET_TOP_SURFACE_Z } from '../simulation/orderManifest'

const ProjectorBoom = ({
  mountPoint,
  targetPoint,
  supportPoint,
  isLit,
  isFault,
  projectedSlot,
  pickPhase
}) => {
  const beamMatRef = useRef()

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

  const slotDx = isLit && projectedSlot ? projectedSlot.x : 0
  const slotDy = isLit && projectedSlot ? projectedSlot.y : 0
  const slotHw = isLit && projectedSlot ? projectedSlot.w / 2 : 0.15
  const slotHd = isLit && projectedSlot ? projectedSlot.d / 2 : 0.15
  // During PLACING_ON_PALLET, terminate laser rays directly onto the top face of the stacking product itself!
  const placingExtraH =
    isLit && projectedSlot && pickPhase === 'PLACING_ON_PALLET' ? projectedSlot.h : 0
  const slotSurfaceZ =
    PALLET_TOP_SURFACE_Z + (isLit && projectedSlot ? projectedSlot.layerBaseRelZ : 0) + placingExtraH
  const dz = slotSurfaceZ - mountPoint[2]
  const lensZ = -0.09

  // Dynamic razor-tight spotlight cone matched strictly to the single target box footprint
  const boxRadius = Math.hypot(slotHw, slotHd)
  const tightAngle = Math.min(
    0.11,
    Math.max(0.035, Math.atan((boxRadius * 0.92) / Math.max(0.5, Math.abs(dz))))
  )

  const pyramidGeom = useMemo(() => {
    const geom = new THREE.BufferGeometry()
    const apex = [0, 0, lensZ]
    const c1 = [slotDx - slotHw, slotDy - slotHd, dz]
    const c2 = [slotDx + slotHw, slotDy - slotHd, dz]
    const c3 = [slotDx + slotHw, slotDy + slotHd, dz]
    const c4 = [slotDx - slotHw, slotDy + slotHd, dz]

    const vertices = new Float32Array([
      ...apex, ...c1, ...c2,
      ...apex, ...c2, ...c3,
      ...apex, ...c3, ...c4,
      ...apex, ...c4, ...c1
    ])
    geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
    geom.computeVertexNormals()
    return geom
  }, [slotDx, slotDy, slotHw, slotHd, dz])

  useEffect(() => {
    return () => {
      pyramidGeom.dispose()
    }
  }, [pyramidGeom])

  const cornerRays = useMemo(() => {
    const apex = [0, 0, lensZ]
    return [
      [apex, [slotDx - slotHw, slotDy - slotHd, dz]],
      [apex, [slotDx + slotHw, slotDy - slotHd, dz]],
      [apex, [slotDx + slotHw, slotDy + slotHd, dz]],
      [apex, [slotDx - slotHw, slotDy + slotHd, dz]]
    ]
  }, [slotDx, slotDy, slotHw, slotHd, dz])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (beamMatRef.current) {
      if (isFault) {
        beamMatRef.current.opacity = 0.09 + 0.08 * Math.abs(Math.sin(t * 8))
      } else if (isLit) {
        beamMatRef.current.opacity = 0.09 + 0.03 * Math.sin(t * 4)
      } else {
        beamMatRef.current.opacity = 0
      }
    }
  })

  return (
    <group>
      {/* Aim SpotLight strictly at the single target box footprint center */}
      <primitive
        object={lightTarget}
        position={[targetPoint[0] + slotDx, targetPoint[1] + slotDy, slotSurfaceZ]}
      />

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

      {/* Compact Galvo-Laser Projector Head */}
      <group position={target}>
        <mesh position={[0, 0, -0.04]} castShadow>
          <boxGeometry args={[0.14, 0.14, 0.09]} />
          <meshStandardMaterial color="#18181b" roughness={0.45} metalness={0.65} />
        </mesh>

        {/* Optical Laser Aperture */}
        <mesh position={[0, 0, -0.088]} rotation={[Math.PI, 0, 0]}>
          <circleGeometry args={[isLit || isFault ? 0.036 : 0.016, 16]} />
          <meshBasicMaterial color={lightColor} />
        </mesh>

        {/* Razor-Tight SpotLight Illuminating Strictly the Target Slot */}
        {(isLit || isFault) && (
          <spotLight
            position={[0, 0, -0.1]}
            target={lightTarget}
            angle={tightAngle}
            penumbra={0.18}
            intensity={6}
            distance={6.5}
            color={lightColor}
          />
        )}

        {/* Steered 4-Sided Volumetric Pyramid & 4 Corner Laser Rays */}
        {(isLit || isFault) && (
          <group>
            <mesh geometry={pyramidGeom}>
              <meshBasicMaterial
                ref={beamMatRef}
                color={lightColor}
                transparent
                opacity={0.09}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
            {cornerRays.map((pts, idx) => (
              <Line
                key={idx}
                points={pts}
                color={lightColor}
                lineWidth={1.3}
                transparent
                opacity={0.6}
              />
            ))}
          </group>
        )}
      </group>
    </group>
  )
}

export default function ProjectorBeams({
  projectedLane = null,
  projectedSlot = null,
  pickPhase = 'IDLE_AT_STATION',
  isWrongSku = false,
  eStop = false
}) {
  const zHeight = 2.90

  const booms = [
    {
      mountPoint: [-1.5, -0.16, zHeight],
      targetPoint: [-3.9194, -0.1596, 0],
      supportPoint: [-3.9194, 0.5]
    },
    {
      mountPoint: [-1.5, -1.1, zHeight],
      targetPoint: [-1.735, -3.6904, 0],
      supportPoint: [-2.4, -3.6904]
    },
    {
      mountPoint: [1.5, -1.1, zHeight],
      targetPoint: [1.735, -3.6904, 0],
      supportPoint: [2.4, -3.6904]
    },
    {
      mountPoint: [1.5, -0.16, zHeight],
      targetPoint: [3.9194, -0.1596, 0],
      supportPoint: [3.9194, 0.5]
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
            projectedSlot={isLit ? projectedSlot : null}
            pickPhase={pickPhase}
          />
        )
      })}
    </group>
  )
}
