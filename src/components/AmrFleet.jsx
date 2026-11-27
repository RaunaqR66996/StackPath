import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function sampleClosedLoop(waypoints, progress) {
  const n = waypoints.length
  const segLengths = []
  let totalLen = 0
  for (let i = 0; i < n; i++) {
    const a = waypoints[i]
    const b = waypoints[(i + 1) % n]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    segLengths.push(len)
    totalLen += len
  }

  let dist = ((progress % 1) + 1) % 1 * totalLen
  for (let i = 0; i < n; i++) {
    const len = segLengths[i]
    if (dist <= len || i === n - 1) {
      const a = waypoints[i]
      const b = waypoints[(i + 1) % n]
      const t = len > 0.0001 ? dist / len : 0
      const x = a[0] + (b[0] - a[0]) * t
      const y = a[1] + (b[1] - a[1]) * t
      const heading = Math.atan2(b[1] - a[1], b[0] - a[0])
      return { x, y, heading }
    }
    dist -= len
  }
  return { x: waypoints[0][0], y: waypoints[0][1], heading: 0 }
}

const AmrUnit = ({
  waypoints,
  initialOffset,
  speed,
  carryingPod = true,
  isHeroStation = false,
  simSpeed = 1,
  eStop = false,
  doorOpen = false,
  fullPalletActive = false
}) => {
  const groupRef = useRef()
  const lidarRef = useRef()
  const ledMatRef = useRef()
  const progressRef = useRef(
    isHeroStation && (doorOpen || fullPalletActive) && initialOffset < 0.14
      ? 0.14
      : initialOffset
  )
  const currentPosRef = useRef(sampleClosedLoop(waypoints, progressRef.current))

  useFrame((state, delta) => {
    if (!groupRef.current) return

    if (lidarRef.current && !eStop) {
      lidarRef.current.rotation.z += delta * 9
    }

    let isInterlocked = false

    if (!eStop) {
      const nextProgress = progressRef.current + delta * speed * simSpeed
      const candidate = sampleClosedLoop(waypoints, nextProgress)

      // Safety interlock: evacuate & hold regular tote AMRs outside cage (>= 3.4m) during Pallet Mode / FPP
      if (isHeroStation && (doorOpen || fullPalletActive)) {
        if (currentPosRef.current.y < 3.4) {
          isInterlocked = true
          currentPosRef.current = {
            ...currentPosRef.current,
            y: Math.min(3.5, currentPosRef.current.y + delta * 2.2)
          }
        } else if (candidate.y < 3.4) {
          isInterlocked = true
        } else {
          progressRef.current = nextProgress
          currentPosRef.current = candidate
        }
      } else {
        progressRef.current = nextProgress
        currentPosRef.current = candidate
      }
    }

    const pos = currentPosRef.current
    groupRef.current.position.set(pos.x, pos.y, 0)
    groupRef.current.rotation.z = pos.heading

    if (ledMatRef.current) {
      if (eStop) {
        const flash = Math.sin(state.clock.elapsedTime * 12) > 0
        ledMatRef.current.color.set('#ef4444')
        ledMatRef.current.emissive.set('#ef4444')
        ledMatRef.current.emissiveIntensity = flash ? 2.2 : 0.2
      } else if (isInterlocked) {
        ledMatRef.current.color.set('#f59e0b')
        ledMatRef.current.emissive.set('#f59e0b')
        ledMatRef.current.emissiveIntensity = 1.4
      } else if (isHeroStation && pos.y < 1.1) {
        ledMatRef.current.color.set('#0ea5e9')
        ledMatRef.current.emissive.set('#0ea5e9')
        ledMatRef.current.emissiveIntensity = 1.5
      } else {
        ledMatRef.current.color.set('#22c55e')
        ledMatRef.current.emissive.set('#22c55e')
        ledMatRef.current.emissiveIntensity = 1.2
      }
    }
  })

  return (
    <group ref={groupRef}>
      {/* AMR Drive Chassis */}
      <mesh position={[0, 0, 0.14]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.72, 0.22]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.45} />
      </mesh>
      {/* Top Lift Turntable */}
      <mesh position={[0, 0, 0.27]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.34, 0.04, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Perimeter LED Safety Strip */}
      <mesh position={[0, 0, 0.08]}>
        <boxGeometry args={[0.94, 0.74, 0.035]} />
        <meshStandardMaterial
          ref={ledMatRef}
          color="#22c55e"
          emissive="#22c55e"
          emissiveIntensity={1.2}
        />
      </mesh>

      {/* Spinning Front LiDAR Turret */}
      <mesh ref={lidarRef} position={[0.42, 0, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.05, 12]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Floor Safety Projection Halo */}
      <mesh position={[0, 0, 0.015]}>
        <ringGeometry args={[0.56, 0.62, 24]} />
        <meshBasicMaterial
          color={eStop ? '#ef4444' : doorOpen && isHeroStation ? '#f59e0b' : '#22c55e'}
          transparent
          opacity={0.38}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Carried Mobile Inventory Pod with Pick Totes */}
      {carryingPod && (
        <group position={[0, 0, 0.3]}>
          {/* Pod Steel Frame Corners */}
          {[
            [-0.42, -0.34],
            [0.42, -0.34],
            [-0.42, 0.34],
            [0.42, 0.34]
          ].map(([px, py], i) => (
            <mesh key={`post-${i}`} position={[px, py, 0.72]} castShadow>
              <boxGeometry args={[0.04, 0.04, 1.44]} />
              <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.4} />
            </mesh>
          ))}
          {/* 3 Shelf Decks + Colored Pick Totes */}
          {[0.18, 0.64, 1.1].map((sz, lvl) => (
            <group key={`lvl-${lvl}`} position={[0, 0, sz]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.88, 0.72, 0.03]} />
                <meshStandardMaterial color="#1e293b" metalness={0.5} />
              </mesh>
              <mesh position={[0, -0.17, 0.16]} castShadow>
                <boxGeometry args={[0.72, 0.28, 0.28]} />
                <meshStandardMaterial color={lvl % 2 === 0 ? '#2563eb' : '#10b981'} roughness={0.6} />
              </mesh>
              <mesh position={[0, 0.17, 0.16]} castShadow>
                <boxGeometry args={[0.72, 0.28, 0.28]} />
                <meshStandardMaterial color={lvl === 1 ? '#f59e0b' : '#0ea5e9'} roughness={0.6} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  )
}

export default function AmrFleet({
  simSpeed = 1,
  eStop = false,
  doorOpen = false,
  fullPalletActive = false
}) {
  const routes = useMemo(
    () => [
      // 2 Hero G2P Station-Servicing AMRs entering rear of 9ft cage
      {
        id: 'amr-hero-1',
        waypoints: [
          [0, 0.25],
          [0, 3.0],
          [2.1, 4.5],
          [2.1, 13.5],
          [-2.1, 13.5],
          [-2.1, 4.5],
          [0, 3.0]
        ],
        initialOffset: 0.0,
        speed: 0.032,
        carryingPod: true,
        isHeroStation: true
      },
      {
        id: 'amr-hero-2',
        waypoints: [
          [0, 0.25],
          [0, 3.0],
          [2.1, 4.5],
          [2.1, 13.5],
          [-2.1, 13.5],
          [-2.1, 4.5],
          [0, 3.0]
        ],
        initialOffset: 0.5,
        speed: 0.032,
        carryingPod: true,
        isHeroStation: true
      },
      // 5 Field-Cruising Highway AMRs
      {
        id: 'amr-field-1',
        waypoints: [
          [-1.3, 6.0],
          [-1.3, 36.0],
          [-13.2, 36.0],
          [-13.2, 6.0]
        ],
        initialOffset: 0.12,
        speed: 0.028,
        carryingPod: true
      },
      {
        id: 'amr-field-2',
        waypoints: [
          [1.3, 36.0],
          [1.3, 6.0],
          [13.2, 6.0],
          [13.2, 36.0]
        ],
        initialOffset: 0.38,
        speed: 0.026,
        carryingPod: true
      },
      {
        id: 'amr-field-3',
        waypoints: [
          [-25.5, 5.0],
          [-25.5, 37.5],
          [-16.8, 37.5],
          [-16.8, 5.0]
        ],
        initialOffset: 0.65,
        speed: 0.03,
        carryingPod: false
      },
      {
        id: 'amr-field-4',
        waypoints: [
          [16.8, 5.0],
          [16.8, 37.5],
          [25.5, 37.5],
          [25.5, 5.0]
        ],
        initialOffset: 0.22,
        speed: 0.031,
        carryingPod: true
      },
      {
        id: 'amr-field-5',
        waypoints: [
          [-6.4, 5.5],
          [6.4, 5.5],
          [6.4, 25.5],
          [-6.4, 25.5]
        ],
        initialOffset: 0.78,
        speed: 0.025,
        carryingPod: false
      }
    ],
    []
  )

  return (
    <group>
      {routes.map((r) => (
        <AmrUnit
          key={r.id}
          waypoints={r.waypoints}
          initialOffset={r.initialOffset}
          speed={r.speed}
          carryingPod={r.carryingPod}
          isHeroStation={r.isHeroStation}
          simSpeed={simSpeed}
          eStop={eStop}
          doorOpen={doorOpen}
          fullPalletActive={fullPalletActive}
        />
      ))}
    </group>
  )
}
