import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Text } from '@react-three/drei'
import { CARTONS_PER_PALLET, LANE_PLANS, getLayerBaseOffset } from '../../simulation/palletPlan'
import { getCardboardTexture, getWoodPalletTexture } from '../../utils/textures'

const ProjectedSlot = ({ slot, baseZ, lightColor, isNext }) => {
  const fillRef = useRef()

  useFrame((state) => {
    if (fillRef.current && isNext) {
      fillRef.current.opacity = 0.3 + 0.22 * Math.sin(state.clock.elapsedTime * 5)
    }
  })

  return (
    <group position={[slot.x, slot.y, baseZ + 0.003]}>
      {/* Additive AR Projection Fill */}
      <mesh>
        <planeGeometry args={[slot.w, slot.d]} />
        <meshBasicMaterial
          ref={fillRef}
          color={lightColor}
          transparent
          opacity={isNext ? 0.38 : 0.1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Crisp Laser Outline */}
      <mesh>
        <planeGeometry args={[slot.w, slot.d]} />
        <meshBasicMaterial
          color={lightColor}
          wireframe
          transparent
          opacity={isNext ? 1.0 : 0.35}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Dimension & SKU Laser Text */}
      <React.Suspense fallback={null}>
        <Text
          position={[0, 0, 0.004]}
          color="#ffffff"
          outlineColor={lightColor}
          outlineWidth={isNext ? 0.006 : 0.003}
          fontSize={isNext ? 0.072 : 0.055}
          anchorX="center"
          anchorY="middle"
          depthWrite={false}
        >
          {isNext ? `${slot.label}\n${slot.sku}` : slot.label}
        </Text>
      </React.Suspense>
    </group>
  )
}

export default function WoodenPallet({
  position,
  dim,
  transparent,
  isWrongSku,
  eStop,
  showProjectors = true,
  isActiveLane = false,
  laneIndex = 0,
  placedCount = 0,
  isDispatching = false
}) {
  const { palletWidth, palletDepth, palletHeight } = dim
  const rootRef = useRef()

  const woodTex = useMemo(() => getWoodPalletTexture(), [])
  const kraftTex = useMemo(() => getCardboardTexture('kraft'), [])
  const darkKraftTex = useMemo(() => getCardboardTexture('darkKraft'), [])
  const whiteBoxTex = useMemo(() => getCardboardTexture('whiteBox'), [])

  const getBoxTex = (variant) => {
    if (variant === 'darkKraft') return darkKraftTex
    if (variant === 'whiteBox') return whiteBoxTex
    return kraftTex
  }

  // Animate smooth pallet roll-out on dispatch
  useFrame((state, delta) => {
    if (!rootRef.current) return
    const targetY = isDispatching ? position[1] - 0.95 : position[1]
    rootRef.current.position.y += (targetY - rootRef.current.position.y) * Math.min(1, 4.5 * delta)
  })

  const boardThickness = 0.02
  const topBoardWidth = 0.095
  const stringerWidth = 0.045
  const numTopBoards = 7
  const boardSpacing = (palletDepth - numTopBoards * topBoardWidth) / (numTopBoards - 1)

  const opacity = transparent ? 0.3 : 1
  const slipSheetThickness = 0.004
  const slipTopZ = palletHeight / 2 + slipSheetThickness

  const plan = LANE_PLANS[laneIndex] || LANE_PLANS[0]
  const placedSlots = plan.slice(0, placedCount)

  // Active layer slots for AR projection
  const nextSlot = plan[placedCount]
  const activeLayer = nextSlot ? nextSlot.layer : 2
  const layerBaseZ = slipTopZ + getLayerBaseOffset(activeLayer)
  const layerPendingSlots =
    placedCount < CARTONS_PER_PALLET
      ? plan.filter((s) => s.layer === activeLayer && s.slotIndex >= placedCount)
      : []

  const isFault = eStop || (isWrongSku && isActiveLane)
  const lightColor = isFault ? '#ff1f1f' : '#39ff14'
  const showWrap = placedCount >= CARTONS_PER_PALLET || isDispatching

  return (
    <group ref={rootRef} position={position}>
      {/* Top Deck Boards */}
      {Array.from({ length: numTopBoards }).map((_, i) => {
        const yPos = -palletDepth / 2 + topBoardWidth / 2 + i * (topBoardWidth + boardSpacing)
        return (
          <mesh key={`top-${i}`} position={[0, yPos, palletHeight / 2 - boardThickness / 2]} castShadow={!transparent} receiveShadow>
            <boxGeometry args={[palletWidth, topBoardWidth, boardThickness]} />
            <meshStandardMaterial map={woodTex} transparent={transparent} opacity={opacity} roughness={0.85} />
          </mesh>
        )
      })}

      {/* 3 Stringers */}
      {[-palletWidth / 2 + stringerWidth / 2, 0, palletWidth / 2 - stringerWidth / 2].map((x, i) => (
        <mesh key={`stringer-${i}`} position={[x, 0, 0]} castShadow={!transparent} receiveShadow>
          <boxGeometry args={[stringerWidth, palletDepth, palletHeight - boardThickness * 2]} />
          <meshStandardMaterial map={woodTex} color="#b98a58" transparent={transparent} opacity={opacity} roughness={0.9} />
        </mesh>
      ))}

      {/* 3 Bottom Deck Boards */}
      {[-palletDepth / 2 + topBoardWidth / 2, 0, palletDepth / 2 - topBoardWidth / 2].map((y, i) => (
        <mesh key={`bottom-${i}`} position={[0, y, -palletHeight / 2 + boardThickness / 2]} castShadow={!transparent} receiveShadow>
          <boxGeometry args={[palletWidth, topBoardWidth, boardThickness]} />
          <meshStandardMaterial map={woodTex} transparent={transparent} opacity={opacity} roughness={0.85} />
        </mesh>
      ))}

      {/* Corrugated Slip Sheet */}
      <mesh position={[0, 0, palletHeight / 2 + slipSheetThickness / 2]} receiveShadow>
        <boxGeometry args={[palletWidth - 0.04, palletDepth - 0.04, slipSheetThickness]} />
        <meshStandardMaterial color="#b9966b" roughness={0.95} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Stacked 3D Cartons */}
      {placedSlots.map((slot) => (
        <mesh
          key={`carton-${laneIndex}-${slot.slotIndex}`}
          position={[slot.x, slot.y, slipTopZ + slot.relZ]}
          castShadow={!transparent}
          receiveShadow
        >
          <boxGeometry args={[slot.w - 0.01, slot.d - 0.01, slot.h]} />
          <meshStandardMaterial
            map={getBoxTex(slot.variant)}
            roughness={0.82}
            transparent={transparent}
            opacity={transparent ? 0.35 : 1}
          />
        </mesh>
      ))}

      {/* Translucent Stretch-Wrap Film when Pallet is Full / Dispatching */}
      {showWrap && !transparent && (
        <mesh position={[0, 0, slipTopZ + 0.39]}>
          <boxGeometry args={[palletWidth - 0.03, palletDepth - 0.03, 0.78]} />
          <meshStandardMaterial
            color="#bae6fd"
            transparent
            opacity={0.18}
            roughness={0.12}
            metalness={0.1}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Augmented Reality Laser Projections for Current Layer */}
      {showProjectors &&
        !transparent &&
        layerPendingSlots.map((slot) => (
          <ProjectedSlot
            key={`ar-${laneIndex}-${slot.slotIndex}`}
            slot={slot}
            baseZ={layerBaseZ}
            lightColor={lightColor}
            isNext={slot.slotIndex === placedCount}
          />
        ))}
    </group>
  )
}
