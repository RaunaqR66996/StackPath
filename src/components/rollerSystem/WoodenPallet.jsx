import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Text } from '@react-three/drei'
import { getLayerBaseOffset } from '../../simulation/orderManifest'
import { getCardboardTexture, getWoodPalletTexture } from '../../utils/textures'

const CornerBracket = ({ x, y, sx, sy, color }) => (
  <group position={[x, y, 0.004]}>
    <mesh position={[sx * 0.03, 0, 0]}>
      <planeGeometry args={[0.06, 0.014]} />
      <meshBasicMaterial color={color} transparent opacity={0.95} depthWrite={false} />
    </mesh>
    <mesh position={[0, sy * 0.03, 0]}>
      <planeGeometry args={[0.014, 0.06]} />
      <meshBasicMaterial color={color} transparent opacity={0.95} depthWrite={false} />
    </mesh>
  </group>
)

const ProjectedSlot = ({ slot, baseZ, lightColor, isTarget, isWrongSku }) => {
  const fillRef = useRef()

  useFrame((state) => {
    if (fillRef.current && isTarget) {
      fillRef.current.opacity = 0.34 + 0.24 * Math.sin(state.clock.elapsedTime * 6)
    }
  })

  const hw = slot.w / 2
  const hd = slot.d / 2

  return (
    <group position={[slot.x, slot.y, baseZ + 0.003]}>
      {/* Additive AR Projection Fill */}
      <mesh>
        <planeGeometry args={[slot.w, slot.d]} />
        <meshBasicMaterial
          ref={fillRef}
          color={lightColor}
          transparent
          opacity={isTarget ? 0.44 : 0.08}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Crisp Wireframe Perimeter */}
      <mesh>
        <planeGeometry args={[slot.w, slot.d]} />
        <meshBasicMaterial
          color={lightColor}
          wireframe
          transparent
          opacity={isTarget ? 1.0 : 0.28}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Precision Corner Brackets on active target */}
      {isTarget && (
        <>
          <CornerBracket x={-hw} y={-hd} sx={1} sy={1} color={lightColor} />
          <CornerBracket x={hw} y={-hd} sx={-1} sy={1} color={lightColor} />
          <CornerBracket x={-hw} y={hd} sx={1} sy={-1} color={lightColor} />
          <CornerBracket x={hw} y={hd} sx={-1} sy={-1} color={lightColor} />
        </>
      )}

      {/* Slot Code, SKU & Dimensions */}
      <React.Suspense fallback={null}>
        <Text
          position={[0, 0, 0.005]}
          color="#ffffff"
          outlineColor={lightColor}
          outlineWidth={isTarget ? 0.006 : 0.003}
          fontSize={isTarget ? 0.052 : 0.042}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          depthWrite={false}
        >
          {isTarget
            ? isWrongSku
              ? `WRONG SKU\nHOLD ${slot.slotCode}`
              : `${slot.slotCode}\n${slot.sku}\n${slot.label}`
            : slot.slotCode}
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
  isProjectedLane = false,
  projectedSlot = null,
  order = null,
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

  useFrame((_, delta) => {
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

  const placedCount = order?.placedCount || 0
  const slots = order?.slots || []
  const placedSlots = slots.slice(0, placedCount)

  // ONLY render AR projection on this pallet when its overhead projector has lit up after a pick!
  const shouldProject =
    showProjectors && !transparent && isProjectedLane && Boolean(projectedSlot) && !isDispatching
  const activeLayer = projectedSlot ? projectedSlot.layer : 0
  const layerBaseZ = slipTopZ + getLayerBaseOffset(activeLayer)
  const layerPendingSlots = shouldProject
    ? slots.filter((s) => s.layer === activeLayer && s.slotIndex >= placedCount)
    : []

  const isFault = eStop || (isWrongSku && isProjectedLane)
  const lightColor = isFault ? '#ff1f1f' : '#39ff14'
  const showWrap = Boolean(order && placedCount >= order.totalQty && order.totalQty > 0) || isDispatching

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

      {/* Placed 3D Cartons */}
      {placedSlots.map((slot) => (
        <mesh
          key={`carton-${order.orderId}-${slot.slotIndex}`}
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

      {/* Translucent Stretch-Wrap Film when Order Pallet is Complete */}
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

      {/* Pick-Triggered AR Laser Target Projection */}
      {shouldProject &&
        layerPendingSlots.map((slot) => (
          <ProjectedSlot
            key={`ar-${order.orderId}-${slot.slotIndex}`}
            slot={slot}
            baseZ={layerBaseZ}
            lightColor={lightColor}
            isTarget={slot.slotIndex === projectedSlot.slotIndex}
            isWrongSku={isWrongSku}
          />
        ))}
    </group>
  )
}
