import React, { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function CartonFlowBed({ isUp, eStop }) {
  const groupRef = useRef()
  const legsRef = useRef()
  const wheelsMeshRef = useRef()
  const axlesMeshRef = useRef()

  const length = 3.5
  const width = 0.8
  const sideRailHeight = 0.08
  const sideRailWidth = 0.04

  const numRows = Math.floor(length / 0.08)
  const numCols = 6
  const totalWheels = numRows * numCols
  const rowSpacing = length / numRows

  const { wheelMatrices, axleMatrices } = useMemo(() => {
    const dummy = new THREE.Object3D()
    const wMats = []
    const aMats = []

    for (let i = 0; i < numRows; i++) {
      const yPos = -length / 2 + (i + 0.5) * rowSpacing

      dummy.position.set(0, yPos, 0)
      dummy.rotation.set(0, 0, Math.PI / 2)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      aMats.push(dummy.matrix.clone())

      for (let j = 0; j < numCols; j++) {
        const xPos =
          -width / 2 +
          sideRailWidth +
          0.04 +
          j * ((width - sideRailWidth * 2 - 0.08) / (numCols - 1))
        dummy.position.set(xPos, yPos, 0)
        dummy.rotation.set(0, 0, Math.PI / 2)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        wMats.push(dummy.matrix.clone())
      }
    }
    return { wheelMatrices: wMats, axleMatrices: aMats }
  }, [length, numCols, numRows, rowSpacing, sideRailWidth, width])

  useLayoutEffect(() => {
    if (wheelsMeshRef.current) {
      wheelMatrices.forEach((m, i) => wheelsMeshRef.current.setMatrixAt(i, m))
      wheelsMeshRef.current.instanceMatrix.needsUpdate = true
    }
    if (axlesMeshRef.current) {
      axleMatrices.forEach((m, i) => axlesMeshRef.current.setMatrixAt(i, m))
      axlesMeshRef.current.instanceMatrix.needsUpdate = true
    }
  }, [wheelMatrices, axleMatrices])

  useFrame((_, delta) => {
    if (eStop) return
    // When retracted, sink flush into floor pit (-0.044) so pallet jack rolls freely over it
    const targetZ = isUp ? 0.75 : -0.044
    const targetLegScale = isUp ? 1 : 0.01

    if (groupRef.current) {
      groupRef.current.position.z += (targetZ - groupRef.current.position.z) * Math.min(1, 5.5 * delta)
    }
    if (legsRef.current) {
      legsRef.current.scale.z += (targetLegScale - legsRef.current.scale.z) * Math.min(1, 5.5 * delta)
    }
  })

  const legH = 0.75
  const legZ = legH / 2
  const insetX = width / 2 - 0.06
  const insetY = length / 2 - 0.2

  return (
    <group position={[0, -2.85, 0]}>
      {/* Floor Pit Recess Steel Trim */}
      <mesh position={[0, 0, 0.002]} receiveShadow>
        <planeGeometry args={[width + 0.14, length + 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} metalness={0.4} />
      </mesh>

      {/* Animated Carton Flow Bed */}
      <group ref={groupRef} position={[0, 0, isUp ? 0.75 : -0.044]}>
        {/* Left & Right Side Rails */}
        <mesh position={[-width / 2 + sideRailWidth / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[sideRailWidth, length, sideRailHeight]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.45} roughness={0.45} />
        </mesh>
        <mesh position={[width / 2 - sideRailWidth / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[sideRailWidth, length, sideRailHeight]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.45} roughness={0.45} />
        </mesh>

        {/* Safety Orange Guide Lip */}
        <mesh position={[-width / 2 + 0.01, 0, sideRailHeight / 2 + 0.006]}>
          <boxGeometry args={[0.015, length, 0.012]} />
          <meshStandardMaterial color="#ea580c" roughness={0.5} />
        </mesh>
        <mesh position={[width / 2 - 0.01, 0, sideRailHeight / 2 + 0.006]}>
          <boxGeometry args={[0.015, length, 0.012]} />
          <meshStandardMaterial color="#ea580c" roughness={0.5} />
        </mesh>

        {/* Instanced Rollers & Axles */}
        <instancedMesh ref={wheelsMeshRef} args={[null, null, totalWheels]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.02, 12]} />
          <meshStandardMaterial color="#18181b" roughness={0.55} />
        </instancedMesh>
        <instancedMesh ref={axlesMeshRef} args={[null, null, numRows]}>
          <cylinderGeometry args={[0.005, 0.005, width - sideRailWidth * 2, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
        </instancedMesh>

        {/* End Stop Plates */}
        <mesh position={[0, length / 2, 0]} castShadow>
          <boxGeometry args={[width, 0.025, sideRailHeight]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.4} roughness={0.5} />
        </mesh>
        <mesh position={[0, -length / 2, 0]} castShadow>
          <boxGeometry args={[width, 0.025, sideRailHeight]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.4} roughness={0.5} />
        </mesh>
      </group>

      {/* Retractable Telescoping Support Legs & Cross-Bracing */}
      <group ref={legsRef} scale={[1, 1, isUp ? 1 : 0.01]}>
        {[
          [-insetX, insetY],
          [insetX, insetY],
          [-insetX, -insetY],
          [insetX, -insetY]
        ].map(([x, y], i) => (
          <mesh key={`leg-${i}`} position={[x, y, legZ]} castShadow>
            <boxGeometry args={[0.045, 0.045, legH]} />
            <meshStandardMaterial color="#4b5563" metalness={0.5} roughness={0.5} />
          </mesh>
        ))}

        {/* Diagonal Scissor Cross-Braces */}
        {[-insetX, insetX].map((x, idx) => (
          <group key={`brace-${idx}`} position={[x, 0, legZ]}>
            <mesh rotation={[0.42, 0, 0]}>
              <boxGeometry args={[0.025, 1.4, 0.03]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.5} metalness={0.4} />
            </mesh>
            <mesh rotation={[-0.42, 0, 0]}>
              <boxGeometry args={[0.025, 1.4, 0.03]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.5} metalness={0.4} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
