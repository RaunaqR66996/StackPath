import React from 'react'
import * as THREE from 'three'

const ProjectorBoom = ({ mountPoint, targetPoint, supportPoint, isWrongSku }) => {
  const start = new THREE.Vector3(...mountPoint)
  const target = new THREE.Vector3(targetPoint[0], targetPoint[1], mountPoint[2]) 
  const support = new THREE.Vector3(supportPoint[0], supportPoint[1], mountPoint[2])
  
  // Main boom from cage to target
  const distToTarget = start.distanceTo(target)
  const midPoint = start.clone().lerp(target, 0.5)
  const angle = Math.atan2(target.y - start.y, target.x - start.x)

  // Cross beam from support pillar to target
  const crossDist = support.distanceTo(target)
  const crossMid = support.clone().lerp(target, 0.5)
  const crossAngle = Math.atan2(target.y - support.y, target.x - support.x)

  const lightColor = isWrongSku ? "#ff1f1f" : "#39ff14"

  return (
    <group>
      {/* Main Horizontal Support beam (from cage to projector) */}
      <mesh position={midPoint} rotation={[0, 0, angle]} castShadow>
        <boxGeometry args={[distToTarget, 0.05, 0.1]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.7} metalness={0.4} />
      </mesh>

      {/* Cross Beam (from vertical pillar to projector) */}
      <mesh position={crossMid} rotation={[0, 0, crossAngle]} castShadow>
        <boxGeometry args={[crossDist, 0.05, 0.1]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.7} metalness={0.4} />
      </mesh>

      {/* Vertical Support Pillar (Floor to Boom, located safely at the side) */}
      <mesh position={[support.x, support.y, mountPoint[2] / 2]} castShadow receiveShadow>
        <boxGeometry args={[0.08, 0.08, mountPoint[2]]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.7} metalness={0.4} />
      </mesh>
      
      {/* Base plate for the vertical pillar */}
      <mesh position={[support.x, support.y, 0.01]} castShadow>
        <boxGeometry args={[0.2, 0.2, 0.02]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      
      {/* Mount plate at the cage */}
      <mesh position={start} castShadow>
        <boxGeometry args={[0.15, 0.15, 0.15]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      
      {/* Projector Fixture positioned exactly at the target point */}
      <group position={target}>
        <mesh position={[0, 0, -0.1]} rotation={[Math.PI/2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.12, 0.2, 16]} />
          <meshStandardMaterial color="#111" roughness={0.8} />
        </mesh>
        
        <mesh position={[0, 0, -0.201]}>
          <circleGeometry args={[0.07, 16]} />
          <meshBasicMaterial color={lightColor} />
        </mesh>

        <spotLight
          position={[0, 0, -0.2]}
          angle={0.4}
          penumbra={0.4}
          intensity={40}
          distance={10}
          color={lightColor}
          castShadow
        />

        {/* Volumetric Laser Beam (Neon Green or Red) - Rectangular Pyramid matching the pallet */}
        <group 
          position={[0, 0, -mountPoint[2] / 2]} 
          scale={[1.0 / 1.1313, 1.2 / 1.1313, 1]}
        >
          <mesh rotation={[Math.PI / 2, Math.PI / 4, 0]}>
            <cylinderGeometry args={[0.02, 0.8, mountPoint[2], 4, 1, true]} />
            <meshBasicMaterial 
              color={lightColor} 
              transparent 
              opacity={0.08} 
              depthWrite={false} 
              blending={THREE.AdditiveBlending} 
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>
    </group>
  )
}

export default function ProjectorBeams({ isWrongSku }) {
  const zHeight = 2.7432 + 0.05 // Mounted slightly above the top of the 9ft cage

  // Calculate target points (centers of the 4 pallets)
  const t1 = [-3.919, -0.160, 0]
  const t2 = [-1.735, -3.690, 0]
  const t3 = [1.735, -3.690, 0]
  const t4 = [3.919, -0.160, 0]

  // Safe support pillar locations (to the side of the pallets, entirely out of walkways and aisles)
  const s1 = [-3.919, 0.500]   // Back side of left pallet lane
  const s2 = [-2.400, -3.690]  // Left side of front-left pallet lane
  const s3 = [2.400, -3.690]   // Right side of front-right pallet lane
  const s4 = [3.919, 0.500]    // Back side of right pallet lane

  // Mount points on the cage top edges
  const m1 = [-1.5, -0.160, zHeight] // Left side
  const m2 = [-1.5, -1.1, zHeight]   // Front left corner
  const m3 = [1.5, -1.1, zHeight]    // Front right corner
  const m4 = [1.5, -0.160, zHeight]  // Right side

  return (
    <group>
      <ProjectorBoom mountPoint={m1} targetPoint={t1} supportPoint={s1} isWrongSku={isWrongSku} />
      <ProjectorBoom mountPoint={m2} targetPoint={t2} supportPoint={s2} isWrongSku={isWrongSku} />
      <ProjectorBoom mountPoint={m3} targetPoint={t3} supportPoint={s3} isWrongSku={isWrongSku} />
      <ProjectorBoom mountPoint={m4} targetPoint={t4} supportPoint={s4} isWrongSku={isWrongSku} />
    </group>
  )
}
