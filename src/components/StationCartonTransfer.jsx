import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LANE_CONFIG } from '../simulation/orderManifest'
import { getCardboardTexture } from '../utils/textures'

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

export default function StationCartonTransfer({ pickPhase, currentTask }) {
  const groupRef = useRef()
  const scanLineRef = useRef()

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
      return
    }

    if (scanLineRef.current) {
      scanLineRef.current.visible = false
    }

    if (pickPhase === 'PROJECTING_TARGET') {
      // Glide cleanly along Carton Flow Bed / side pick ledge to handoff point and wait
      const elapsed = performance.now() - stageStartedAt
      const t = easeInOut(Math.min(1, Math.max(0, elapsed / 420)))
      groupRef.current.position.set(
        originX + (handoffX - originX) * t,
        originY + (handoffY - originY) * t,
        bedSurfaceZ
      )
      groupRef.current.rotation.set(0, 0, 0)
      return
    }

    if (pickPhase === 'PLACING_ON_PALLET') {
      // Controlled 2-phase industrial placement: horizontal transfer at clearance Z, then vertical lower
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
      } else {
        const vt = easeInOut((rawT - 0.65) / 0.35)
        groupRef.current.position.set(
          endX,
          endY,
          safeZ + (endZ - safeZ) * vt
        )
      }
      groupRef.current.rotation.set(0, 0, 0)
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

  return (
    <group ref={groupRef}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[slot.w - 0.01, slot.d - 0.01, slot.h]} />
        <meshStandardMaterial map={tex} roughness={0.8} />
      </mesh>
      {/* Active barcode laser scan line during station scan */}
      <mesh ref={scanLineRef} position={[0, 0, slot.h / 2 + 0.003]} visible={false}>
        <planeGeometry args={[slot.w * 0.9, 0.015]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={0.9} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  )
}
