import React, { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Grid, Environment, GizmoHelper, GizmoViewport } from '@react-three/drei'
import CageFrame from './components/CageFrame'
import HydraulicDoor from './components/HydraulicDoor'
import MeshPanels from './components/MeshPanels'
import SafetyDetails from './components/SafetyDetails'
import Labels from './components/Labels'
import RollerSystem from './components/rollerSystem/RollerSystem'
import CartonFlowBed from './components/CartonFlowBed'
import ProjectorBeams from './components/ProjectorBeams'
import OperatorMonitors from './components/OperatorMonitors'
import AutomationField from './components/AutomationField'

// Main configuration dimensions (meters)
export const DIM = {
  height: 2.7432,
  width: 3.000,
  depth: 2.200,
  mainPost: 0.100,
  secFrame: 0.050,
  frontOpenW: 1.600,
  frontOpenH: 2.200,
  sideOpenW: 1.300,
  sideOpenH: 2.200,
  basePlateSize: 0.250,
  basePlateThick: 0.012,
  doorFrame: 0.050,
  meshThick: 0.010,
  cylBodyDia: 0.050,
  cylRodDia: 0.025,
  cylLength: 0.900
}

export default function App() {
  const [showLabels, setShowLabels] = useState(false)
  const [doorOpen, setDoorOpen] = useState(false)
  const [transparentMesh, setTransparentMesh] = useState(true)
  
  // Roller System States
  const [showPallets, setShowPallets] = useState(true)
  const [transparentPallets, setTransparentPallets] = useState(false)

  // Carton Flow State
  const [cartonFlowUp, setCartonFlowUp] = useState(true)

  // Projectors State
  const [showProjectors, setShowProjectors] = useState(true)
  const [isWrongSku, setIsWrongSku] = useState(false) // New state for wrong SKU (red lasers)
  
  // Lighting State
  const [lightMode, setLightMode] = useState('on') // 'on', 'dim', 'off'

  const toggleLighting = () => {
    if (lightMode === 'on') setLightMode('dim')
    else if (lightMode === 'dim') setLightMode('off')
    else setLightMode('on')
  }

  return (
    <>
      <div className="ui-container">
        <div className="ui-panel">
          <div className="controls">
            <button 
              className={`control-btn ${lightMode === 'on' ? 'active' : ''}`}
              style={{ backgroundColor: lightMode === 'dim' ? '#fbbf24' : lightMode === 'off' ? '#111' : '', color: lightMode === 'off' ? 'white' : '' }}
              onClick={toggleLighting}
            >
              Atmosphere Lighting: {lightMode.toUpperCase()}
            </button>
            <button 
              className={`control-btn ${isWrongSku ? 'error' : 'active'}`}
              style={{ backgroundColor: isWrongSku ? '#ef4444' : '', color: isWrongSku ? 'white' : '' }}
              onClick={() => setIsWrongSku(!isWrongSku)}
            >
              Simulate Wrong SKU: {isWrongSku ? 'ACTIVE (Red)' : 'OFF (Green)'}
            </button>
            <button 
              className={`control-btn ${doorOpen ? 'active' : ''}`}
              onClick={() => setDoorOpen(!doorOpen)}
            >
              Toggle Front Door: {doorOpen ? 'OPEN (Pallet Mode)' : 'CLOSED (Pick Mode)'}
            </button>
            <button 
              className={`control-btn ${cartonFlowUp ? 'active' : ''}`}
              onClick={() => setCartonFlowUp(!cartonFlowUp)}
            >
              Carton Flow Bed: {cartonFlowUp ? 'UP (Active)' : 'RETRACTED (Floor)'}
            </button>
            <button 
              className={`control-btn ${showProjectors ? 'active' : ''}`}
              onClick={() => setShowProjectors(!showProjectors)}
            >
              Toggle Overhead Projectors
            </button>
            <button 
              className={`control-btn ${showLabels ? 'active' : ''}`}
              onClick={() => setShowLabels(!showLabels)}
            >
              Toggle Labels
            </button>
            <button 
              className={`control-btn ${transparentMesh ? 'active' : ''}`}
              onClick={() => setTransparentMesh(!transparentMesh)}
            >
              Toggle Mesh Transparency
            </button>
            <button 
              className={`control-btn ${showPallets ? 'active' : ''}`}
              onClick={() => setShowPallets(!showPallets)}
            >
              Toggle Pallets
            </button>
            <button 
              className={`control-btn ${transparentPallets ? 'active' : ''}`}
              onClick={() => setTransparentPallets(!transparentPallets)}
            >
              Toggle Transparent Pallets
            </button>
          </div>
        </div>
      </div>

      <Canvas camera={{ position: [10, 8, -12], fov: 50 }}>
        <color attach="background" args={[lightMode === 'on' ? '#f3f4f6' : lightMode === 'dim' ? '#050505' : '#000000']} />
        
        {/* Lighting */}
        <ambientLight intensity={lightMode === 'on' ? 0.8 : lightMode === 'dim' ? 0.05 : 0.0} />
        <directionalLight position={[5, 10, -8]} intensity={lightMode === 'on' ? 1.5 : lightMode === 'dim' ? 0.15 : 0.0} castShadow />
        <directionalLight position={[-5, 5, -5]} intensity={lightMode === 'on' ? 1.0 : lightMode === 'dim' ? 0.05 : 0.0} />
        
        {lightMode !== 'off' && (
          <Environment preset="warehouse" environmentIntensity={lightMode === 'on' ? 1.0 : 0.15} />
        )}

        {/* Scene Objects - Rotate -90 on X to convert Z-up to Y-up */}
        <group position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          {/* Concrete Warehouse Floor */}
          <mesh position={[0, 0, -0.01]} receiveShadow>
            <planeGeometry args={[100, 100]} />
            <meshStandardMaterial color="#9ca3af" roughness={0.8} />
          </mesh>

          <CageFrame dim={DIM} />
          <HydraulicDoor dim={DIM} isOpen={doorOpen} />
          <MeshPanels dim={DIM} transparent={transparentMesh} />
          <SafetyDetails dim={DIM} />
          {showLabels && <Labels dim={DIM} />}
          
          <CartonFlowBed isUp={cartonFlowUp} />
          
          {showProjectors && <ProjectorBeams isWrongSku={isWrongSku} />}
          
          {/* Operator Dashboard Monitors */}
          <OperatorMonitors />

          {/* 1-Acre Empty Automation Field extending out the back door */}
          <AutomationField />

          {/* Ground Grid Helper (as requested) */}
          {/* gridHelper natively lies in XZ. We rotate it by Math.PI/2 so it lies in Local XY (the ground) */}
          <gridHelper 
            args={[30, 30, '#fbbf24', '#555555']} 
            rotation={[Math.PI / 2, 0, 0]} 
            position={[0, 0, 0.001]} 
          />

          {/* New Roller System placed in front of the cage */}
          {/* Centered along X: -9.1088 / 2 = -4.5544 */}
          {/* Placed in front of Y=-1.1m with a 1.6m walking aisle by setting Y offset to -4.6m */}
          <RollerSystem 
            position={[-4.5544, -4.6, 0]} 
            showLabels={showLabels} 
            showPallets={showPallets}
            transparentPallets={transparentPallets}
            isWrongSku={isWrongSku}
          />
        </group>

        {/* Environment Helpers */}
        <Grid 
          position={[0, 0, 0]} 
          args={[15, 15]} 
          cellSize={0.5} 
          cellThickness={1} 
          cellColor="#555" 
          sectionSize={1} 
          sectionThickness={1.5} 
          sectionColor="#888" 
          fadeDistance={25} 
          fadeStrength={1} 
        />
        
        <OrbitControls makeDefault target={[0, 1.37, 0]} minPolarAngle={0} maxPolarAngle={Math.PI / 2 + 0.1} />
        
        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewport axisColors={['#ff3653', '#8adb00', '#2c8fdf']} labelColor="white" />
        </GizmoHelper>
      </Canvas>
    </>
  )
}
