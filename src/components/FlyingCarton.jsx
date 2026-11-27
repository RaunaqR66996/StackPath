import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { LANE_CONFIG } from '../simulation/palletPlan'
import { getCardboardTexture } from '../utils/textures'

export default function FlyingCarton({ flyingCarton }) {
  const meshRef = useRef()

  const kraftTex = useMemo(() => getCardboardTexture('kraft'), [])
  const darkKraftTex = useMemo(() => getCardboardTexture('darkKraft'), [])
  const whiteBoxTex = useMemo(() => getCardboardTexture('whiteBox'), [])

  useFrame(() => {
    if (!flyingCarton || !meshRef.current) return

    const { laneIndex, slot, startTime, duration } = flyingCarton
    const lane = LANE_CONFIG[laneIndex]
    const elapsed = performance.now() - startTime
    const rawT = Math.min(1, Math.max(0, elapsed / duration))
    // Smooth easeInOutCubic
    const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2

    const startX = lane.pickOriginLocal[0]
    const startY = lane.pickOriginLocal[1]
    const startZ = lane.pickOriginLocal[2]

    const endX = lane.palletCenterLocal[0] + slot.x
    const endY = lane.palletCenterLocal[1] + slot.y
    const endZ = slot.worldLocalZ

    // Parabolic lift arc
    const arcLift = Math.sin(t * Math.PI) * 0.55

    meshRef.current.position.set(
      startX + (endX - startX) * t,
      startY + (endY - startY) * t,
      startZ + (endZ - startZ) * t + arcLift
    )
    meshRef.current.rotation.z = (1 - t) * 0.35
  })

  if (!flyingCarton) return null

  const { slot } = flyingCarton
  const tex =
    slot.variant === 'darkKraft'
      ? darkKraftTex
      : slot.variant === 'whiteBox'
        ? whiteBoxTex
        : kraftTex

  return (
    <mesh ref={meshRef} castShadow>
      <boxGeometry args={[slot.w - 0.01, slot.d - 0.01, slot.h]} />
      <meshStandardMaterial map={tex} roughness={0.8} />
    </mesh>
  )
}
