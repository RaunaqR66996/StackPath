import React, { useRef, useState } from 'react'
import { LANE_CONFIG } from '../simulation/orderManifest'
import { CAMERA_PRESETS } from './CameraRig'

export default function HudOverlay({
  sim,
  activePreset,
  onSelectPreset
}) {
  const [drawerOpen, setDrawerOpen] = useState(true)
  const [activeTab, setActiveTab] = useState('orders') // 'orders' | 'station'
  const [expandedOrderId, setExpandedOrderId] = useState('7417606')
  const fileInputRef = useRef(null)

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
    orders,
    laneOrders,
    activeLane,
    setActiveLane,
    pickPhase,
    currentTask,
    projectedLane,
    dispatchingLanes,
    fppStage,
    fppOrder,
    fullPalletsPicked,
    kpis,
    systemStatus,
    events,
    pickNextBox,
    confirmPlacement,
    dispatchLane,
    restartWave,
    loadCsvOrders,
    startFullPalletPick,
    cancelFullPalletPick,
    toggleEStop,
    triggerWrongSku,
    toggleDoor,
    toggleCartonFlow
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
  const activeTaskOrder = currentTask
    ? orders.find((o) => o.orderId === currentTask.orderId)
    : laneOrders[activeLane] || orders.find((o) => o.status === 'ACTIVE')

  const activeSlot =
    currentTask?.slot ||
    (activeTaskOrder ? activeTaskOrder.slots[activeTaskOrder.placedCount] : null)

  const highlightedOrderId = currentTask?.orderId || expandedOrderId

  return (
    <div className="hud-root">
      {/* Top-Left WMS Header & Pick-to-Projector Stepper */}
      <div className="hud-header-stack">
        <div className="hud-header glass-card">
          <div className="brand-row">
            <div className="brand-title">
              <span className="brand-dot" />
              <span>STACKPATH</span>
              <span className="brand-sub">WMS WAVE #01</span>
            </div>
            <span className={`status-pill ${systemStatus.tone}`}>
              {systemStatus.label}
            </span>
          </div>

          <div className="kpi-grid">
            <div className="kpi-cell">
              <span className="kpi-label">ORDERS</span>
              <span className="kpi-value">{kpis.completedOrdersCount}/{kpis.totalOrdersCount}</span>
            </div>
            <div className="kpi-cell">
              <span className="kpi-label">CARTONS</span>
              <span className="kpi-value">{kpis.totalPicks}</span>
            </div>
            <div className="kpi-cell">
              <span className="kpi-label">RATE</span>
              <span className="kpi-value">{kpis.picksPerHour} <small>PPH</small></span>
            </div>
            <div className="kpi-cell">
              <span className="kpi-label">LANE FILL</span>
              <span className="kpi-value">{kpis.avgFillPct}%</span>
            </div>
            <div className="kpi-cell">
              <span className="kpi-label">AMRs</span>
              <span className="kpi-value">{kpis.activeAmrCount}/7</span>
            </div>
          </div>
        </div>

        {/* Live Pick -> Scan -> AR Projector Strip (or Full Pallet Pick Stepper) */}
        {fppStage !== 'INACTIVE' ? (
          <div className="pick-stepper fpp glass-card">
            <div className="stepper-top">
              <span className="stepper-order">
                FULL PALLET #{fppOrder?.orderId} • {fppOrder?.customer}
              </span>
              <span className="stepper-sku">
                {fppOrder?.sku} • {fppOrder?.casesPerPallet} cs ({fppOrder?.totalWeightKg}kg)
              </span>
            </div>
            <div className="stepper-pills">
              <span className={`step-chip ${fppStage === 'FPP_AMR_DELIVERING' ? 'active' : 'done'}`}>
                1. AMR Delivery
              </span>
              <span className="step-arrow">→</span>
              <span
                className={`step-chip ${
                  fppStage === 'FPP_INTERLOCK_PREP'
                    ? 'active'
                    : fppStage !== 'FPP_AMR_DELIVERING'
                      ? 'done'
                      : ''
                }`}
              >
                2. Floor Bed Retract
              </span>
              <span className="step-arrow">→</span>
              <span
                className={`step-chip ${
                  fppStage === 'FPP_DOOR_OPENING'
                    ? 'active'
                    : fppStage === 'FPP_JACK_ENTERING' ||
                        fppStage === 'FPP_LIFTING_PALLET' ||
                        fppStage === 'FPP_EXTRACTING_PALLET' ||
                        fppStage === 'FPP_RESETTING_STATION'
                      ? 'done'
                      : ''
                }`}
              >
                3. Hydraulic Door
              </span>
              <span className="step-arrow">→</span>
              <span
                className={`step-chip ${
                  fppStage === 'FPP_JACK_ENTERING' || fppStage === 'FPP_LIFTING_PALLET'
                    ? 'active'
                    : fppStage === 'FPP_EXTRACTING_PALLET' || fppStage === 'FPP_RESETTING_STATION'
                      ? 'done'
                      : ''
                }`}
              >
                4. Jack Entry &amp; Lift
              </span>
              <span className="step-arrow">→</span>
              <span
                className={`step-chip ${
                  fppStage === 'FPP_EXTRACTING_PALLET' || fppStage === 'FPP_RESETTING_STATION'
                    ? 'lit'
                    : ''
                }`}
              >
                5. Extract &amp; Reset
              </span>
            </div>
          </div>
        ) : (
          <div className="pick-stepper glass-card">
            <div className="stepper-top">
              <span className="stepper-order">
                {activeTaskOrder ? `#${activeTaskOrder.orderId} • ${activeTaskOrder.customer}` : 'Wave Complete'}
              </span>
              {activeSlot && (
                <span className="stepper-sku">
                  {activeSlot.sku} • {activeSlot.label} mm ({activeSlot.weightKg}kg) [{activeSlot.lineUnitNum}/{activeSlot.lineQty}]
                </span>
              )}
            </div>
            <div className="stepper-pills">
              <span
                className={`step-chip ${
                  pickPhase === 'IDLE_AT_STATION' || pickPhase === 'PICKED_AT_STATION' ? 'active' : 'done'
                }`}
              >
                1. Pick &amp; Scan Box
              </span>
              <span className="step-arrow">→</span>
              <span
                className={`step-chip ${
                  pickPhase === 'PROJECTING_TARGET'
                    ? isWrongSku
                      ? 'error'
                      : 'lit'
                    : pickPhase === 'PLACING_ON_PALLET'
                      ? 'done'
                      : ''
                }`}
              >
                {projectedLane !== null && activeSlot
                  ? `2. Projector ON → L${projectedLane + 1} [${activeSlot.slotCode}]`
                  : '2. Projector Standby (OFF)'}
              </span>
              <span className="step-arrow">→</span>
              <span className={`step-chip ${pickPhase === 'PLACING_ON_PALLET' ? 'lit' : ''}`}>
                3. Place on Pallet
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Right Collapsible WMS Wave & Station Inspector */}
      <div className={`hud-drawer glass-card ${drawerOpen ? 'open' : 'collapsed'}`}>
        <div className="drawer-header">
          <div className="drawer-tabs">
            <button
              className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('orders')
                setDrawerOpen(true)
              }}
            >
              Orders ({orders.length})
            </button>
            <button
              className={`tab-btn ${activeTab === 'station' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('station')
                setDrawerOpen(true)
              }}
            >
              Station
            </button>
          </div>
          <button
            className="icon-btn"
            onClick={() => setDrawerOpen((v) => !v)}
            title={drawerOpen ? 'Collapse Panel' : 'Expand Panel'}
          >
            {drawerOpen ? '▾' : '▸'}
          </button>
        </div>

        {drawerOpen && activeTab === 'orders' && (
          <div className="drawer-body">
            <div className="section-label-row">
              <span className="section-label">HP OUTBOUND WAVE ({orders.length})</span>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const reader = new FileReader()
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        loadCsvOrders(reader.result)
                      }
                    }
                    reader.readAsText(file)
                    e.target.value = ''
                  }}
                />
                <button className="mini-link" onClick={() => fileInputRef.current?.click()}>
                  Load CSV
                </button>
                <button className="mini-link" onClick={restartWave}>Replay</button>
              </div>
            </div>

            <div className="order-wave-list">
              {orders.map((ord) => {
                const isExpanded = highlightedOrderId === ord.orderId
                const isCurrentPick = currentTask?.orderId === ord.orderId
                const pct = ord.totalQty > 0 ? Math.round((ord.placedCount / ord.totalQty) * 100) : 0
                const statusBadge =
                  ord.status === 'COMPLETED'
                    ? 'DONE ✓'
                    : ord.status === 'DISPATCHING'
                      ? 'SHIPPING'
                      : ord.laneIndex !== null
                        ? `LANE ${ord.laneIndex + 1}`
                        : 'QUEUED'

                return (
                  <div
                    key={ord.orderId}
                    className={`order-card ${ord.status.toLowerCase()} ${isCurrentPick ? 'picking' : ''}`}
                    onClick={() =>
                      setExpandedOrderId((prev) => (prev === ord.orderId ? null : ord.orderId))
                    }
                  >
                    <div className="order-card-head">
                      <div className="order-id-wrap">
                        <span className="order-id">#{ord.orderId}</span>
                        <span className="prio-tag standard">{ord.priority}</span>
                      </div>
                      <span className={`order-badge ${ord.status.toLowerCase()}`}>{statusBadge}</span>
                    </div>

                    <div className="order-cust-row">
                      <span className="order-cust">{ord.customer}</span>
                      <span className="order-cnt">
                        {ord.placedCount}/{ord.totalQty} cs ({ord.lines.length} SKUs)
                      </span>
                    </div>

                    <div className="lane-bar-bg">
                      <div
                        className={`lane-bar-fill ${ord.status === 'COMPLETED' ? 'done' : ''}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {isExpanded && (
                      <div className="order-lines">
                        {ord.lines.map((ln) => {
                          const lineDone = ln.pickedQty >= ln.qty
                          const isLineActive =
                            isCurrentPick && currentTask?.lineIndex === ln.lineIndex
                          return (
                            <div
                              key={ln.lineIndex}
                              className={`order-line-item ${lineDone ? 'done' : ''} ${
                                isLineActive ? 'active' : ''
                              }`}
                            >
                              <span className="ol-name" title={`${ln.name} (${ln.label} mm, ${ln.weightKg} kg)`}>
                                {lineDone ? '✓ ' : isLineActive ? '▸ ' : ''}
                                {ln.sku} • {ln.label}mm
                              </span>
                              <span className="ol-meta">
                                {ln.weightKg}kg • {ln.pickedQty}/{ln.qty}cs
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {drawerOpen && activeTab === 'station' && (
          <div className="drawer-body">
            <section className="drawer-section">
              <div className="section-label-row">
                <span className="section-label">FULL PALLET PICK (BULK LTL)</span>
                <span className="lane-meta">{fullPalletsPicked} extracted</span>
              </div>
              <button
                className={`hud-btn ${fppStage !== 'INACTIVE' ? 'amber' : ''}`}
                onClick={fppStage !== 'INACTIVE' ? cancelFullPalletPick : startFullPalletPick}
              >
                <span>
                  {fppStage !== 'INACTIVE'
                    ? `Cancel #${fppOrder?.orderId}`
                    : `Run #${fppOrder?.orderId} (${fppOrder?.sku})`}
                </span>
                <strong>{fppStage !== 'INACTIVE' ? 'ACTIVE' : 'START (F)'}</strong>
              </button>
            </section>

            <section className="drawer-section">
              <div className="section-label">ACTUATORS &amp; LIGHTING</div>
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

            <section className="drawer-section">
              <div className="section-label-row">
                <span className="section-label">4-LANE PALLET STATUS</span>
                <button className="mini-link" onClick={restartWave}>Reset Wave</button>
              </div>
              <div className="lane-list">
                {LANE_CONFIG.map((lane) => {
                  const ord = laneOrders[lane.index]
                  const count = ord?.placedCount || 0
                  const total = ord?.totalQty || 0
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0
                  const isLit = projectedLane === lane.index
                  const isDispatching = Boolean(dispatchingLanes[lane.index])

                  return (
                    <div
                      key={lane.index}
                      className={`lane-row ${lane.index === activeLane ? 'current' : ''}`}
                      onClick={() => setActiveLane(lane.index)}
                    >
                      <div className="lane-top">
                        <span className="lane-name">
                          L{lane.laneNumber} • {ord ? ord.orderId : 'IDLE'}
                        </span>
                        <span className="lane-meta">
                          {isDispatching
                            ? 'SHIPPING'
                            : ord
                              ? `${count}/${total} • ${kpis.laneWeights[lane.index]}kg`
                              : 'WAVE DONE'}
                        </span>
                      </div>
                      <div className="lane-bar-row">
                        <div className="lane-bar-bg">
                          <div
                            className={`lane-bar-fill ${isWrongSku && isLit ? 'error' : ''}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <button
                          className="mini-btn"
                          onClick={(e) => {
                            e.stopPropagation()
                            dispatchLane(lane.index)
                          }}
                          disabled={!ord || count === 0 || isDispatching}
                        >
                          Ship
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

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

            <section className="drawer-section">
              <div className="section-label">WMS TELEMETRY LOG</div>
              <div className="event-feed">
                {events.slice(0, 6).map((ev) => (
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

      {/* Bottom-Center WMS Control & Camera Dock */}
      <div className="hud-dock glass-card">
        <div className="dock-group">
          <button
            className={`dock-btn ${simRunning && !eStop ? 'active' : ''}`}
            onClick={() => setSimRunning(!simRunning)}
            title="Auto Run / Pause Simulation (Space)"
          >
            {simRunning ? '❚❚ Auto' : '▶ Auto'}
          </button>

          {pickPhase === 'WAVE_COMPLETE' ? (
            <button className="dock-btn active" onClick={restartWave}>
              ↻ Replay 10 Orders
            </button>
          ) : pickPhase === 'PROJECTING_TARGET' ? (
            <button
              className="dock-btn place-btn"
              onClick={confirmPlacement}
              disabled={eStop || isWrongSku || doorOpen}
              title="Place Picked Box onto Lit AR Target"
            >
              ② Place on Target
            </button>
          ) : (
            <button
              className="dock-btn"
              onClick={() => pickNextBox()}
              disabled={eStop || isWrongSku || doorOpen || pickPhase !== 'IDLE_AT_STATION'}
              title="Pick Next Box from Station & Light Up Projector"
            >
              ① Pick Box
            </button>
          )}

          <button className="dock-btn" onClick={cycleSpeed} title="Cycle Simulation Speed">
            {simSpeed}×
          </button>
          <button
            className={`dock-btn ${fppStage !== 'INACTIVE' ? 'active' : 'fpp-btn'}`}
            onClick={fppStage !== 'INACTIVE' ? cancelFullPalletPick : startFullPalletPick}
            disabled={eStop}
            title="Full Pallet Pick Sequence (F)"
          >
            {fppStage !== 'INACTIVE' ? '◼ Stop Full Pallet' : 'Full Pallet Pick'}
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
