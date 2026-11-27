import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

const HpLogo3D = ({ color = '#333', position, rotation, scale = 1 }) => {
  const w = 0.15
  const bars = [
    { id: 1, x: -0.4, h: 0.7, y: 0.15 },
    { id: 2, x: -0.15, h: 0.4, y: 0 },
    { id: 3, x: 0.1, h: 0.7, y: -0.15 },
    { id: 4, x: 0.35, h: 0.4, y: 0 }
  ]

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {bars.map((bar) => (
        <mesh key={bar.id} position={[bar.x, bar.y, 0]} castShadow>
          <planeGeometry args={[w, bar.h]} />
          <meshStandardMaterial color={color} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

const DashboardUI = ({
  side,
  laneOrders = [],
  activeLane = 0,
  pickPhase = 'IDLE_AT_STATION',
  currentTask = null,
  projectedLane = null,
  fppStage = 'INACTIVE',
  fppOrder = null,
  isWrongSku = false,
  eStop = false,
  doorOpen = false,
  kpis = {}
}) => {
  const laneIdxA = side === 'left' ? 0 : 2
  const laneIdxB = side === 'left' ? 1 : 3

  const isFpp = fppStage !== 'INACTIVE'
  const zoneTask =
    currentTask && (currentTask.laneIndex === laneIdxA || currentTask.laneIndex === laneIdxB)
      ? currentTask
      : null

  const focusLane = zoneTask
    ? zoneTask.laneIndex
    : activeLane === laneIdxA || activeLane === laneIdxB
      ? activeLane
      : laneIdxB

  const focusOrder = laneOrders[focusLane]
  const nextSlot = zoneTask?.slot || focusOrder?.slots?.[focusOrder?.placedCount || 0]
  const isZoneProjected = projectedLane === laneIdxA || projectedLane === laneIdxB
  const isFault = eStop || (isWrongSku && (isZoneProjected || activeLane === laneIdxA || activeLane === laneIdxB))

  const accent = isFault ? '#ef4444' : isFpp || doorOpen ? '#f59e0b' : isZoneProjected ? '#22c55e' : '#0ea5e9'
  const statusText = eStop
    ? 'E-STOP HALT'
    : isFpp
      ? 'FULL PALLET PICK'
      : isFault
        ? 'SKU MISMATCH'
        : doorOpen
          ? 'PALLET MODE'
          : isZoneProjected
            ? `PROJECTOR ON → ${nextSlot?.slotCode || ''}`
            : zoneTask && pickPhase === 'PICKED_AT_STATION'
              ? 'SCANNING BOX'
              : 'STANDBY (LASER OFF)'

  const statusColor = isFault ? '#ef4444' : isFpp || doorOpen ? '#fbbf24' : isZoneProjected ? '#4ade80' : '#94a3b8'

  return (
    <div
      style={{
        width: '410px',
        height: '255px',
        backgroundColor: 'rgba(6, 16, 30, 0.92)',
        border: `4px solid ${accent}`,
        borderRadius: '8px',
        color: accent,
        fontFamily: 'monospace',
        padding: '15px 18px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: `0 0 24px ${accent}55 inset`,
        pointerEvents: 'none',
        userSelect: 'none'
      }}
    >
      <div
        style={{
          borderBottom: `2px solid ${accent}`,
          paddingBottom: '7px',
          marginBottom: '9px',
          fontSize: '18px',
          fontWeight: 'bold',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <span>ZONE {side === 'left' ? 'A (L1/L2)' : 'B (L3/L4)'}</span>
        <span style={{ color: '#fff', fontSize: '14px' }}>
          {kpis?.completedOrdersCount ?? 0}/{kpis?.totalOrdersCount ?? 10} ORD • {kpis?.picksPerHour ?? 0} PPH
        </span>
      </div>

      <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ maxWidth: '235px' }}>
          <div style={{ fontSize: '12px', opacity: 0.78, textTransform: 'uppercase' }}>
            {isFpp && fppOrder ? `${fppOrder.customer}` : focusOrder ? `${focusOrder.customer}` : 'Lane Clear'}
          </div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#fff', lineHeight: 1.15 }}>
            {isFpp && fppOrder ? `#${fppOrder.orderId}` : focusOrder ? `#${focusOrder.orderId}` : 'NO ORDER'}
          </div>
          <div style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {isFpp && fppOrder
              ? `CORRIDOR ACTIVE • ${fppOrder.sku} (${fppOrder.casesPerPallet}cs)`
              : nextSlot
                ? `${nextSlot.sku} • ${nextSlot.label} mm`
                : 'Ready for dispatch'}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '11px', opacity: 0.78, textTransform: 'uppercase' }}>Projector / WMS</div>
          <div style={{ fontSize: '16px', fontWeight: 'bold', color: statusColor, marginTop: '2px' }}>
            {statusText}
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
            {focusOrder ? `${focusOrder.placedCount}/${focusOrder.totalQty} CTNS` : '0/0'}
          </div>
        </div>
      </div>

      {/* Dual Lane Progress Bars */}
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {[laneIdxA, laneIdxB].map((idx) => {
          const ord = laneOrders[idx]
          const pct = ord && ord.totalQty > 0 ? Math.round((ord.placedCount / ord.totalQty) * 100) : 0
          const isLit = projectedLane === idx
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
              <span style={{ width: '96px', color: isLit ? '#4ade80' : '#94a3b8', fontWeight: 'bold' }}>
                L{idx + 1} {ord ? `#${ord.orderId}` : 'IDLE'}
              </span>
              <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.12)', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    backgroundColor: isFault && isLit ? '#ef4444' : isLit ? '#22c55e' : accent
                  }}
                />
              </div>
              <span style={{ width: '40px', textAlign: 'right', color: '#fff' }}>{pct}%</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const MonitorUnit = ({ position, rotationZ, rotationX, side, telemetry }) => {
  const w = 0.61
  const h = 0.36
  const d = 0.04
  const aioBackDepth = 0.04

  return (
    <group position={position} rotation={[0, 0, rotationZ]}>
      <mesh position={[0, -0.15, 0]} castShadow>
        <boxGeometry args={[0.08, 0.1, 0.08]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, -(aioBackDepth + d / 2 + 0.05) / 2, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.1, 8]} />
        <meshStandardMaterial color="#aaa" metalness={0.8} />
      </mesh>

      <group rotation={[rotationX, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[w, d, h]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, -d / 2 - aioBackDepth / 2, 0]} castShadow>
          <boxGeometry args={[w * 0.6, aioBackDepth, h * 0.6]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, d / 2 + 0.005, -h / 2 + 0.025]} castShadow>
          <boxGeometry args={[w, 0.01, 0.05]} />
          <meshStandardMaterial color="#d1d5db" metalness={0.6} roughness={0.4} />
        </mesh>
        <HpLogo3D
          color="#333"
          position={[0, d / 2 + 0.0051, -h / 2 + 0.025]}
          rotation={[-Math.PI / 2, 0, -0.35]}
          scale={0.03}
        />
        <HpLogo3D
          color="#888"
          position={[0, -d / 2 - aioBackDepth - 0.0001, 0]}
          rotation={[Math.PI / 2, Math.PI, -0.35]}
          scale={0.15}
        />
        <mesh position={[0, d / 2 + 0.001, 0.025]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
          <planeGeometry args={[w - 0.01, h - 0.06]} />
          <meshStandardMaterial color="#111" roughness={0.5} />
        </mesh>

        <Html
          transform
          position={[0, d / 2 + 0.002, 0.025]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={0.00135}
          occlude
          style={{ pointerEvents: 'none' }}
        >
          <DashboardUI side={side} {...telemetry} />
        </Html>
      </group>
    </group>
  )
}

const ZebraPrinter = ({ position, rotationZ, lastPickAt }) => {
  const labelRef = useRef()
  const ledRef = useRef()

  useFrame(() => {
    const elapsed = (Date.now() - (lastPickAt || 0)) / 1000
    const recent = elapsed >= 0 && elapsed < 0.7
    if (labelRef.current) {
      labelRef.current.position.z = recent ? -0.17 - Math.sin((elapsed / 0.7) * Math.PI) * 0.03 : -0.15
    }
    if (ledRef.current) {
      ledRef.current.color.set(recent ? '#38bdf8' : '#10b981')
    }
  })

  return (
    <group position={position} rotation={[0, 0, rotationZ]}>
      <mesh position={[0, -0.1, 0]} castShadow>
        <boxGeometry args={[0.04, 0.2, 0.04]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, 0.05, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.35, 0.02]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <group position={[0, 0.05, -0.02]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.32, 0.25]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.05, 0.15]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.22, 0.05]} />
          <meshStandardMaterial color="#111" roughness={0.55} />
        </mesh>
        <mesh position={[0.121, -0.05, 0.0]} castShadow>
          <boxGeometry args={[0.01, 0.15, 0.15]} />
          <meshStandardMaterial color="#222" transparent opacity={0.6} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.16, 0.05]} rotation={[-0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.06, 0.1]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[0.06, 0.175, 0.08]} rotation={[-0.3, 0, 0]}>
          <planeGeometry args={[0.06, 0.04]} />
          <meshBasicMaterial color="#0ea5e9" />
        </mesh>
        <mesh position={[-0.04, 0.175, 0.08]} rotation={[-0.3, 0, 0]}>
          <circleGeometry args={[0.01, 8]} />
          <meshBasicMaterial ref={ledRef} color="#10b981" />
        </mesh>
        <mesh position={[0, 0.16, -0.1]} castShadow>
          <boxGeometry args={[0.15, 0.02, 0.05]} />
          <meshStandardMaterial color="#000" />
        </mesh>
        <mesh ref={labelRef} position={[0, 0.18, -0.15]} rotation={[-Math.PI / 2 - 0.2, 0, 0]} castShadow>
          <planeGeometry args={[0.1, 0.15]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      </group>
    </group>
  )
}

const TaskLight = ({ position, rotationZ }) => {
  const targetObj = useMemo(() => new THREE.Object3D(), [])

  return (
    <group position={position} rotation={[0, 0, rotationZ]}>
      <primitive object={targetObj} position={[0, 0.15, -0.9]} />
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[0.02, 0.2, 0.02]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[0.6, 0.05, 0.05]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0, 0.026, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.55, 0.03]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <spotLight
        position={[0, 0.05, 0.02]}
        target={targetObj}
        angle={0.85}
        penumbra={0.6}
        intensity={12}
        distance={3.2}
        color="#ffffff"
      />
    </group>
  )
}

const PhysicalScanner = ({ position, rotation, lastPickAt }) => {
  const beamRef = useRef()

  useFrame(() => {
    if (!beamRef.current) return
    const elapsed = (Date.now() - (lastPickAt || 0)) / 1000
    beamRef.current.visible = elapsed >= 0 && elapsed < 0.4
  })

  return (
    <group position={position} rotation={rotation}>
      <mesh rotation={[0.4, 0, 0]} castShadow>
        <cylinderGeometry args={[0.015, 0.02, 0.12, 8]} />
        <meshStandardMaterial color="#222" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.04, 0.06]} rotation={[-0.2, 0, 0]} castShadow>
        <boxGeometry args={[0.06, 0.1, 0.05]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.091, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.04, 0.03]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
      <mesh ref={beamRef} position={[0, -0.22, 0.06]} visible={false}>
        <cylinderGeometry args={[0.004, 0.03, 0.24, 8]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={0.65} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  )
}

const TrashBin = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0, 0.35]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.25, 0.2, 0.7, 16]} />
      <meshStandardMaterial color="#2563eb" roughness={0.65} />
    </mesh>
    <mesh position={[0, 0, 0.7]} castShadow>
      <torusGeometry args={[0.25, 0.02, 8, 16]} />
      <meshStandardMaterial color="#1d4ed8" />
    </mesh>
    <mesh position={[0, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.24, 0.2, 0.3, 16]} />
      <meshStandardMaterial color="#c2a476" roughness={1.0} />
    </mesh>
  </group>
)

export default function OperatorMonitors({
  laneOrders = [],
  activeLane = 0,
  pickPhase = 'IDLE_AT_STATION',
  currentTask = null,
  projectedLane = null,
  fppStage = 'INACTIVE',
  fppOrder = null,
  isWrongSku = false,
  eStop = false,
  doorOpen = false,
  kpis = {},
  lastPickAt = 0
}) {
  const zHeight = 1.5
  const m1Pos = [-1.6, -1.1, zHeight]
  const m1RotZ = Math.PI / 2
  const m1RotX = -0.17

  const m2Pos = [1.6, -1.1, zHeight]
  const m2RotZ = -Math.PI / 2
  const m2RotX = -0.17

  const telemetry = {
    laneOrders,
    activeLane,
    pickPhase,
    currentTask,
    projectedLane,
    fppStage,
    fppOrder,
    isWrongSku,
    eStop,
    doorOpen,
    kpis
  }

  return (
    <group>
      <TaskLight position={[-1.6, -1.1, zHeight + 0.4]} rotationZ={m1RotZ} />
      <TaskLight position={[1.6, -1.1, zHeight + 0.4]} rotationZ={m2RotZ} />

      <MonitorUnit position={m1Pos} rotationZ={m1RotZ} rotationX={m1RotX} side="left" telemetry={telemetry} />
      <MonitorUnit position={m2Pos} rotationZ={m2RotZ} rotationX={m2RotX} side="right" telemetry={telemetry} />

      <ZebraPrinter position={[-1.6, -1.1, zHeight - 0.4]} rotationZ={m1RotZ} lastPickAt={lastPickAt} />
      <ZebraPrinter position={[1.6, -1.1, zHeight - 0.4]} rotationZ={m2RotZ} lastPickAt={lastPickAt} />

      <PhysicalScanner position={[-1.6, -0.9, zHeight - 0.38]} rotation={[0, 0, -0.5]} lastPickAt={lastPickAt} />
      <PhysicalScanner position={[1.6, -0.9, zHeight - 0.38]} rotation={[0, 0, 0.5]} lastPickAt={lastPickAt} />

      <TrashBin position={[-1.2, -1.5, 0]} />
      <TrashBin position={[1.2, -1.5, 0]} />
    </group>
  )
}
