import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CARTONS_PER_PALLET, LANE_CONFIG, LANE_PLANS } from './palletPlan'
import {
  playFaultAlarm,
  playHydraulicWhoosh,
  playPalletDispatch,
  playScanBeep
} from '../utils/sound'

function formatTime() {
  const d = new Date()
  return d.toTimeString().slice(0, 8)
}

function getInitialQueryState() {
  if (typeof window === 'undefined') return {}
  const params = new URLSearchParams(window.location.search)
  const lightParam = params.get('light')
  const light = lightParam === 'on' || lightParam === 'dim' || lightParam === 'off' ? lightParam : 'on'
  const door = params.get('door') === 'open'
  const labels = params.get('labels') === '1' || params.get('labels') === 'true'
  const sku = params.get('sku') === 'wrong'
  const hud = !(params.get('hud') === '0' || params.get('hud') === 'false')
  const paused = params.get('paused') === '1' || params.get('paused') === 'true'
  return { light, door, labels, sku, hud, paused }
}

export function useSimulation() {
  const initial = useMemo(() => getInitialQueryState(), [])

  const [simRunning, setSimRunning] = useState(!initial.paused)
  const [simSpeed, setSimSpeed] = useState(1)
  const [soundEnabled, setSoundEnabled] = useState(false)

  // Safety & Actuators
  const [eStop, setEStop] = useState(false)
  const [isWrongSku, setIsWrongSku] = useState(Boolean(initial.sku))
  const [doorOpen, setDoorOpen] = useState(Boolean(initial.door))
  const [cartonFlowUp, setCartonFlowUp] = useState(!initial.door)

  // Visual Layers
  const [lightMode, setLightMode] = useState(initial.light || 'on') // 'on' | 'dim' | 'off'
  const [showProjectors, setShowProjectors] = useState(true)
  const [showLabels, setShowLabels] = useState(Boolean(initial.labels))
  const [transparentMesh, setTransparentMesh] = useState(true)
  const [showPallets, setShowPallets] = useState(true)
  const [transparentPallets, setTransparentPallets] = useState(false)
  const [showAmrField, setShowAmrField] = useState(true)
  const [hudVisible, setHudVisible] = useState(initial.hud !== undefined ? initial.hud : true)

  // Pallet & Pick State (mid-shift start for immediate 3D + AR depth)
  const [placedCounts, setPlacedCounts] = useState([4, 2, 3, 1])
  const [activeLane, setActiveLane] = useState(1)
  const [flyingCarton, setFlyingCarton] = useState(null)
  const [dispatchingLanes, setDispatchingLanes] = useState({})
  const [lastPickAt, setLastPickAt] = useState(0)

  // KPIs & Telemetry
  const [totalPicks, setTotalPicks] = useState(10)
  const [completedPallets, setCompletedPallets] = useState(3)
  const [wrongSkuCount, setWrongSkuCount] = useState(0)
  const [orderCounters, setOrderCounters] = useState([0, 0, 0, 0])
  const [events, setEvents] = useState([
    {
      id: 1,
      time: formatTime(),
      lane: 'SYS',
      message: 'StackPath Digital Twin initialized — 4 lanes active',
      level: 'info'
    },
    {
      id: 2,
      time: formatTime(),
      lane: 'AMR',
      message: '7 AMR units synced across 1-acre fulfillment grid',
      level: 'success'
    }
  ])

  const eventIdRef = useRef(3)
  const flyingRef = useRef(null)
  flyingRef.current = flyingCarton

  const pushEvent = useCallback((lane, message, level = 'info') => {
    const id = eventIdRef.current++
    setEvents((prev) => [{ id, time: formatTime(), lane, message, level }, ...prev].slice(0, 8))
  }, [])

  // Complete a lane dispatch after roll-out animation
  const dispatchLane = useCallback(
    (laneIndex) => {
      setDispatchingLanes((prev) => {
        if (prev[laneIndex]) return prev
        return { ...prev, [laneIndex]: { startedAt: performance.now(), progress: 0 } }
      })
      playPalletDispatch(soundEnabled)
      pushEvent(`L${laneIndex + 1}`, `Pallet #${LANE_CONFIG[laneIndex].baseOrderNum + orderCounters[laneIndex]} wrapped & dispatched`, 'success')

      const delay = Math.max(450, 1200 / simSpeed)
      setTimeout(() => {
        setPlacedCounts((prev) => {
          const next = [...prev]
          next[laneIndex] = 0
          return next
        })
        setOrderCounters((prev) => {
          const next = [...prev]
          next[laneIndex] += 4
          return next
        })
        setCompletedPallets((c) => c + 1)
        setDispatchingLanes((prev) => {
          const copy = { ...prev }
          delete copy[laneIndex]
          return copy
        })
      }, delay)
    },
    [orderCounters, pushEvent, simSpeed, soundEnabled]
  )

  const completeFlyingPick = useCallback(
    (laneIndex, slotIndex, slot) => {
      setFlyingCarton(null)
      setLastPickAt(Date.now())
      setTotalPicks((p) => p + 1)

      let shouldAutoDispatch = false
      setPlacedCounts((prev) => {
        const next = [...prev]
        const updated = Math.min(CARTONS_PER_PALLET, next[laneIndex] + 1)
        next[laneIndex] = updated
        if (updated >= CARTONS_PER_PALLET) {
          shouldAutoDispatch = true
        }
        return next
      })

      pushEvent(
        `L${laneIndex + 1}`,
        `Placed ${slot.sku} (${slot.label}) at Layer ${slot.layer + 1}`,
        'info'
      )

      if (shouldAutoDispatch) {
        setTimeout(() => dispatchLane(laneIndex), Math.max(300, 650 / simSpeed))
      }

      // Advance activeLane to next available non-full lane
      setActiveLane((curr) => {
        for (let step = 1; step <= 4; step++) {
          const cand = (laneIndex + step) % 4
          if (!dispatchingLanes[cand]) return cand
        }
        return (curr + 1) % 4
      })
    },
    [dispatchLane, dispatchingLanes, pushEvent, simSpeed]
  )

  const stepPick = useCallback(
    (targetLane = null) => {
      if (eStop || isWrongSku || doorOpen || flyingRef.current) return false

      // Find an eligible lane that isn't full or dispatching
      let chosen = targetLane !== null ? targetLane : activeLane
      if (placedCounts[chosen] >= CARTONS_PER_PALLET || dispatchingLanes[chosen]) {
        const fallback = placedCounts.findIndex(
          (count, idx) => count < CARTONS_PER_PALLET && !dispatchingLanes[idx]
        )
        if (fallback === -1) return false
        chosen = fallback
      }

      const slotIndex = placedCounts[chosen]
      const slot = LANE_PLANS[chosen][slotIndex]
      if (!slot) return false

      setActiveLane(chosen)
      playScanBeep(soundEnabled)

      const duration = Math.max(260, 820 / simSpeed)
      const pickJob = {
        id: Date.now() + Math.random(),
        laneIndex: chosen,
        slotIndex,
        slot,
        startTime: performance.now(),
        duration
      }
      setFlyingCarton(pickJob)

      setTimeout(() => {
        completeFlyingPick(chosen, slotIndex, slot)
      }, duration)

      return true
    },
    [
      activeLane,
      completeFlyingPick,
      dispatchingLanes,
      doorOpen,
      eStop,
      isWrongSku,
      placedCounts,
      simSpeed,
      soundEnabled
    ]
  )

  // Continuous automatic picking loop
  useEffect(() => {
    if (!simRunning || eStop || isWrongSku || doorOpen) return undefined
    const intervalMs = Math.max(500, 2150 / simSpeed)
    const timer = setInterval(() => {
      if (!flyingRef.current) {
        stepPick()
      }
    }, intervalMs)
    return () => clearInterval(timer)
  }, [simRunning, simSpeed, eStop, isWrongSku, doorOpen, stepPick])

  // Safety & Actuator handlers
  const toggleEStop = useCallback(() => {
    setEStop((prev) => {
      const next = !prev
      if (next) {
        playFaultAlarm(soundEnabled)
        pushEvent('SAFE', 'EMERGENCY STOP ENGAGED — All motion halted', 'error')
      } else {
        pushEvent('SAFE', 'E-Stop cleared — Station ready', 'success')
      }
      return next
    })
  }, [pushEvent, soundEnabled])

  const triggerWrongSku = useCallback(() => {
    setIsWrongSku((prev) => {
      const next = !prev
      if (next) {
        setWrongSkuCount((c) => c + 1)
        playFaultAlarm(soundEnabled)
        pushEvent(`L${activeLane + 1}`, 'Wrong SKU scanned — AR laser fault interlock', 'error')
      } else {
        pushEvent(`L${activeLane + 1}`, 'SKU verification cleared — Resuming pick', 'success')
      }
      return next
    })
  }, [activeLane, pushEvent, soundEnabled])

  const toggleDoor = useCallback(() => {
    if (eStop) {
      pushEvent('SAFE', 'Cannot actuate door while E-Stop is active', 'warn')
      return
    }
    setDoorOpen((prev) => {
      const next = !prev
      playHydraulicWhoosh(soundEnabled)
      if (next) {
        // Interlock: retract carton flow bed when front door opens for pallet mode
        setCartonFlowUp(false)
        pushEvent('DOOR', 'Front door OPEN (Pallet Mode) — Flow bed retracted', 'warn')
      } else {
        setCartonFlowUp(true)
        pushEvent('DOOR', 'Front door CLOSED (Pick Mode) — Flow bed raised', 'info')
      }
      return next
    })
  }, [eStop, pushEvent, soundEnabled])

  const toggleCartonFlow = useCallback(() => {
    if (eStop) {
      pushEvent('SAFE', 'Cannot move Carton Flow Bed during E-Stop', 'warn')
      return
    }
    if (doorOpen) {
      pushEvent('LOCK', 'Interlock: Close Front Door before raising Carton Flow Bed', 'warn')
      return
    }
    setCartonFlowUp((prev) => {
      const next = !prev
      playHydraulicWhoosh(soundEnabled)
      pushEvent('BED', next ? 'Carton Flow Bed raised to pick height' : 'Carton Flow Bed retracted', 'info')
      return next
    })
  }, [doorOpen, eStop, pushEvent, soundEnabled])

  const toggleLighting = useCallback(() => {
    setLightMode((prev) => (prev === 'on' ? 'dim' : prev === 'dim' ? 'off' : 'on'))
  }, [])

  const cycleSpeed = useCallback(() => {
    setSimSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1))
  }, [])

  const resetAllPallets = useCallback(() => {
    setFlyingCarton(null)
    setPlacedCounts([0, 0, 0, 0])
    setActiveLane(0)
    setIsWrongSku(false)
    pushEvent('SYS', 'All 4 pallet lanes cleared & reset', 'info')
  }, [pushEvent])

  const kpis = useMemo(() => {
    const placedSum = placedCounts.reduce((acc, n) => acc + n, 0)
    const avgFillPct = Math.round((placedSum / (CARTONS_PER_PALLET * 4)) * 100)
    const picksPerHour = eStop || isWrongSku || doorOpen || !simRunning ? 0 : Math.round(640 * simSpeed)
    const accuracyDenom = Math.max(1, totalPicks + wrongSkuCount)
    const accuracyPct = Number(((totalPicks / accuracyDenom) * 100).toFixed(1))
    const activeOrders = LANE_CONFIG.map(
      (cfg, idx) => `#ORD-${cfg.baseOrderNum + orderCounters[idx]}`
    )
    const laneWeights = placedCounts.map((count, idx) => {
      let kg = 0
      for (let i = 0; i < count; i++) {
        kg += LANE_PLANS[idx][i]?.weightKg || 0
      }
      return Number(kg.toFixed(1))
    })

    return {
      totalPicks,
      completedPallets,
      picksPerHour,
      avgFillPct,
      accuracyPct,
      activeOrders,
      laneWeights,
      activeAmrCount: eStop ? 0 : 7
    }
  }, [
    completedPallets,
    doorOpen,
    eStop,
    isWrongSku,
    orderCounters,
    placedCounts,
    simRunning,
    simSpeed,
    totalPicks,
    wrongSkuCount
  ])

  const systemStatus = useMemo(() => {
    if (eStop) return { label: 'E-STOP ACTIVE', tone: 'error' }
    if (isWrongSku) return { label: 'SKU MISMATCH', tone: 'error' }
    if (doorOpen) return { label: 'PALLET MODE', tone: 'warn' }
    if (!simRunning) return { label: 'PAUSED', tone: 'muted' }
    return { label: 'AUTO PICKING', tone: 'success' }
  }, [doorOpen, eStop, isWrongSku, simRunning])

  return {
    // States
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
    flyingCarton,
    dispatchingLanes,
    lastPickAt,
    kpis,
    systemStatus,
    events,
    // Actions
    stepPick,
    dispatchLane,
    toggleEStop,
    triggerWrongSku,
    toggleDoor,
    toggleCartonFlow,
    resetAllPallets
  }
}
