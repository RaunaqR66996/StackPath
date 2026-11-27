import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { CARTONS_PER_PALLET, LANE_PLANS } from '../simulation/palletPlan'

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

const DashboardUI = ({ side, placedCounts, activeLane, isWrongSku, eStop, doorOpen, kpis }) => {
  const laneIdxA = side === 'left' ? 0 : 2
  const laneIdxB = side === 'left' ? 1 : 3
  const focusLane = activeLane === laneIdxA || activeLane === laneIdxB ? activeLane : laneIdxB
  const placed = placedCounts[focusLane] || 0
  const nextSlot = LANE_PLANS[focusLane][placed] || LANE_PLANS[focusLane][CARTONS_PER_PALLET - 1]
  const orderId = kpis?.activeOrders?.[focusLane] || `#ORD-882${focusLane + 1}`

  const isFault = eStop || (isWrongSku && (activeLane === laneIdxA || activeLane === laneIdxB))
  const accent = isFault ? '#ef4444' : doorOpen ? '#f59e0b' : '#0ea5e9'
  const statusText = eStop
    ? 'E-STOP HALT'
    : isFault
      ? 'SKU MISMATCH'
      : doorOpen
        ? 'PALLET MODE'
        : 'PICK READY'
  const statusColor = isFault ? '#ef4444' : doorOpen ? '#fbbf24' : '#10b981'

  return (
    <div
      style={{
        width: '410px',
        height: '255px',
        backgroundColor: 'rgba(6, 16, 30, 0.9)',
        border: `4px solid ${accent}`,
        borderRadius: '8px',
        color: accent,
        fontFamily: 'monospace',
        padding: '16px 18px',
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
          paddingBottom: '8px',
          marginBottom: '10px',
          fontSize: '20px',
          fontWeight: 'bold',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <span>ZONE {side === 'left' ? 'A' : 'B'}</span>
        <span style={{ color: '#fff', fontSize: '16px' }}>
          LANE {focusLane + 1} • {kpis?.picksPerHour ?? 0} PPH
        </span>
      </div>

      <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '13px', opacity: 0.78, textTransform: 'uppercase' }}>Active Order</div>
          <div style={{ fontSize: '30px', fontWeight: 'bold', color: '#fff', lineHeight: 1.15 }}>
            {orderId}
          </div>
          <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '4px' }}>
            NEXT: {nextSlot?.sku} ({nextSlot?.label}) • L{(nextSlot?.layer ?? 0) + 1}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '13px', opacity: 0.78, textTransform: 'uppercase' }}>Status</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: statusColor }}>
            {statusText}
          </div>
          <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
            {placed}/{CARTONS_PER_PALLET} CTNS
          </div>
        </div>
      </div>

      {/* Dual Lane Progress Bars */}
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {[laneIdxA, laneIdxB].map((idx) => {
          const pct = Math.round(((placedCounts[idx] || 0) / CARTONS_PER_PALLET) * 100)
          const isCurrent = idx === activeLane
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
              <span style={{ width: '54px', color: isCurrent ? '#fbbf24' : '#94a3b8', fontWeight: 'bold' }}>
                LANE {idx + 1}
              </span>
              <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.12)', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    backgroundColor: isFault && isCurrent ? '#ef4444' : isCurrent ? '#fbbf24' : accent
                  }}
                />
              </div>
              <span style={{ width: '38px', textAlign: 'right', color: '#fff' }}>{pct}%</span>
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
    beamRef.current.visible = elapsed >= 0 && elapsed < 0.35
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
  placedCounts = [4, 2, 3, 1],
  activeLane = 1,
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

  const telemetry = { placedCounts, activeLane, isWrongSku, eStop, doorOpen, kpis }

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
