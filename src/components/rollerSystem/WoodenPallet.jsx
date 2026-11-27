import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Text } from '@react-three/drei'
import { getCardboardTexture, getWoodPalletTexture } from '../../utils/textures'

const CornerBracket = ({ x, y, sx, sy, len, color }) => (
  <group position={[x, y, 0.004]}>
    <mesh position={[sx * (len / 2), 0, 0]}>
      <planeGeometry args={[len, 0.011]} />
      <meshBasicMaterial color={color} transparent opacity={0.95} depthWrite={false} />
    </mesh>
    <mesh position={[0, sy * (len / 2), 0]}>
      <planeGeometry args={[0.011, len]} />
      <meshBasicMaterial color={color} transparent opacity={0.95} depthWrite={false} />
    </mesh>
  </group>
)

const LaserBorderRect = ({ w, d, color, thickness = 0.008, opacity = 0.95 }) => {
  const hw = w / 2
  const hd = d / 2
  return (
    <group>
      <mesh position={[0, hd - thickness / 2, 0]}>
        <planeGeometry args={[w, thickness]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
      </mesh>
      <mesh position={[0, -hd + thickness / 2, 0]}>
        <planeGeometry args={[w, thickness]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
      </mesh>
      <mesh position={[-hw + thickness / 2, 0, 0]}>
        <planeGeometry args={[thickness, d]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
      </mesh>
      <mesh position={[hw - thickness / 2, 0, 0]}>
        <planeGeometry args={[thickness, d]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
      </mesh>
    </group>
  )
}

const TargetLaserBox = ({ slot, baseZ, lightColor, isWrongSku }) => {
  const fillRef = useRef()

  const ghostEdges = useMemo(() => {
    const box = new THREE.BoxGeometry(slot.w, slot.d, slot.h)
    const edges = new THREE.EdgesGeometry(box)
    box.dispose()
    return edges
  }, [slot.w, slot.d, slot.h])

  useEffect(() => {
    return () => {
      ghostEdges.dispose()
    }
  }, [ghostEdges])

  useFrame((state) => {
    if (fillRef.current) {
      fillRef.current.opacity = 0.24 + 0.14 * Math.sin(state.clock.elapsedTime * 5.5)
    }
  })

  const hw = slot.w / 2
  const hd = slot.d / 2
  const minSide = Math.min(slot.w, slot.d)
  const bracketLen = Math.min(0.045, minSide * 0.28)
  const fontSize = Math.max(0.02, Math.min(0.038, minSide * 0.18))
  const isStacking = slot.layer > 0

  return (
    <group position={[slot.x, slot.y, baseZ + 0.004]}>
      {/* Clean Laser Footprint Fill */}
      <mesh>
        <planeGeometry args={[slot.w, slot.d]} />
        <meshBasicMaterial
          ref={fillRef}
          color={lightColor}
          transparent
          opacity={0.28}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Crisp Axis-Aligned Border Bars */}
      <LaserBorderRect w={slot.w} d={slot.d} color={lightColor} />

      {/* Precision Corner Brackets */}
      <CornerBracket x={-hw} y={-hd} sx={1} sy={1} len={bracketLen} color={lightColor} />
      <CornerBracket x={hw} y={-hd} sx={-1} sy={1} len={bracketLen} color={lightColor} />
      <CornerBracket x={-hw} y={hd} sx={1} sy={-1} len={bracketLen} color={lightColor} />
      <CornerBracket x={hw} y={hd} sx={-1} sy={-1} len={bracketLen} color={lightColor} />

      {/* Subtle 3D Ghost Volume Showing Exact Box Height & Orientation */}
      <lineSegments geometry={ghostEdges} position={[0, 0, slot.h / 2]}>
        <lineBasicMaterial color={lightColor} transparent opacity={0.55} depthWrite={false} />
      </lineSegments>

      {/* High-Contrast Dark Scrim Behind Text */}
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[slot.w * 0.88, Math.min(slot.d * 0.78, fontSize * (isStacking ? 4.4 : 3.4))]} />
        <meshBasicMaterial color={isWrongSku ? '#2a0606' : '#031208'} transparent opacity={0.82} depthWrite={false} />
      </mesh>

      {/* Layer Stack Indicator, SKU & Dimensions */}
      <React.Suspense fallback={null}>
        <Text
          position={[0, 0, 0.006]}
          color="#ffffff"
          outlineColor={lightColor}
          outlineWidth={0.003}
          fontSize={fontSize}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          depthWrite={false}
        >
          {isWrongSku
            ? `WRONG SKU\nHOLD`
            : isStacking
              ? `L${slot.layer + 1} STACK\n${slot.sku}\n${slot.label}`
              : `${slot.sku}\n${slot.label}`}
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
  placedFlashSlot = null,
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

  // ONLY render the single target spot when its projector lights up after a pick!
  const shouldProject =
    showProjectors && !transparent && isProjectedLane && Boolean(projectedSlot) && !isDispatching
  const layerBaseZ = slipTopZ + (projectedSlot?.layerBaseRelZ || 0)

  const isFault = eStop || (isWrongSku && isProjectedLane)
  const lightColor = isFault ? '#ff1f1f' : '#39ff14'
  const showWrap = Boolean(order && placedCount >= order.totalQty && order.totalQty > 0) || isDispatching
  const stackHeight = placedSlots.reduce((maxH, s) => Math.max(maxH, s.relZ + s.h / 2), 0.25)

  // Identify supporting lower-layer products directly under projectedSlot when stacking on Layer 2+
  const supportingIndices = useMemo(() => {
    if (!shouldProject || !projectedSlot || projectedSlot.layerBaseRelZ <= 0.005) return new Set()
    const targetMinX = projectedSlot.x - projectedSlot.w / 2
    const targetMaxX = projectedSlot.x + projectedSlot.w / 2
    const targetMinY = projectedSlot.y - projectedSlot.d / 2
    const targetMaxY = projectedSlot.y + projectedSlot.d / 2
    const set = new Set()

    placedSlots.forEach((s) => {
      const topZ = s.relZ + s.h / 2
      if (Math.abs(topZ - projectedSlot.layerBaseRelZ) <= 0.01) {
        const sMinX = s.x - s.w / 2
        const sMaxX = s.x + s.w / 2
        const sMinY = s.y - s.d / 2
        const sMaxY = s.y + s.d / 2
        const ox = Math.min(targetMaxX, sMaxX) - Math.max(targetMinX, sMinX)
        const oy = Math.min(targetMaxY, sMaxY) - Math.max(targetMinY, sMinY)
        if (ox > 0.01 && oy > 0.01) {
          set.add(s.slotIndex)
        }
      }
    })
    return set
  }, [placedSlots, projectedSlot, shouldProject])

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

      {/* Placed 3D Real-Scale HP Cartons (supporting product glows softly when stacking onto it) */}
      {placedSlots.map((slot) => {
        const isSupporting = supportingIndices.has(slot.slotIndex)
        const isSeatedFlash = placedFlashSlot && placedFlashSlot.slotIndex === slot.slotIndex
        return (
          <group key={`carton-${order.orderId}-${slot.slotIndex}`} position={[slot.x, slot.y, slipTopZ + slot.relZ]}>
            <mesh castShadow={!transparent} receiveShadow>
              <boxGeometry args={[slot.w - 0.004, slot.d - 0.004, slot.h]} />
              <meshStandardMaterial
                map={getBoxTex(slot.variant)}
                roughness={0.82}
                transparent={transparent}
                opacity={transparent ? 0.35 : 1}
                emissive={isSupporting || isSeatedFlash ? lightColor : '#000000'}
                emissiveIntensity={isSeatedFlash ? 0.35 : isSupporting ? 0.22 : 0}
              />
            </mesh>
            {/* Supporting Product / Seated Product Top-Surface Laser Rim */}
            {(isSupporting || isSeatedFlash) && !transparent && (
              <group position={[0, 0, slot.h / 2 + 0.002]}>
                <LaserBorderRect w={slot.w - 0.006} d={slot.d - 0.006} color={lightColor} thickness={0.006} opacity={0.75} />
              </group>
            )}
          </group>
        )
      })}

      {/* Translucent Stretch-Wrap Film matched to actual stack height */}
      {showWrap && !transparent && (
        <mesh position={[0, 0, slipTopZ + stackHeight / 2]}>
          <boxGeometry args={[palletWidth - 0.03, palletDepth - 0.03, stackHeight + 0.02]} />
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

      {/* Single Pick-Triggered Target Laser Box (sits directly on supporting product when stacking!) */}
      {shouldProject && (
        <TargetLaserBox
          slot={projectedSlot}
          baseZ={layerBaseZ}
          lightColor={lightColor}
          isWrongSku={isWrongSku}
        />
      )}
    </group>
  )
}
