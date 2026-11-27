import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LANE_CONFIG } from '../simulation/orderManifest'
import { getCardboardTexture } from '../utils/textures'

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

export default function StationCartonTransfer({
  pickPhase,
  currentTask,
  isWrongSku = false,
  showProjectors = true
}) {
  const groupRef = useRef()
  const scanLineRef = useRef()
  const topHighlightRef = useRef()
  const boxMatRef = useRef()

  const kraftTex = useMemo(() => getCardboardTexture('kraft'), [])
  const darkKraftTex = useMemo(() => getCardboardTexture('darkKraft'), [])
  const whiteBoxTex = useMemo(() => getCardboardTexture('whiteBox'), [])

  useFrame((state) => {
    if (!currentTask || !groupRef.current) return

    const { laneIndex, slot, stageStartedAt, placeDuration } = currentTask
    const lane = LANE_CONFIG[laneIndex]
    const bedSurfaceZ = 0.79 + slot.h / 2

    const originX = lane.stationOriginLocal[0]
    const originY = lane.stationOriginLocal[1]
    const handoffX = lane.handoffLocal[0]
    const handoffY = lane.handoffLocal[1]

    const endX = lane.palletCenterLocal[0] + slot.x
    const endY = lane.palletCenterLocal[1] + slot.y
    const endZ = slot.worldLocalZ

    if (pickPhase === 'PICKED_AT_STATION') {
      groupRef.current.position.set(originX, originY, bedSurfaceZ)
      groupRef.current.rotation.set(0, 0, 0)
      if (scanLineRef.current) {
        scanLineRef.current.visible = true
        scanLineRef.current.position.y = Math.sin(state.clock.elapsedTime * 20) * (slot.d * 0.4)
      }
      if (topHighlightRef.current) topHighlightRef.current.visible = false
      if (boxMatRef.current) boxMatRef.current.emissiveIntensity = 0
      return
    }

    if (scanLineRef.current) {
      scanLineRef.current.visible = false
    }

    if (pickPhase === 'PROJECTING_TARGET') {
      const elapsed = performance.now() - stageStartedAt
      const t = easeInOut(Math.min(1, Math.max(0, elapsed / 420)))
      groupRef.current.position.set(
        originX + (handoffX - originX) * t,
        originY + (handoffY - originY) * t,
        bedSurfaceZ
      )
      groupRef.current.rotation.set(0, 0, 0)
      if (topHighlightRef.current) topHighlightRef.current.visible = false
      if (boxMatRef.current) boxMatRef.current.emissiveIntensity = 0
      return
    }

    if (pickPhase === 'PLACING_ON_PALLET') {
      const elapsed = performance.now() - stageStartedAt
      const rawT = Math.min(1, Math.max(0, elapsed / (placeDuration || 950)))
      const safeZ = Math.max(bedSurfaceZ, endZ + 0.24)

      if (rawT <= 0.65) {
        const ht = easeInOut(rawT / 0.65)
        groupRef.current.position.set(
          handoffX + (endX - handoffX) * ht,
          handoffY + (endY - handoffY) * ht,
          bedSurfaceZ + (safeZ - bedSurfaceZ) * Math.min(1, ht * 1.4)
        )
        const startRot = slot.rotated ? -Math.PI / 2 : 0
        groupRef.current.rotation.set(0, 0, startRot * (1 - ht))
      } else {
        const vt = easeInOut((rawT - 0.65) / 0.35)
        groupRef.current.position.set(
          endX,
          endY,
          safeZ + (endZ - safeZ) * vt
        )
        groupRef.current.rotation.set(0, 0, 0)
      }

      // Highlight the TOP FACE of the product itself as it enters the overhead laser beam
      const inLaserBeam = showProjectors && rawT >= 0.35
      if (topHighlightRef.current) {
        topHighlightRef.current.visible = inLaserBeam
      }
      if (boxMatRef.current) {
        boxMatRef.current.emissiveIntensity = inLaserBeam ? 0.24 : 0
      }
    }
  })

  if (
    !currentTask ||
    (pickPhase !== 'PICKED_AT_STATION' &&
      pickPhase !== 'PROJECTING_TARGET' &&
      pickPhase !== 'PLACING_ON_PALLET')
  ) {
    return null
  }

  const { slot } = currentTask
  const tex =
    slot.variant === 'darkKraft'
      ? darkKraftTex
      : slot.variant === 'whiteBox'
        ? whiteBoxTex
        : kraftTex
  const laserColor = isWrongSku ? '#ff1f1f' : '#39ff14'
  const bw = slot.w - 0.01
  const bd = slot.d - 0.01

  return (
    <group ref={groupRef}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[bw, bd, slot.h]} />
        <meshStandardMaterial
          ref={boxMatRef}
          map={tex}
          roughness={0.8}
          emissive={laserColor}
          emissiveIntensity={0}
        />
      </mesh>

      {/* Active barcode laser scan line during station scan */}
      <mesh ref={scanLineRef} position={[0, 0, slot.h / 2 + 0.003]} visible={false}>
        <planeGeometry args={[slot.w * 0.9, 0.015]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={0.9} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Live Laser Highlight Projected Directly on the Product's Top Surface while Stacking */}
      <group ref={topHighlightRef} position={[0, 0, slot.h / 2 + 0.003]} visible={false}>
        <mesh>
          <planeGeometry args={[bw, bd]} />
          <meshBasicMaterial
            color={laserColor}
            transparent
            opacity={0.28}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[0, bd / 2 - 0.004, 0.001]}>
          <planeGeometry args={[bw, 0.008]} />
          <meshBasicMaterial color={laserColor} transparent opacity={0.95} depthWrite={false} />
        </mesh>
        <mesh position={[0, -bd / 2 + 0.004, 0.001]}>
          <planeGeometry args={[bw, 0.008]} />
          <meshBasicMaterial color={laserColor} transparent opacity={0.95} depthWrite={false} />
        </mesh>
        <mesh position={[-bw / 2 + 0.004, 0, 0.001]}>
          <planeGeometry args={[0.008, bd]} />
          <meshBasicMaterial color={laserColor} transparent opacity={0.95} depthWrite={false} />
        </mesh>
        <mesh position={[bw / 2 - 0.004, 0, 0.001]}>
          <planeGeometry args={[0.008, bd]} />
          <meshBasicMaterial color={laserColor} transparent opacity={0.95} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}
