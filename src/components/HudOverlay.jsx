import React, { useState } from 'react'
import { CARTONS_PER_PALLET, LANE_CONFIG } from '../simulation/palletPlan'
import { CAMERA_PRESETS } from './CameraRig'

export default function HudOverlay({
  sim,
  activePreset,
  onSelectPreset
}) {
  const [drawerOpen, setDrawerOpen] = useState(true)

  const {
    simRunning,
    setSimRunning,
    simSpeed,
    cycleSpeed,
    soundEnabled,
    setSoundEnabled,
    eStop,
    isWrongSku,
    doorOpen,
    cartonFlowUp,
    lightMode,
    toggleLighting,
    showProjectors,
    setShowProjectors,
    showLabels,
    setShowLabels,
    transparentMesh,
    setTransparentMesh,
    showPallets,
    setShowPallets,
    transparentPallets,
    setTransparentPallets,
    showAmrField,
    setShowAmrField,
    hudVisible,
    setHudVisible,
    placedCounts,
    activeLane,
    setActiveLane,
    dispatchingLanes,
    kpis,
    systemStatus,
    events,
    stepPick,
    dispatchLane,
    toggleEStop,
    triggerWrongSku,
    toggleDoor,
    toggleCartonFlow,
    resetAllPallets
  } = sim

  if (!hudVisible) {
    return (
      <button
        className="hud-restore-btn"
        onClick={() => setHudVisible(true)}
        title="Show HUD (H)"
      >
        Show HUD (H)
      </button>
    )
  }

  const lightLabel = lightMode === 'on' ? 'DAYLIGHT' : lightMode === 'dim' ? 'NIGHT SHIFT' : 'LASER ONLY'

  return (
    <div className="hud-root">
      {/* Top-Left Telemetry Header */}
      <div className="hud-header glass-card">
        <div className="brand-row">
          <div className="brand-title">
            <span className="brand-dot" />
            <span>STACKPATH</span>
            <span className="brand-sub">G2P DIGITAL TWIN</span>
          </div>
          <span className={`status-pill ${systemStatus.tone}`}>
            {systemStatus.label}
          </span>
        </div>

        <div className="kpi-grid">
          <div className="kpi-cell">
            <span className="kpi-label">THROUGHPUT</span>
            <span className="kpi-value">{kpis.picksPerHour} <small>PPH</small></span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">CARTONS</span>
            <span className="kpi-value">{kpis.totalPicks}</span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">AVG FILL</span>
            <span className="kpi-value">{kpis.avgFillPct}%</span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">PALLETS</span>
            <span className="kpi-value">{kpis.completedPallets}</span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">AMR FLEET</span>
            <span className="kpi-value">{kpis.activeAmrCount}/7</span>
          </div>
        </div>
      </div>

      {/* Right Collapsible Inspector Drawer */}
      <div className={`hud-drawer glass-card ${drawerOpen ? 'open' : 'collapsed'}`}>
        <div className="drawer-header">
          <span className="drawer-title">STATION INSPECTOR</span>
          <button
            className="icon-btn"
            onClick={() => setDrawerOpen((v) => !v)}
            title={drawerOpen ? 'Collapse Panel' : 'Expand Panel'}
          >
            {drawerOpen ? '▾' : '▸'}
          </button>
        </div>

        {drawerOpen && (
          <div className="drawer-body">
            {/* Station Actuators & Lighting */}
            <section className="drawer-section">
              <div className="section-label">ACTUATORS & LIGHTING</div>
              <div className="btn-stack">
                <button
                  className={`hud-btn ${lightMode === 'dim' ? 'amber' : lightMode === 'off' ? 'dark' : 'active'}`}
                  onClick={toggleLighting}
                >
                  <span>Lighting (L)</span>
                  <strong>{lightLabel}</strong>
                </button>
                <button
                  className={`hud-btn ${doorOpen ? 'amber' : ''}`}
                  onClick={toggleDoor}
                >
                  <span>Front Door (D)</span>
                  <strong>{doorOpen ? 'OPEN • PALLET' : 'CLOSED • PICK'}</strong>
                </button>
                <button
                  className={`hud-btn ${cartonFlowUp ? 'active' : ''}`}
                  onClick={toggleCartonFlow}
                  disabled={doorOpen}
                >
                  <span>Carton Flow Bed</span>
                  <strong>{cartonFlowUp ? 'UP • ACTIVE' : 'RETRACTED'}</strong>
                </button>
              </div>
            </section>

            {/* 4-Lane Pallet Matrix */}
            <section className="drawer-section">
              <div className="section-label-row">
                <span className="section-label">4-LANE PALLET MATRIX</span>
                <button className="mini-link" onClick={resetAllPallets}>Reset</button>
              </div>
              <div className="lane-list">
                {LANE_CONFIG.map((lane) => {
                  const count = placedCounts[lane.index] || 0
                  const pct = Math.round((count / CARTONS_PER_PALLET) * 100)
                  const isCurrent = lane.index === activeLane
                  const isDispatching = Boolean(dispatchingLanes[lane.index])
                  const layerNum = Math.min(3, Math.floor(count / 4) + 1)

                  return (
                    <div
                      key={lane.index}
                      className={`lane-row ${isCurrent ? 'current' : ''}`}
                      onClick={() => setActiveLane(lane.index)}
                    >
                      <div className="lane-top">
                        <span className="lane-name">
                          L{lane.laneNumber} • {kpis.activeOrders[lane.index]}
                        </span>
                        <span className="lane-meta">
                          {isDispatching
                            ? 'DISPATCHING'
                            : `${count}/${CARTONS_PER_PALLET} • ${kpis.laneWeights[lane.index]}kg • L${layerNum}`}
                        </span>
                      </div>
                      <div className="lane-bar-row">
                        <div className="lane-bar-bg">
                          <div
                            className={`lane-bar-fill ${isWrongSku && isCurrent ? 'error' : ''}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <button
                          className="mini-btn"
                          onClick={(e) => {
                            e.stopPropagation()
                            dispatchLane(lane.index)
                          }}
                          disabled={count === 0 || isDispatching}
                          title="Wrap & Dispatch Pallet"
                        >
                          Ship
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Display Layers */}
            <section className="drawer-section">
              <div className="section-label">VISUAL LAYERS</div>
              <div className="chip-grid">
                <button
                  className={`chip-btn ${showProjectors ? 'on' : ''}`}
                  onClick={() => setShowProjectors(!showProjectors)}
                >
                  AR Projectors
                </button>
                <button
                  className={`chip-btn ${showAmrField ? 'on' : ''}`}
                  onClick={() => setShowAmrField(!showAmrField)}
                >
                  AMR Fleet
                </button>
                <button
                  className={`chip-btn ${showLabels ? 'on' : ''}`}
                  onClick={() => setShowLabels(!showLabels)}
                >
                  CAD Labels
                </button>
                <button
                  className={`chip-btn ${transparentMesh ? 'on' : ''}`}
                  onClick={() => setTransparentMesh(!transparentMesh)}
                >
                  Clear Mesh
                </button>
                <button
                  className={`chip-btn ${showPallets ? 'on' : ''}`}
                  onClick={() => setShowPallets(!showPallets)}
                >
                  Pallets
                </button>
                <button
                  className={`chip-btn ${transparentPallets ? 'on' : ''}`}
                  onClick={() => setTransparentPallets(!transparentPallets)}
                >
                  X-Ray Pallet
                </button>
              </div>
            </section>

            {/* Live Station Event Log */}
            <section className="drawer-section">
              <div className="section-label">TELEMETRY LOG</div>
              <div className="event-feed">
                {events.slice(0, 5).map((ev) => (
                  <div key={ev.id} className={`event-item ${ev.level}`}>
                    <span className="ev-time">{ev.time}</span>
                    <span className="ev-lane">[{ev.lane}]</span>
                    <span className="ev-msg">{ev.message}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Bottom-Center Control & Camera Dock */}
      <div className="hud-dock glass-card">
        <div className="dock-group">
          <button
            className={`dock-btn ${simRunning && !eStop ? 'active' : ''}`}
            onClick={() => setSimRunning(!simRunning)}
            title="Play / Pause Simulation (Space)"
          >
            {simRunning ? '❚❚ Pause' : '▶ Play'}
          </button>
          <button
            className="dock-btn"
            onClick={() => stepPick()}
            disabled={eStop || isWrongSku || doorOpen}
            title="Execute Single Pick"
          >
            +1 Pick
          </button>
          <button className="dock-btn" onClick={cycleSpeed} title="Cycle Simulation Speed">
            {simSpeed}×
          </button>
        </div>

        <div className="dock-divider" />

        <div className="dock-group presets">
          {CAMERA_PRESETS.map((p) => (
            <button
              key={p.id}
              className={`dock-btn ${activePreset === p.id ? 'active' : ''}`}
              onClick={() => onSelectPreset(p.id)}
              title={`Camera: ${p.label} (${p.key})`}
            >
              <span className="preset-key">{p.key}</span> {p.label}
            </button>
          ))}
        </div>

        <div className="dock-divider" />

        <div className="dock-group">
          <button
            className={`dock-btn ${isWrongSku ? 'danger' : ''}`}
            onClick={triggerWrongSku}
            title="Simulate Wrong SKU Laser Fault"
          >
            {isWrongSku ? 'Clear SKU Fault' : 'Wrong SKU'}
          </button>
          <button
            className={`dock-btn estop ${eStop ? 'engaged' : ''}`}
            onClick={toggleEStop}
            title="Emergency Stop (E)"
          >
            {eStop ? 'RESET E-STOP' : 'E-STOP'}
          </button>
          <button
            className={`dock-btn icon-only ${soundEnabled ? 'active' : ''}`}
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
          >
            {soundEnabled ? '🔊' : '🔇'}
          </button>
          <button
            className="dock-btn icon-only"
            onClick={() => setHudVisible(false)}
            title="Hide HUD (H)"
          >
            👁
          </button>
        </div>
      </div>
    </div>
  )
}
