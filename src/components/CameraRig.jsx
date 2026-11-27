import React, { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

export const CAMERA_PRESETS = [
  {
    id: 'overview',
    key: '1',
    label: 'Overview',
    pos: [8.8, 6.2, 9.6],
    target: [0, 1.2, 0.5]
  },
  {
    id: 'operator',
    key: '2',
    label: 'Operator',
    pos: [0.0, 2.0, 6.6],
    target: [0, 1.3, -0.5]
  },
  {
    id: 'blueprint',
    key: '3',
    label: 'Blueprint',
    pos: [0.0, 13.5, 2.2],
    target: [0, 0, 1.8]
  },
  {
    id: 'robotics',
    key: '4',
    label: 'AMR Field',
    pos: [7.5, 5.2, -9.5],
    target: [0, 1.0, -3.5]
  },
  {
    id: 'door',
    key: '5',
    label: 'Hydraulics',
    pos: [1.85, 2.35, 3.45],
    target: [0, 1.35, 1.1]
  },
  {
    id: 'pallet',
    key: '6',
    label: 'AR Pallet',
    pos: [-2.65, 2.15, 6.05],
    target: [-1.735, 0.55, 3.69]
  }
]

export default function CameraRig({ activePreset, presetNonce, initialTarget = [0, 1.2, 0.5], onManualOrbit }) {
  const controlsRef = useRef()
  const { camera } = useThree()

  const animatingRef = useRef(false)
  const mountedRef = useRef(false)
  const targetPosVec = useRef(new THREE.Vector3(8.8, 6.2, 9.6))
  const targetLookVec = useRef(new THREE.Vector3(...initialTarget))

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      return
    }
    const preset = CAMERA_PRESETS.find((p) => p.id === activePreset)
    if (!preset) return
    targetPosVec.current.set(...preset.pos)
    targetLookVec.current.set(...preset.target)
    animatingRef.current = true
  }, [activePreset, presetNonce])

  useFrame((_, delta) => {
    if (!animatingRef.current || !controlsRef.current) return
    const alpha = Math.min(1, 5.5 * delta)
    camera.position.lerp(targetPosVec.current, alpha)
    controlsRef.current.target.lerp(targetLookVec.current, alpha)
    controlsRef.current.update()

    if (
      camera.position.distanceTo(targetPosVec.current) < 0.03 &&
      controlsRef.current.target.distanceTo(targetLookVec.current) < 0.03
    ) {
      animatingRef.current = false
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={initialTarget}
      minDistance={1.8}
      maxDistance={52}
      minPolarAngle={0.05}
      maxPolarAngle={Math.PI / 2 - 0.02}
      onStart={() => {
        animatingRef.current = false
        onManualOrbit?.()
      }}
    />
  )
}
