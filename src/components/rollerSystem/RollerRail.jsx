import React, { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

export default function RollerRail({ position, dim }) {
  const { railWidth, railHeight, setLength, basePlateThick, rollerPitch, rollerDia, rollerWidth } = dim

  const rollersRef = useRef()
  const axlesRef = useRef()
  const boltsRef = useRef()

  const baseWidth = 0.1
  const numRollers = Math.floor(setLength / rollerPitch)
  const rollerZ = railHeight + rollerDia / 2 + 0.005

  const boltSpacing = 0.3048
  const numBoltRows = Math.floor(setLength / boltSpacing) + 1
  const totalBolts = numBoltRows * 2

  const { rollerMatrices, axleMatrices, boltMatrices } = useMemo(() => {
    const dummy = new THREE.Object3D()
    const rMats = []
    const aMats = []
    const bMats = []

    for (let i = 0; i < numRollers; i++) {
      const yPos = (i + 0.5) * rollerPitch
      dummy.position.set(0, yPos, rollerZ)
      dummy.rotation.set(0, Math.PI / 2, 0)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      rMats.push(dummy.matrix.clone())
      aMats.push(dummy.matrix.clone())
    }

    for (let i = 0; i < numBoltRows; i++) {
      const yPos = i * boltSpacing
      for (const side of [-1, 1]) {
        dummy.position.set(side * (baseWidth / 2 - 0.015), yPos, basePlateThick + 0.004)
        dummy.rotation.set(Math.PI / 2, 0, 0)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        bMats.push(dummy.matrix.clone())
      }
    }

    return { rollerMatrices: rMats, axleMatrices: aMats, boltMatrices: bMats }
  }, [basePlateThick, baseWidth, boltSpacing, numBoltRows, numRollers, rollerPitch, rollerZ])

  useLayoutEffect(() => {
    if (rollersRef.current) {
      rollerMatrices.forEach((m, i) => rollersRef.current.setMatrixAt(i, m))
      rollersRef.current.instanceMatrix.needsUpdate = true
    }
    if (axlesRef.current) {
      axleMatrices.forEach((m, i) => axlesRef.current.setMatrixAt(i, m))
      axlesRef.current.instanceMatrix.needsUpdate = true
    }
    if (boltsRef.current) {
      boltMatrices.forEach((m, i) => boltsRef.current.setMatrixAt(i, m))
      boltsRef.current.instanceMatrix.needsUpdate = true
    }
  }, [rollerMatrices, axleMatrices, boltMatrices])

  return (
    <group position={position}>
      {/* Floor Base Plate */}
      <mesh position={[0, setLength / 2, basePlateThick / 2]} castShadow receiveShadow>
        <boxGeometry args={[baseWidth, setLength, basePlateThick]} />
        <meshStandardMaterial color="#334155" roughness={0.65} metalness={0.5} />
      </mesh>

      {/* Galvanized Steel Rail Channel */}
      <mesh position={[0, setLength / 2, basePlateThick + railHeight / 2]} castShadow receiveShadow>
        <boxGeometry args={[railWidth, setLength, railHeight]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* End Bracket Plates */}
      <mesh position={[0, 0.02, basePlateThick + railHeight / 2]} castShadow>
        <boxGeometry args={[railWidth + 0.02, 0.04, railHeight - 0.02]} />
        <meshStandardMaterial color="#334155" metalness={0.5} />
      </mesh>
      <mesh position={[0, setLength - 0.02, basePlateThick + railHeight / 2]} castShadow>
        <boxGeometry args={[railWidth + 0.02, 0.04, railHeight - 0.02]} />
        <meshStandardMaterial color="#334155" metalness={0.5} />
      </mesh>

      {/* Instanced Rubber Rollers */}
      <instancedMesh ref={rollersRef} args={[null, null, numRollers]} castShadow receiveShadow>
        <cylinderGeometry args={[rollerDia / 2, rollerDia / 2, rollerWidth, 16]} />
        <meshStandardMaterial color="#18181b" roughness={0.75} />
      </instancedMesh>

      {/* Instanced Steel Axle Pins */}
      <instancedMesh ref={axlesRef} args={[null, null, numRollers]}>
        <cylinderGeometry args={[0.004, 0.004, railWidth + 0.01, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </instancedMesh>

      {/* Instanced Floor Anchor Bolts */}
      <instancedMesh ref={boltsRef} args={[null, null, totalBolts]}>
        <cylinderGeometry args={[0.008, 0.008, 0.015, 6]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
      </instancedMesh>
    </group>
  )
}
