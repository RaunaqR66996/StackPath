import React, { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Grid } from '@react-three/drei'
import { getFloorLaneTexture } from '../utils/textures'

export default function AutomationField({ showPods = true }) {
  const width = 100
  const depth = 40
  const height = 3

  const startY = 1.1
  const endY = startY + depth
  const leftX = -width / 2
  const rightX = width / 2
  const cageLeftX = -1.5
  const cageRightX = 1.5

  const laneTexture = useMemo(() => getFloorLaneTexture(), [])
  const podBasesRef = useRef()
  const podFramesRef = useRef()
  const totesBlueRef = useRef()
  const totesEmeraldRef = useRef()
  const totesAmberRef = useRef()

  const { podMatrices, blueTotes, emeraldTotes, amberTotes } = useMemo(() => {
    const dummy = new THREE.Object3D()
    const pMats = []
    const bMats = []
    const eMats = []
    const aMats = []

    const xCols = [-22, -18.5, -15, -11.5, -8, -4.8, 4.8, 8, 11.5, 15, 18.5, 22]
    const yRows = [8, 13, 18, 23, 28, 33]

    let idx = 0
    for (const x of xCols) {
      for (const y of yRows) {
        dummy.position.set(x, y, 0)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        pMats.push(dummy.matrix.clone())

        // 3 levels of totes on each pod
        for (let lvl = 0; lvl < 3; lvl++) {
          const tz = 0.42 + lvl * 0.48
          for (const tyOff of [-0.24, 0.24]) {
            dummy.position.set(x, y + tyOff, tz)
            dummy.updateMatrix()
            const bucket = (idx + lvl) % 3
            if (bucket === 0) bMats.push(dummy.matrix.clone())
            else if (bucket === 1) eMats.push(dummy.matrix.clone())
            else aMats.push(dummy.matrix.clone())
          }
        }
        idx++
      }
    }

    return {
      podMatrices: pMats,
      blueTotes: bMats,
      emeraldTotes: eMats,
      amberTotes: aMats
    }
  }, [])

  useLayoutEffect(() => {
    if (!showPods) return
    if (podBasesRef.current) {
      podMatrices.forEach((m, i) => podBasesRef.current.setMatrixAt(i, m))
      podBasesRef.current.instanceMatrix.needsUpdate = true
    }
    if (podFramesRef.current) {
      podMatrices.forEach((m, i) => podFramesRef.current.setMatrixAt(i, m))
      podFramesRef.current.instanceMatrix.needsUpdate = true
    }
    if (totesBlueRef.current) {
      blueTotes.forEach((m, i) => totesBlueRef.current.setMatrixAt(i, m))
      totesBlueRef.current.instanceMatrix.needsUpdate = true
    }
    if (totesEmeraldRef.current) {
      emeraldTotes.forEach((m, i) => totesEmeraldRef.current.setMatrixAt(i, m))
      totesEmeraldRef.current.instanceMatrix.needsUpdate = true
    }
    if (totesAmberRef.current) {
      amberTotes.forEach((m, i) => totesAmberRef.current.setMatrixAt(i, m))
      totesAmberRef.current.instanceMatrix.needsUpdate = true
    }
  }, [showPods, podMatrices, blueTotes, emeraldTotes, amberTotes])

  const FencePanel = ({ position, args }) => (
    <group position={position}>
      <mesh position={[0, 0, height / 2]}>
        <boxGeometry
          args={[
            args[0],
            args[1],
            args[2],
            Math.max(1, Math.floor(args[0] * 3)),
            Math.max(1, Math.floor(args[1] * 3)),
            Math.max(1, Math.floor(args[2] * 3))
          ]}
        />
        <meshStandardMaterial color="#fef08a" transparent opacity={0.65} roughness={0.8} wireframe />
      </mesh>
      <mesh position={[0, 0, height]}>
        <boxGeometry args={[args[0] === 0.05 ? 0.1 : args[0], args[1] === 0.05 ? 0.1 : args[1], 0.1]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[args[0] === 0.05 ? 0.1 : args[0], args[1] === 0.05 ? 0.1 : args[1], 0.1]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.55} />
      </mesh>
    </group>
  )

  return (
    <group>
      {/* 1-Acre Automation Field Floor */}
      <group position={[0, startY + depth / 2, 0]}>
        <mesh receiveShadow>
          <planeGeometry args={[width, depth]} />
          <meshStandardMaterial color="#141923" roughness={0.88} metalness={0.1} />
        </mesh>

        <Grid
          position={[0, 0, 0.008]}
          rotation={[Math.PI / 2, 0, 0]}
          args={[width, depth]}
          cellSize={1}
          cellThickness={1.0}
          cellColor="#334155"
          sectionSize={5}
          sectionThickness={1.6}
          sectionColor="#fbbf24"
          fadeDistance={58}
          fadeStrength={1.5}
        />
      </group>

      {/* Central AMR Express Highway into Rear Cage Entrance */}
      <mesh position={[0, 19.5, 0.012]} receiveShadow>
        <planeGeometry args={[3.2, 36.5]} />
        <meshStandardMaterial map={laneTexture} transparent opacity={0.85} roughness={0.75} />
      </mesh>

      {/* Rear Cage Staging Queue Zone */}
      <mesh position={[0, 2.85, 0.014]}>
        <ringGeometry args={[0.72, 0.8, 32]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.6} />
      </mesh>

      {/* Perimeter AMR Charging Docks */}
      {[-28, 28].map((cx, i) => (
        <group key={`dock-${i}`} position={[cx, 6.5, 0]}>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[2.4, 3.6]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 1.7, 0.55]} castShadow>
            <boxGeometry args={[1.4, 0.25, 1.1]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.56, 0.85]}>
            <planeGeometry args={[0.9, 0.14]} />
            <meshBasicMaterial color="#22c55e" />
          </mesh>
        </group>
      ))}

      {/* Instanced Storage Pod Matrix (72 Pods + 432 Totes) */}
      {showPods && (
        <group>
          <instancedMesh ref={podBasesRef} args={[null, null, podMatrices.length]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 1.05, 0.16]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.45} />
          </instancedMesh>
          <instancedMesh ref={podFramesRef} args={[null, null, podMatrices.length]} castShadow>
            <boxGeometry args={[1.02, 1.02, 1.75]} />
            <meshStandardMaterial color="#1e293b" wireframe transparent opacity={0.5} />
          </instancedMesh>
          <instancedMesh ref={totesBlueRef} args={[null, null, blueTotes.length]} castShadow>
            <boxGeometry args={[0.82, 0.42, 0.34]} />
            <meshStandardMaterial color="#2563eb" roughness={0.6} />
          </instancedMesh>
          <instancedMesh ref={totesEmeraldRef} args={[null, null, emeraldTotes.length]} castShadow>
            <boxGeometry args={[0.82, 0.42, 0.34]} />
            <meshStandardMaterial color="#10b981" roughness={0.6} />
          </instancedMesh>
          <instancedMesh ref={totesAmberRef} args={[null, null, amberTotes.length]} castShadow>
            <boxGeometry args={[0.82, 0.42, 0.34]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.6} />
          </instancedMesh>
        </group>
      )}

      {/* Overhead Warehouse High-Bay Trusses */}
      {[8, 16, 24, 32].map((ty, idx) => (
        <group key={`truss-${idx}`} position={[0, ty, 6.8]}>
          <mesh>
            <boxGeometry args={[56, 0.18, 0.25]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.4} />
          </mesh>
          {[-18, 0, 18].map((lx, j) => (
            <mesh key={j} position={[lx, 0, -0.16]}>
              <boxGeometry args={[1.4, 0.3, 0.08]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Perimeter Safety Fences */}
      <FencePanel position={[leftX, startY + depth / 2, 0]} args={[0.05, depth, height]} />
      <FencePanel position={[rightX, startY + depth / 2, 0]} args={[0.05, depth, height]} />
      <FencePanel position={[0, endY, 0]} args={[width, 0.05, height]} />
      <FencePanel
        position={[leftX + (cageLeftX - leftX) / 2, startY, 0]}
        args={[Math.abs(cageLeftX - leftX), 0.05, height]}
      />
      <FencePanel
        position={[cageRightX + (rightX - cageRightX) / 2, startY, 0]}
        args={[Math.abs(rightX - cageRightX), 0.05, height]}
      />
    </group>
  )
}
