import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getCardboardTexture, getWoodPalletTexture } from '../utils/textures'

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

const FullShrinkWrappedPallet = ({ order }) => {
  const woodTex = useMemo(() => getWoodPalletTexture(), [])
  const boxTex = useMemo(() => getCardboardTexture(order?.variant || 'whiteBox'), [order?.variant])

  const palletW = 1.016
  const palletD = 1.2192
  const palletH = 0.15
  const boardT = 0.02
  const boardW = 0.095
  const numBoards = 7
  const spacing = (palletD - numBoards * boardW) / (numBoards - 1)

  const rows = order?.rows || 4
  const cols = order?.cols || 4
  const layers = order?.layers || 3
  const boxH = 0.23
  const boxW = (palletW - 0.08 - (cols - 1) * 0.012) / cols
  const boxD = (palletD - 0.08 - (rows - 1) * 0.012) / rows

  const cartons = useMemo(() => {
    const items = []
    for (let l = 0; l < layers; l++) {
      const z = palletH + 0.004 + (l + 0.5) * boxH
      for (let r = 0; r < rows; r++) {
        const y = -palletD / 2 + 0.04 + boxD / 2 + r * (boxD + 0.012)
        for (let c = 0; c < cols; c++) {
          const x = -palletW / 2 + 0.04 + boxW / 2 + c * (boxW + 0.012)
          items.push([x, y, z])
        }
      }
    }
    return items
  }, [boxD, boxH, boxW, cols, layers, palletD, palletH, palletW, rows])

  const stackH = layers * boxH

  return (
    <group>
      {/* Top Deck Boards */}
      {Array.from({ length: numBoards }).map((_, i) => (
        <mesh
          key={`top-${i}`}
          position={[0, -palletD / 2 + boardW / 2 + i * (boardW + spacing), palletH - boardT / 2]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[palletW, boardW, boardT]} />
          <meshStandardMaterial map={woodTex} roughness={0.85} />
        </mesh>
      ))}

      {/* 3 Stringers (clear fork pockets at X = +-0.26) */}
      {[-palletW / 2 + 0.0225, 0, palletW / 2 - 0.0225].map((x, i) => (
        <mesh key={`str-${i}`} position={[x, 0, palletH / 2]} castShadow receiveShadow>
          <boxGeometry args={[0.045, palletD, palletH - boardT * 2]} />
          <meshStandardMaterial map={woodTex} color="#b98a58" roughness={0.9} />
        </mesh>
      ))}

      {/* 3 Bottom Deck Boards */}
      {[-palletD / 2 + boardW / 2, 0, palletD / 2 - boardW / 2].map((y, i) => (
        <mesh key={`bot-${i}`} position={[0, y, boardT / 2]} castShadow receiveShadow>
          <boxGeometry args={[palletW, boardW, boardT]} />
          <meshStandardMaterial map={woodTex} roughness={0.85} />
        </mesh>
      ))}

      {/* Slip Sheet */}
      <mesh position={[0, 0, palletH + 0.002]} receiveShadow>
        <boxGeometry args={[palletW - 0.03, palletD - 0.03, 0.004]} />
        <meshStandardMaterial color="#b9966b" roughness={0.95} />
      </mesh>

      {/* Stacked Bulk Cases */}
      {cartons.map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow receiveShadow>
          <boxGeometry args={[boxW, boxD, boxH - 0.004]} />
          <meshStandardMaterial map={boxTex} roughness={0.82} />
        </mesh>
      ))}

      {/* Glossy Shrink-Wrap Film */}
      <mesh position={[0, 0, palletH + 0.004 + stackH / 2]}>
        <boxGeometry args={[palletW - 0.025, palletD - 0.025, stackH + 0.02]} />
        <meshStandardMaterial
          color="#bae6fd"
          transparent
          opacity={0.22}
          roughness={0.12}
          metalness={0.1}
          depthWrite={false}
        />
      </mesh>

      {/* SSCC-18 Pallet Labels (Front -Y & Side) */}
      <mesh position={[0, -palletD / 2 + 0.011, palletH + stackH * 0.62]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.18, 0.12]} />
        <meshBasicMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[-palletW / 2 + 0.011, 0, palletH + stackH * 0.62]} rotation={[Math.PI / 2, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.18, 0.12]} />
        <meshBasicMaterial color="#f8fafc" />
      </mesh>
    </group>
  )
}

const HeavyPalletAmr = React.forwardRef((_, ref) => (
  <group ref={ref}>
    {/* Low-Profile Heavy Flatbed Chassis */}
    <mesh position={[0, 0, 0.11]} castShadow receiveShadow>
      <boxGeometry args={[1.12, 1.28, 0.18]} />
      <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.55} />
    </mesh>
    {/* Safety Orange Bumpers */}
    <mesh position={[0, -0.65, 0.09]} castShadow>
      <boxGeometry args={[1.14, 0.04, 0.12]} />
      <meshStandardMaterial color="#ea580c" roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.65, 0.09]} castShadow>
      <boxGeometry args={[1.14, 0.04, 0.12]} />
      <meshStandardMaterial color="#ea580c" roughness={0.45} />
    </mesh>
    {/* Hydraulic Lift Deck */}
    <mesh position={[0, 0, 0.215]} castShadow receiveShadow>
      <boxGeometry args={[0.98, 1.16, 0.03]} />
      <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.4} />
    </mesh>
    {/* Perimeter LED Strip */}
    <mesh position={[0, 0, 0.05]}>
      <boxGeometry args={[1.14, 1.3, 0.03]} />
      <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={1.4} />
    </mesh>
    {/* Corner LiDAR Sensors */}
    {[
      [-0.5, -0.58],
      [0.5, 0.58]
    ].map(([lx, ly], i) => (
      <mesh key={i} position={[lx, ly, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.045, 12]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
    ))}
  </group>
))

const ElectricPalletJack = React.forwardRef(({ forkGroupRef, beaconRef }, ref) => (
  <group ref={ref}>
    {/* Powerhead / Battery Compartment (faces -Y front corridor, forks extend +Y toward cage) */}
    <group position={[0, -0.82, 0]}>
      {/* Main Yellow Chassis */}
      <mesh position={[0, 0, 0.42]} castShadow receiveShadow>
        <boxGeometry args={[0.74, 0.56, 0.72]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.45} metalness={0.35} />
      </mesh>
      {/* Dark Charcoal Bumper Skirt */}
      <mesh position={[0, 0, 0.11]} castShadow>
        <boxGeometry args={[0.76, 0.58, 0.14]} />
        <meshStandardMaterial color="#18181b" roughness={0.65} />
      </mesh>
      {/* Rider Platform */}
      <mesh position={[0, -0.44, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.34, 0.06]} />
        <meshStandardMaterial color="#27272a" roughness={0.85} />
      </mesh>
      {/* Mast / Load Backrest */}
      <mesh position={[0, 0.26, 0.62]} castShadow>
        <boxGeometry args={[0.72, 0.06, 1.05]} />
        <meshStandardMaterial color="#1f2937" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Control Tiller Stem & Handle */}
      <mesh position={[0, -0.26, 0.96]} rotation={[-0.35, 0, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.025, 0.48, 10]} />
        <meshStandardMaterial color="#374151" metalness={0.7} />
      </mesh>
      <mesh position={[0, -0.35, 1.18]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.34, 10]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
      {/* Flashing Amber Warning Beacon */}
      <mesh ref={beaconRef} position={[0.26, 0.2, 1.16]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 0.09, 12]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.6} />
      </mesh>
      {/* Blue Pedestrian Floor Safety Spotlight Cone */}
      <mesh position={[0, 1.35, 0.015]}>
        <circleGeometry args={[0.22, 20]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.45} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>

    {/* Lifting Twin Steel Forks (aligned at X = +-0.26 to enter GMA fork pockets cleanly) */}
    <group ref={forkGroupRef}>
      {[-0.26, 0.26].map((fx, i) => (
        <group key={i} position={[fx, 0, 0]}>
          {/* Tapered Steel Fork Tine */}
          <mesh position={[0, 0.02, 0.055]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 1.16, 0.048]} />
            <meshStandardMaterial color="#4b5563" metalness={0.7} roughness={0.35} />
          </mesh>
          {/* Front Tandem Load Wheel */}
          <mesh position={[0, 0.5, 0.028]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.028, 0.028, 0.08, 12]} />
            <meshStandardMaterial color="#111827" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  </group>
))

export default function FullPalletSimulation({
  fppStage,
  fppStageStartedAt,
  fppStageDuration,
  fppOrder,
  eStop
}) {
  const palletRef = useRef()
  const amrRef = useRef()
  const jackRef = useRef()
  const forkRef = useRef()
  const beaconRef = useRef()
  const guideMatRef = useRef()

  useFrame((state) => {
    if (fppStage === 'INACTIVE') return

    const elapsed = performance.now() - fppStageStartedAt
    const rawT = eStop ? 0.5 : Math.min(1, Math.max(0, elapsed / Math.max(1, fppStageDuration)))
    const t = easeInOut(rawT)

    if (beaconRef.current) {
      beaconRef.current.material.emissiveIntensity =
        eStop ? 2.2 : 0.8 + 1.4 * Math.abs(Math.sin(state.clock.elapsedTime * 8))
    }

    if (guideMatRef.current) {
      guideMatRef.current.opacity = 0.28 + 0.2 * Math.sin(state.clock.elapsedTime * 5)
    }

    // Default rest poses
    let palletY = 0
    let palletZ = 0
    let amrY = 5.8
    let amrVisible = false
    let jackY = -7.2
    let forkZ = 0

    if (fppStage === 'FPP_AMR_DELIVERING') {
      amrVisible = true
      if (rawT <= 0.55) {
        // AMR enters cage carrying pallet
        const dt = easeInOut(rawT / 0.55)
        amrY = 11.5 + (0 - 11.5) * dt
        palletY = amrY
        palletZ = 0.23
      } else if (rawT <= 0.68) {
        // AMR lowers lift deck onto cage floor
        const lt = easeInOut((rawT - 0.55) / 0.13)
        amrY = 0
        palletY = 0
        palletZ = 0.23 * (1 - lt)
      } else {
        // AMR clears out rear into automation field
        const rt = easeInOut((rawT - 0.68) / 0.32)
        amrY = 5.8 * rt
        palletY = 0
        palletZ = 0
      }
    } else if (fppStage === 'FPP_INTERLOCK_PREP' || fppStage === 'FPP_DOOR_OPENING') {
      amrVisible = true
      amrY = 5.8
      palletY = 0
      palletZ = 0
      jackY = -7.2
    } else if (fppStage === 'FPP_JACK_ENTERING') {
      amrVisible = true
      amrY = 5.8
      palletY = 0
      palletZ = 0
      // Electric Pallet Jack drives up 2.2m corridor sliding forks into GMA fork pockets
      jackY = -7.2 + (-0.05 - -7.2) * t
      forkZ = 0
    } else if (fppStage === 'FPP_LIFTING_PALLET') {
      palletY = 0
      jackY = -0.05
      forkZ = 0.14 * t
      palletZ = 0.14 * t
    } else if (fppStage === 'FPP_EXTRACTING_PALLET') {
      forkZ = 0.14
      palletZ = 0.14
      // Smooth extraction straight out through the open 1.60m front door
      jackY = -0.05 + (-4.9 - -0.05) * t
      palletY = jackY
    } else if (fppStage === 'FPP_RESETTING_STATION') {
      forkZ = 0.14
      palletZ = 0.14
      jackY = -4.9 - 2.4 * t
      palletY = jackY
    }

    if (palletRef.current) {
      palletRef.current.position.set(0, palletY, palletZ)
    }
    if (amrRef.current) {
      amrRef.current.visible = amrVisible
      amrRef.current.position.set(0, amrY, 0)
    }
    if (jackRef.current) {
      jackRef.current.position.set(0, jackY, 0)
    }
    if (forkRef.current) {
      forkRef.current.position.z = forkZ
    }
  })

  if (fppStage === 'INACTIVE') return null

  const showCorridorGuides =
    fppStage === 'FPP_INTERLOCK_PREP' ||
    fppStage === 'FPP_DOOR_OPENING' ||
    fppStage === 'FPP_JACK_ENTERING' ||
    fppStage === 'FPP_LIFTING_PALLET' ||
    fppStage === 'FPP_EXTRACTING_PALLET'

  return (
    <group>
      {/* Pulsing Amber Corridor Safety Guides along 2.2m center aisle */}
      {showCorridorGuides && (
        <group position={[0, -3.1, 0.012]}>
          {[-0.78, 0.78].map((x, i) => (
            <mesh key={i} position={[x, 0, 0]}>
              <planeGeometry args={[0.06, 7.6]} />
              <meshBasicMaterial
                ref={i === 0 ? guideMatRef : undefined}
                color="#fbbf24"
                transparent
                opacity={0.42}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Full Shrink-Wrapped HP Bulk Pallet */}
      <group ref={palletRef}>
        <FullShrinkWrappedPallet order={fppOrder} />
      </group>

      {/* Heavy-Duty Pallet Mover AMR (Rear Cage Delivery) */}
      <HeavyPalletAmr ref={amrRef} />

      {/* Electric Ride-On Pallet Jack (Front Corridor Extraction) */}
      <ElectricPalletJack ref={jackRef} forkGroupRef={forkRef} beaconRef={beaconRef} />
    </group>
  )
}
