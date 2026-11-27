import React, { useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Grid, Environment, GizmoHelper, GizmoViewport } from '@react-three/drei'
import * as THREE from 'three'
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
import AmrFleet from './components/AmrFleet'
import FullPalletSimulation from './components/FullPalletSimulation'
import StationCartonTransfer from './components/StationCartonTransfer'
import CameraRig, { CAMERA_PRESETS } from './components/CameraRig'
import HudOverlay from './components/HudOverlay'
import { useSimulation } from './simulation/useSimulation'
import { getConcreteFloorTexture } from './utils/textures'

// Main configuration dimensions (meters)
export const DIM = {
  height: 2.7432,
  width: 3.0,
  depth: 2.2,
  mainPost: 0.1,
  secFrame: 0.05,
  frontOpenW: 1.6,
  frontOpenH: 2.2,
  sideOpenW: 1.3,
  sideOpenH: 2.2,
  basePlateSize: 0.25,
  basePlateThick: 0.012,
  doorFrame: 0.05,
  meshThick: 0.01,
  cylBodyDia: 0.05,
  cylRodDia: 0.025,
  cylLength: 0.9
}

export default function App() {
  const sim = useSimulation()
  const initialPreset = useMemo(() => {
    if (typeof window === 'undefined') return CAMERA_PRESETS[0]
    const pid = new URLSearchParams(window.location.search).get('preset')
    return CAMERA_PRESETS.find((p) => p.id === pid) || CAMERA_PRESETS[0]
  }, [])

  const [activePreset, setActivePreset] = useState(initialPreset.id)
  const [presetNonce, setPresetNonce] = useState(0)

  const concreteTexture = useMemo(() => getConcreteFloorTexture(), [])

  const selectPreset = (presetId) => {
    setActivePreset(presetId)
    setPresetNonce((n) => n + 1)
  }

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return

      if (e.code === 'Space') {
        e.preventDefault()
        sim.setSimRunning((r) => !r)
      } else if (e.key === 'd' || e.key === 'D') {
        sim.toggleDoor()
      } else if (e.key === 'f' || e.key === 'F') {
        if (sim.fppStage !== 'INACTIVE') sim.cancelFullPalletPick()
        else sim.startFullPalletPick()
      } else if (e.key === 'e' || e.key === 'E') {
        sim.toggleEStop()
      } else if (e.key === 'l' || e.key === 'L') {
        sim.toggleLighting()
      } else if (e.key === 'h' || e.key === 'H') {
        sim.setHudVisible((v) => !v)
      } else {
        const matched = CAMERA_PRESETS.find((p) => p.key === e.key)
        if (matched) {
          selectPreset(matched.id)
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [sim])

  const bgColor =
    sim.lightMode === 'on' ? '#cbd5e1' : sim.lightMode === 'dim' ? '#070b14' : '#020408'

  return (
    <>
      <HudOverlay
        sim={sim}
        activePreset={activePreset}
        onSelectPreset={selectPreset}
      />

      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05
        }}
        camera={{ position: initialPreset.pos, fov: 46 }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, 32, 95]} />

        {/* Warehouse Lighting */}
        <ambientLight
          intensity={sim.lightMode === 'on' ? 0.55 : sim.lightMode === 'dim' ? 0.08 : 0.0}
        />
        <directionalLight
          position={[10, 14, 10]}
          intensity={sim.lightMode === 'on' ? 1.55 : sim.lightMode === 'dim' ? 0.22 : 0.0}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0004}
          shadow-camera-near={1}
          shadow-camera-far={55}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={14}
          shadow-camera-bottom={-14}
        />
        <directionalLight
          position={[-8, 7, -10]}
          intensity={sim.lightMode === 'on' ? 0.7 : sim.lightMode === 'dim' ? 0.1 : 0.0}
        />

        {sim.lightMode !== 'off' && (
          <React.Suspense fallback={null}>
            <Environment
              preset="warehouse"
              environmentIntensity={sim.lightMode === 'on' ? 0.75 : 0.15}
            />
          </React.Suspense>
        )}

        {/* Scene Objects - Rotate -90 on X to convert Z-up CAD space to Y-up */}
        <group position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          {/* Textured Concrete Warehouse Floor */}
          <mesh position={[0, 0, -0.01]} receiveShadow>
            <planeGeometry args={[120, 120]} />
            <meshStandardMaterial
              map={concreteTexture}
              color={sim.lightMode === 'on' ? '#d1d5db' : '#475569'}
              roughness={0.85}
            />
          </mesh>

          <CageFrame dim={DIM} />
          <HydraulicDoor
            dim={DIM}
            isOpen={sim.doorOpen}
            eStop={sim.eStop}
            showLabels={sim.showLabels}
          />
          <MeshPanels dim={DIM} transparent={sim.transparentMesh} />
          <SafetyDetails
            dim={DIM}
            doorOpen={sim.doorOpen}
            isWrongSku={sim.isWrongSku}
            eStop={sim.eStop}
            onToggleEStop={sim.toggleEStop}
          />
          {sim.showLabels && <Labels dim={DIM} />}

          <CartonFlowBed isUp={sim.cartonFlowUp} eStop={sim.eStop} />

          {sim.showProjectors && (
            <ProjectorBeams
              projectedLane={sim.projectedLane}
              projectedSlot={sim.projectedLane !== null ? sim.currentTask?.slot || null : null}
              pickPhase={sim.pickPhase}
              isWrongSku={sim.isWrongSku}
              eStop={sim.eStop}
            />
          )}

          <OperatorMonitors
            laneOrders={sim.laneOrders}
            activeLane={sim.activeLane}
            pickPhase={sim.pickPhase}
            currentTask={sim.currentTask}
            projectedLane={sim.projectedLane}
            fppStage={sim.fppStage}
            fppOrder={sim.fppOrder}
            isWrongSku={sim.isWrongSku}
            eStop={sim.eStop}
            doorOpen={sim.doorOpen}
            kpis={sim.kpis}
            lastPickAt={sim.lastPickAt}
          />

          <AutomationField showPods={sim.showAmrField} />
          {sim.showAmrField && (
            <AmrFleet
              simSpeed={sim.simSpeed}
              eStop={sim.eStop}
              doorOpen={sim.doorOpen}
              fullPalletActive={sim.fppStage !== 'INACTIVE'}
            />
          )}

          <FullPalletSimulation
            fppStage={sim.fppStage}
            fppStageStartedAt={sim.fppStageStartedAt}
            fppStageDuration={sim.fppStageDuration}
            fppOrder={sim.fppOrder}
            eStop={sim.eStop}
          />

          <StationCartonTransfer
            pickPhase={sim.pickPhase}
            currentTask={sim.currentTask}
            isWrongSku={sim.isWrongSku}
            showProjectors={sim.showProjectors}
          />

          <RollerSystem
            position={[-4.5544, -4.6, 0]}
            showLabels={sim.showLabels}
            showPallets={sim.showPallets}
            transparentPallets={sim.transparentPallets}
            isWrongSku={sim.isWrongSku}
            eStop={sim.eStop}
            showProjectors={sim.showProjectors}
            projectedLane={sim.projectedLane}
            currentTask={sim.currentTask}
            lastPlacedConfirm={sim.lastPlacedConfirm}
            laneOrders={sim.laneOrders}
            dispatchingLanes={sim.dispatchingLanes}
          />
        </group>

        <Grid
          position={[0, 0.002, 0]}
          args={[16, 16]}
          cellSize={0.5}
          cellThickness={0.8}
          cellColor="#64748b"
          sectionSize={1}
          sectionThickness={1.2}
          sectionColor="#94a3b8"
          fadeDistance={24}
          fadeStrength={1}
        />

        <CameraRig
          activePreset={activePreset}
          presetNonce={presetNonce}
          initialTarget={initialPreset.target}
          onManualOrbit={() => setActivePreset(null)}
        />

        <GizmoHelper alignment="bottom-left" margin={[70, 88]}>
          <GizmoViewport axisColors={['#ef4444', '#22c55e', '#38bdf8']} labelColor="white" />
        </GizmoHelper>
      </Canvas>
    </>
  )
}
