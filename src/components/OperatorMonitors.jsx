import React from 'react'
import { Html } from '@react-three/drei'

// 3D Geometry-based HP Logo (4 slanted bars)
const HpLogo3D = ({ color = "#333", position, rotation, scale = 1 }) => {
  // HP logo is 4 bars slanted at about 20 degrees.
  const skew = -0.35 // roughly 20 degrees slant
  
  // Bar definitions: [xOffset, height, yOffset]
  // Total width roughly 1.0 unit. We'll scale it down when using it.
  const w = 0.15 // width of each bar
  const gap = 0.08
  
  const bars = [
    { id: 1, x: -0.4, h: 0.7, y: 0.15 },  // h ascender
    { id: 2, x: -0.15, h: 0.4, y: 0 },    // h right leg
    { id: 3, x: 0.1, h: 0.7, y: -0.15 },  // p descender
    { id: 4, x: 0.35, h: 0.4, y: 0 },     // p right leg
  ]
  
  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {bars.map(bar => (
        <mesh key={bar.id} position={[bar.x, bar.y, 0]} castShadow>
          <planeGeometry args={[w, bar.h]} />
          <meshStandardMaterial color={color} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

const DashboardUI = ({ side }) => (
  <div style={{
    width: '400px',
    height: '250px',
    backgroundColor: 'rgba(0, 15, 30, 0.85)',
    border: '4px solid #0ea5e9',
    borderRadius: '8px',
    color: '#0ea5e9',
    fontFamily: 'monospace',
    padding: '20px',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 0 20px rgba(14, 165, 233, 0.4) inset',
    backdropFilter: 'blur(4px)' // cool glass effect
  }}>
    <h2 style={{ margin: '0 0 10px 0', borderBottom: '2px solid #0ea5e9', paddingBottom: '10px', fontSize: '24px', display: 'flex', justifyContent: 'space-between' }}>
      <span>ZONE {side === 'left' ? 'A' : 'B'}</span>
      <span style={{ color: '#fff' }}>LANE {side === 'left' ? '1' : '4'}</span>
    </h2>
    <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ fontSize: '16px', opacity: 0.8, textTransform: 'uppercase' }}>Active Order</div>
        <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#fff', textShadow: '0 0 10px rgba(255,255,255,0.5)' }}>
          #ORD-882{side === 'left' ? '1' : '9'}
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: '16px', opacity: 0.8, textTransform: 'uppercase' }}>Status</div>
        <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981', textShadow: '0 0 10px rgba(16,185,129,0.5)' }}>
          READY
        </div>
      </div>
    </div>
    <div style={{ marginTop: 'auto', display: 'flex', gap: '10px' }}>
      <div style={{ flex: 1, height: '8px', backgroundColor: '#0ea5e9', boxShadow: '0 0 10px #0ea5e9' }}></div>
      <div style={{ flex: 1, height: '8px', backgroundColor: '#0ea5e9', opacity: 0.3 }}></div>
      <div style={{ flex: 1, height: '8px', backgroundColor: '#0ea5e9', opacity: 0.3 }}></div>
    </div>
  </div>
)

const MonitorUnit = ({ position, rotationZ, rotationX, side }) => {
  // 27-inch monitor physical dimensions
  const w = 0.61
  const h = 0.36
  const d = 0.04
  const aioBackDepth = 0.04
  
  return (
    <group position={position} rotation={[0, 0, rotationZ]}>
      {/* VESA Mount Base on the cage post (does not tilt) */}
      <mesh position={[0, -0.15, 0]} castShadow>
        <boxGeometry args={[0.08, 0.1, 0.08]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      
      {/* VESA Arm connecting to monitor */}
      <mesh position={[0, -(aioBackDepth + d/2 + 0.05)/2, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.1, 8]} />
        <meshStandardMaterial color="#aaa" metalness={0.8} />
      </mesh>

      {/* Tilt Group for the Monitor Casing */}
      <group rotation={[rotationX, 0, 0]}>
        {/* Main Silver Body */}
        <mesh castShadow>
          <boxGeometry args={[w, d, h]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.7} roughness={0.3} />
        </mesh>
        
        {/* Bulging back for AIO PC components */}
        <mesh position={[0, -d/2 - aioBackDepth/2, 0]} castShadow>
          <boxGeometry args={[w * 0.6, aioBackDepth, h * 0.6]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Lower Chin (Speaker grill area, typical of HP AIOs) */}
        <mesh position={[0, d/2 + 0.005, -h/2 + 0.025]} castShadow>
          <boxGeometry args={[w, 0.01, 0.05]} />
          <meshStandardMaterial color="#d1d5db" metalness={0.6} roughness={0.4} />
        </mesh>
        
        {/* HP Logo on the front chin (centered) */}
        <HpLogo3D 
          color="#333" 
          position={[0, d/2 + 0.0051, -h/2 + 0.025]} 
          rotation={[-Math.PI/2, 0, -0.35]} // Slant the bars using Z rotation
          scale={0.03}
        />

        {/* Large HP Logo on the back of the monitor (centered) */}
        <HpLogo3D 
          color="#888" 
          position={[0, -d/2 - aioBackDepth - 0.0001, 0]} 
          rotation={[Math.PI/2, Math.PI, -0.35]} // Flipped so it reads correctly from behind, slanted
          scale={0.15}
        />

        {/* Screen Bezel (Dark inner frame) */}
        <mesh position={[0, d/2 + 0.001, 0.025]} rotation={[-Math.PI/2, 0, 0]} castShadow>
          <planeGeometry args={[w - 0.01, h - 0.06]} />
          <meshStandardMaterial color="#111" roughness={0.5} />
        </mesh>

        {/* HTML UI Screen */}
        <Html 
          transform 
          position={[0, d/2 + 0.002, 0.025]} 
          rotation={[-Math.PI/2, 0, 0]} 
          scale={0.00135} 
          occlude 
        >
          <DashboardUI side={side} />
        </Html>
      </group>
    </group>
  )
}

const ZebraPrinter = ({ position, rotationZ }) => {
  return (
    <group position={position} rotation={[0, 0, rotationZ]}>
      {/* Mounting Arm to Post (towards -Y, connecting to the cage post) */}
      <mesh position={[0, -0.1, 0]} castShadow>
        <boxGeometry args={[0.04, 0.2, 0.04]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      
      {/* Shelf for the printer */}
      <mesh position={[0, 0.05, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.35, 0.02]} />
        <meshStandardMaterial color="#333" />
      </mesh>

      {/* Printer Body (Industrial Zebra ZT series style) */}
      <group position={[0, 0.05, -0.02]}>
        {/* Main Base */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.32, 0.25]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
        </mesh>
        
        {/* Top Cover (Slightly sloped back) */}
        <mesh position={[0, -0.05, 0.15]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.22, 0.05]} />
          <meshStandardMaterial color="#111" roughness={0.6} />
        </mesh>
        
        {/* Clear Media Window on the side */}
        <mesh position={[0.121, -0.05, 0.0]} castShadow>
          <boxGeometry args={[0.01, 0.15, 0.15]} />
          <meshStandardMaterial color="#222" transparent opacity={0.6} roughness={0.1} />
        </mesh>

        {/* Front Control Panel Area (Y = +0.16) */}
        <mesh position={[0, 0.16, 0.05]} rotation={[-0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.06, 0.1]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        
        {/* UI Screen on Printer */}
        <mesh position={[0.06, 0.175, 0.08]} rotation={[-0.3, 0, 0]}>
          <planeGeometry args={[0.06, 0.04]} />
          <meshBasicMaterial color="#0ea5e9" />
        </mesh>

        {/* Buttons */}
        <mesh position={[-0.04, 0.175, 0.08]} rotation={[-0.3, 0, 0]}>
          <circleGeometry args={[0.01, 8]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        
        {/* Label Exit Slot */}
        <mesh position={[0, 0.16, -0.1]} castShadow>
          <boxGeometry args={[0.15, 0.02, 0.05]} />
          <meshStandardMaterial color="#000" />
        </mesh>
        
        {/* Printed Label hanging down */}
        <mesh position={[0, 0.18, -0.15]} rotation={[-Math.PI/2 - 0.2, 0, 0]} castShadow>
          <planeGeometry args={[0.1, 0.15]} />
          <meshStandardMaterial color="#fff" />
        </mesh>
      </group>
    </group>
  )
}

const TaskLight = ({ position, rotationZ }) => (
  <group position={position} rotation={[0, 0, rotationZ]}>
    {/* Mount arm */}
    <mesh position={[0, -0.1, 0]}>
      <boxGeometry args={[0.02, 0.2, 0.02]} />
      <meshStandardMaterial color="#222" />
    </mesh>
    {/* LED Bar */}
    <mesh position={[0, 0, 0.05]} rotation={[0, 0, 0]}>
      <boxGeometry args={[0.6, 0.05, 0.05]} />
      <meshStandardMaterial color="#111" />
    </mesh>
    {/* The Light Emitting part */}
    <mesh position={[0, 0.026, 0.05]} rotation={[-Math.PI/2, 0, 0]}>
      <planeGeometry args={[0.55, 0.03]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
    {/* Actual Light Source */}
    <spotLight
      position={[0, 0, 0.05]}
      angle={0.8}
      penumbra={0.5}
      intensity={15}
      distance={3}
      color="#ffffff"
      castShadow
    />
  </group>
)

const PhysicalScanner = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    {/* Scanner Handle */}
    <mesh position={[0, 0, 0]} rotation={[0.4, 0, 0]} castShadow>
      <cylinderGeometry args={[0.015, 0.02, 0.12, 8]} />
      <meshStandardMaterial color="#222" roughness={0.8} />
    </mesh>
    {/* Scanner Head */}
    <mesh position={[0, -0.04, 0.06]} rotation={[-0.2, 0, 0]} castShadow>
      <boxGeometry args={[0.06, 0.1, 0.05]} />
      <meshStandardMaterial color="#fbbf24" roughness={0.5} />
    </mesh>
    {/* Lens */}
    <mesh position={[0, -0.091, 0.06]} rotation={[Math.PI/2, 0, 0]}>
      <planeGeometry args={[0.04, 0.03]} />
      <meshBasicMaterial color="#ef4444" />
    </mesh>
  </group>
)

const TrashBin = ({ position }) => (
  <group position={position}>
    {/* Main Bin Body */}
    <mesh position={[0, 0, 0.35]} rotation={[Math.PI/2, 0, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.25, 0.2, 0.7, 16]} />
      <meshStandardMaterial color="#3b82f6" roughness={0.7} />
    </mesh>
    {/* Bin Rim */}
    <mesh position={[0, 0, 0.7]} castShadow>
      {/* Torus naturally lies in XY plane, which is our floor */}
      <torusGeometry args={[0.25, 0.02, 8, 16]} />
      <meshStandardMaterial color="#1d4ed8" />
    </mesh>
    {/* Trash inside (cardboard pieces) */}
    <mesh position={[0, 0, 0.5]} rotation={[Math.PI/2, 0, 0]}>
      <cylinderGeometry args={[0.24, 0.2, 0.3, 16]} />
      <meshStandardMaterial color="#c2a476" roughness={1.0} />
    </mesh>
  </group>
)

export default function OperatorMonitors() {
  const zHeight = 1.5
  
  // Left Monitor: Front-Left post
  const m1Pos = [-1.6, -1.1, zHeight]
  const m1RotZ = Math.PI / 2 // Face left
  const m1RotX = -0.17 // Tilt down 10 degrees

  // Right Monitor: Front-Right post
  const m2Pos = [1.6, -1.1, zHeight]
  const m2RotZ = -Math.PI / 2 // Face right
  const m2RotX = -0.17 // Tilt down 10 degrees

  return (
    <group>
      {/* Task Lighting above monitors */}
      <TaskLight position={[-1.6, -1.1, zHeight + 0.4]} rotationZ={m1RotZ} />
      <TaskLight position={[1.6, -1.1, zHeight + 0.4]} rotationZ={m2RotZ} />

      {/* Monitors */}
      <MonitorUnit position={m1Pos} rotationZ={m1RotZ} rotationX={m1RotX} side="left" />
      <MonitorUnit position={m2Pos} rotationZ={m2RotZ} rotationX={m2RotX} side="right" />
      
      {/* Zebra Printers (mounted on the same posts, 40cm below the monitors) */}
      <ZebraPrinter position={[-1.6, -1.1, zHeight - 0.4]} rotationZ={m1RotZ} />
      <ZebraPrinter position={[1.6, -1.1, zHeight - 0.4]} rotationZ={m2RotZ} />

      {/* Physical Handheld Scanners resting on the printer shelves */}
      <PhysicalScanner position={[-1.6, -0.9, zHeight - 0.38]} rotation={[0, 0, -0.5]} />
      <PhysicalScanner position={[1.6, -0.9, zHeight - 0.38]} rotation={[0, 0, 0.5]} />

      {/* Industrial Trash / Dunnage Bins on the floor */}
      <TrashBin position={[-1.2, -1.5, 0]} />
      <TrashBin position={[1.2, -1.5, 0]} />
    </group>
  )
}
