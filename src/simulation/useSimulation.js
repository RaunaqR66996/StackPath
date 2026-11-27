import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createInitialWaveOrders } from './orderManifest'
import {
  playFaultAlarm,
  playHydraulicWhoosh,
  playPalletDispatch,
  playScanBeep
} from '../utils/sound'

function formatTime() {
  return new Date().toTimeString().slice(0, 8)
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
  const phase = params.get('phase')
  return { light, door, labels, sku, hud, paused, phase }
}

export function useSimulation() {
  const initial = useMemo(() => getInitialQueryState(), [])
  const initialOrders = useMemo(() => createInitialWaveOrders(), [])

  const initialProjectTask = useMemo(() => {
    if (initial.phase !== 'project') return null
    const ord = initialOrders[1] // Lane 2 (Front Left) — great hero visibility
    const slot = ord?.slots?.[ord.placedCount]
    if (!ord || !slot) return null
    return {
      orderId: ord.orderId,
      laneIndex: 1,
      slotIndex: ord.placedCount,
      slot,
      lineIndex: slot.lineIndex,
      stageStartedAt: performance.now(),
      placeDuration: 950
    }
  }, [initial.phase, initialOrders])

  const [simRunning, setSimRunning] = useState(!initial.paused)
  const [simSpeed, setSimSpeed] = useState(1)
  const [soundEnabled, setSoundEnabled] = useState(false)

  // Safety & Actuators
  const [eStop, setEStop] = useState(false)
  const [isWrongSku, setIsWrongSku] = useState(Boolean(initial.sku))
  const [doorOpen, setDoorOpen] = useState(Boolean(initial.door))
  const [cartonFlowUp, setCartonFlowUp] = useState(!initial.door)

  // Visual Layers
  const [lightMode, setLightMode] = useState(initial.light || 'on')
  const [showProjectors, setShowProjectors] = useState(true)
  const [showLabels, setShowLabels] = useState(Boolean(initial.labels))
  const [transparentMesh, setTransparentMesh] = useState(true)
  const [showPallets, setShowPallets] = useState(true)
  const [transparentPallets, setTransparentPallets] = useState(false)
  const [showAmrField, setShowAmrField] = useState(true)
  const [hudVisible, setHudVisible] = useState(initial.hud !== undefined ? initial.hud : true)

  // 10-Order Wave & 5-Stage Authentic WMS Pick State
  const [orders, setOrders] = useState(initialOrders)
  const [laneOrderMap, setLaneOrderMap] = useState([
    'ORD-1001',
    'ORD-1002',
    'ORD-1003',
    'ORD-1004'
  ])
  const [activeLane, setActiveLane] = useState(initialProjectTask ? 1 : 0)
  const [pickPhase, setPickPhase] = useState(
    initialProjectTask ? 'PROJECTING_TARGET' : 'IDLE_AT_STATION'
  )
  const [currentTask, setCurrentTask] = useState(initialProjectTask)
  const [projectedLane, setProjectedLane] = useState(initialProjectTask ? 1 : null)
  const [dispatchingLanes, setDispatchingLanes] = useState({})
  const [lastPickAt, setLastPickAt] = useState(0)

  // KPIs & Telemetry
  const [totalPicks, setTotalPicks] = useState(() =>
    initialOrders.reduce((sum, o) => sum + o.placedCount, 0)
  )
  const [completedPallets, setCompletedPallets] = useState(0)
  const [wrongSkuCount, setWrongSkuCount] = useState(0)
  const [events, setEvents] = useState(() => {
    const base = [
      {
        id: 1,
        time: formatTime(),
        lane: 'WMS',
        message: 'Wave #01 loaded: 10 customer orders queued across 4 lanes',
        level: 'info'
      }
    ]
    if (initialProjectTask) {
      base.unshift({
        id: 2,
        time: formatTime(),
        lane: 'L2',
        message: `Picked ${initialProjectTask.slot.sku} (${initialProjectTask.orderId}) — AR Projector ON → ${initialProjectTask.slot.slotCode}`,
        level: 'success'
      })
    } else {
      base.unshift({
        id: 2,
        time: formatTime(),
        lane: 'SYS',
        message: 'Projectors STANDBY (OFF) — Waiting for station box pick',
        level: 'info'
      })
    }
    return base
  })

  const eventIdRef = useRef(3)
  const timersRef = useRef([])
  const ordersRef = useRef(orders)
  ordersRef.current = orders
  const laneOrderMapRef = useRef(laneOrderMap)
  laneOrderMapRef.current = laneOrderMap
  const pickPhaseRef = useRef(pickPhase)
  pickPhaseRef.current = pickPhase
  const currentTaskRef = useRef(currentTask)
  currentTaskRef.current = currentTask
  const dispatchingRef = useRef(dispatchingLanes)
  dispatchingRef.current = dispatchingLanes

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
  }, [])

  const scheduleTimer = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id)
      fn()
    }, ms)
    timersRef.current.push(id)
    return id
  }, [])

  useEffect(() => clearScheduledTimers, [clearScheduledTimers])

  const pushEvent = useCallback((lane, message, level = 'info') => {
    const id = eventIdRef.current++
    setEvents((prev) => [{ id, time: formatTime(), lane, message, level }, ...prev].slice(0, 10))
  }, [])

  // Dispatch completed pallet & induct next queued order from the 10-order wave
  const dispatchLane = useCallback(
    (laneIndex) => {
      const orderId = laneOrderMapRef.current[laneIndex]
      if (!orderId || dispatchingRef.current[laneIndex]) return

      setDispatchingLanes((prev) => ({ ...prev, [laneIndex]: { startedAt: performance.now() } }))
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status: 'DISPATCHING' } : o))
      )
      playPalletDispatch(soundEnabled)
      pushEvent(`L${laneIndex + 1}`, `${orderId} pallet wrapped & rolling to dispatch`, 'success')

      const delay = Math.max(600, 1400 / simSpeed)
      scheduleTimer(() => {
        let nextOrderId = null
        let remainingWaveCount = 0

        setOrders((prev) => {
          const nextQueued = prev.find((o) => o.status === 'QUEUED')
          if (nextQueued) nextOrderId = nextQueued.orderId

          const updated = prev.map((o) => {
            if (o.orderId === orderId) {
              return { ...o, status: 'COMPLETED', laneIndex: null }
            }
            if (nextQueued && o.orderId === nextQueued.orderId) {
              return { ...o, status: 'ACTIVE', laneIndex }
            }
            return o
          })

          remainingWaveCount = updated.filter((o) => o.status !== 'COMPLETED').length
          return updated
        })

        setLaneOrderMap((prev) => {
          const next = [...prev]
          next[laneIndex] = nextOrderId
          return next
        })

        setCompletedPallets((c) => c + 1)
        setDispatchingLanes((prev) => {
          const copy = { ...prev }
          delete copy[laneIndex]
          return copy
        })

        if (nextOrderId) {
          pushEvent(`L${laneIndex + 1}`, `Inducted ${nextOrderId} onto Lane ${laneIndex + 1}`, 'info')
        } else if (remainingWaveCount === 0) {
          setPickPhase('WAVE_COMPLETE')
          setProjectedLane(null)
          pushEvent('WMS', 'All 10 Wave #01 orders completed & dispatched!', 'success')
        }
      }, delay)
    },
    [pushEvent, scheduleTimer, simSpeed, soundEnabled]
  )

  // Step A: Pick & scan next box from station → turns ONLY target lane's projector ON
  const pickNextBox = useCallback(
    (preferredLane = null) => {
      if (eStop || isWrongSku || doorOpen) return false
      if (pickPhaseRef.current !== 'IDLE_AT_STATION') return false

      const currentMap = laneOrderMapRef.current
      const currentOrders = ordersRef.current
      const disp = dispatchingRef.current

      const findOrderOnLane = (lIdx) => {
        const oid = currentMap[lIdx]
        if (!oid || disp[lIdx]) return null
        const ord = currentOrders.find((o) => o.orderId === oid)
        if (!ord || ord.status !== 'ACTIVE' || ord.placedCount >= ord.totalQty) return null
        return ord
      }

      let chosenLane = preferredLane !== null ? preferredLane : activeLane
      let chosenOrder = findOrderOnLane(chosenLane)

      if (!chosenOrder) {
        for (let offset = 1; offset <= 4; offset++) {
          const candLane = (chosenLane + offset) % 4
          const candOrd = findOrderOnLane(candLane)
          if (candOrd) {
            chosenLane = candLane
            chosenOrder = candOrd
            break
          }
        }
      }

      if (!chosenOrder) {
        const anyIncomplete = currentOrders.some((o) => o.status !== 'COMPLETED')
        if (!anyIncomplete) {
          setPickPhase('WAVE_COMPLETE')
          setProjectedLane(null)
        }
        return false
      }

      const slotIndex = chosenOrder.placedCount
      const slot = chosenOrder.slots[slotIndex]
      if (!slot) return false

      const task = {
        orderId: chosenOrder.orderId,
        laneIndex: chosenLane,
        slotIndex,
        slot,
        lineIndex: slot.lineIndex,
        stageStartedAt: performance.now(),
        placeDuration: Math.max(450, 950 / simSpeed)
      }

      setActiveLane(chosenLane)
      setCurrentTask(task)
      setProjectedLane(null) // Still OFF while scanning at station!
      setPickPhase('PICKED_AT_STATION')
      setLastPickAt(Date.now())
      playScanBeep(soundEnabled)

      // Brief scan beat before overhead AR projector illuminates target pallet slot
      const scanMs = Math.max(240, 480 / simSpeed)
      scheduleTimer(() => {
        if (!currentTaskRef.current || pickPhaseRef.current !== 'PICKED_AT_STATION') return
        setCurrentTask((prev) => (prev ? { ...prev, stageStartedAt: performance.now() } : prev))
        setProjectedLane(chosenLane)
        setPickPhase('PROJECTING_TARGET')
        pushEvent(
          `L${chosenLane + 1}`,
          `Picked ${slot.sku} (${chosenOrder.orderId}) → Projector ON [${slot.slotCode}]`,
          'info'
        )
      }, scanMs)

      return true
    },
    [activeLane, doorOpen, eStop, isWrongSku, pushEvent, scheduleTimer, simSpeed, soundEnabled]
  )

  // Step B: Place picked box onto illuminated target slot → turns projector OFF
  const confirmPlacement = useCallback(() => {
    if (eStop || isWrongSku || doorOpen) return false
    if (pickPhaseRef.current !== 'PROJECTING_TARGET') return false
    const task = currentTaskRef.current
    if (!task) return false

    const placeMs = Math.max(450, 950 / simSpeed)
    setCurrentTask((prev) =>
      prev ? { ...prev, stageStartedAt: performance.now(), placeDuration: placeMs } : prev
    )
    setPickPhase('PLACING_ON_PALLET')

    scheduleTimer(() => {
      const { orderId, laneIndex, slot, lineIndex } = task
      let laneCompleted = false

      setOrders((prev) =>
        prev.map((ord) => {
          if (ord.orderId !== orderId) return ord
          const nextPlaced = Math.min(ord.totalQty, ord.placedCount + 1)
          const nextLines = ord.lines.map((ln) =>
            ln.lineIndex === lineIndex
              ? { ...ln, pickedQty: Math.min(ln.qty, ln.pickedQty + 1) }
              : ln
          )
          if (nextPlaced >= ord.totalQty) {
            laneCompleted = true
          }
          return { ...ord, placedCount: nextPlaced, lines: nextLines }
        })
      )

      setTotalPicks((p) => p + 1)
      setCurrentTask(null)
      setProjectedLane(null) // Projector turns OFF once placed!
      setPickPhase('IDLE_AT_STATION')

      pushEvent(
        `L${laneIndex + 1}`,
        `Placed ${slot.sku} at ${slot.slotCode} (L${slot.layer + 1}) — Projector OFF`,
        'success'
      )

      // Advance active lane to next lane for balanced multi-order picking
      setActiveLane((laneIndex + 1) % 4)

      if (laneCompleted) {
        scheduleTimer(() => dispatchLane(laneIndex), Math.max(300, 550 / simSpeed))
      }
    }, placeMs)

    return true
  }, [dispatchLane, doorOpen, eStop, isWrongSku, pushEvent, scheduleTimer, simSpeed])

  // Automated WMS pacing loop
  useEffect(() => {
    if (!simRunning || eStop || isWrongSku || doorOpen) return undefined

    if (pickPhase === 'IDLE_AT_STATION') {
      const id = scheduleTimer(() => {
        pickNextBox()
      }, Math.max(450, 1050 / simSpeed))
      return () => clearTimeout(id)
    }

    if (pickPhase === 'PROJECTING_TARGET') {
      const id = scheduleTimer(() => {
        confirmPlacement()
      }, Math.max(750, 1650 / simSpeed))
      return () => clearTimeout(id)
    }

    return undefined
  }, [
    simRunning,
    simSpeed,
    eStop,
    isWrongSku,
    doorOpen,
    pickPhase,
    pickNextBox,
    confirmPlacement,
    scheduleTimer
  ])

  const restartWave = useCallback(() => {
    clearScheduledTimers()
    const fresh = createInitialWaveOrders()
    setOrders(fresh)
    setLaneOrderMap(['ORD-1001', 'ORD-1002', 'ORD-1003', 'ORD-1004'])
    setActiveLane(0)
    setCurrentTask(null)
    setProjectedLane(null)
    setDispatchingLanes({})
    setPickPhase('IDLE_AT_STATION')
    setIsWrongSku(false)
    setTotalPicks(fresh.reduce((s, o) => s + o.placedCount, 0))
    setCompletedPallets(0)
    pushEvent('WMS', 'Wave #01 reset: 10 orders ready — Projectors STANDBY', 'info')
  }, [clearScheduledTimers, pushEvent])

  const toggleEStop = useCallback(() => {
    setEStop((prev) => {
      const next = !prev
      if (next) {
        clearScheduledTimers()
        playFaultAlarm(soundEnabled)
        pushEvent('SAFE', 'EMERGENCY STOP ENGAGED — All actuators halted', 'error')
      } else {
        pushEvent('SAFE', 'E-Stop cleared — Station ready', 'success')
      }
      return next
    })
  }, [clearScheduledTimers, pushEvent, soundEnabled])

  const triggerWrongSku = useCallback(() => {
    setIsWrongSku((prev) => {
      const next = !prev
      if (next) {
        setWrongSkuCount((c) => c + 1)
        playFaultAlarm(soundEnabled)
        const targetLane = projectedLane !== null ? projectedLane : activeLane
        pushEvent(`L${targetLane + 1}`, 'Wrong SKU scanned — AR target fault HOLD', 'error')
      } else {
        pushEvent('WMS', 'SKU mismatch cleared — Resuming pick sequence', 'success')
      }
      return next
    })
  }, [activeLane, projectedLane, pushEvent, soundEnabled])

  const toggleDoor = useCallback(() => {
    if (eStop) {
      pushEvent('SAFE', 'Cannot actuate door while E-Stop is active', 'warn')
      return
    }
    setDoorOpen((prev) => {
      const next = !prev
      playHydraulicWhoosh(soundEnabled)
      if (next) {
        setCartonFlowUp(false)
        pushEvent('DOOR', 'Front door OPEN (Pallet Mode) — Flow bed retracted', 'warn')
      } else {
        setCartonFlowUp(true)
        pushEvent('DOOR', 'Front door CLOSED (Pick Mode) — Flow bed active', 'info')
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
      pushEvent('BED', next ? 'Carton Flow Bed raised' : 'Carton Flow Bed retracted', 'info')
      return next
    })
  }, [doorOpen, eStop, pushEvent, soundEnabled])

  const toggleLighting = useCallback(() => {
    setLightMode((prev) => (prev === 'on' ? 'dim' : prev === 'dim' ? 'off' : 'on'))
  }, [])

  const cycleSpeed = useCallback(() => {
    setSimSpeed((prev) => (prev === 0.5 ? 1 : prev === 1 ? 2 : 0.5))
  }, [])

  const laneOrders = useMemo(
    () =>
      laneOrderMap.map((oid) => (oid ? orders.find((o) => o.orderId === oid) || null : null)),
    [laneOrderMap, orders]
  )

  const kpis = useMemo(() => {
    const completedOrdersCount = orders.filter((o) => o.status === 'COMPLETED').length
    const activeSlotsSum = laneOrders.reduce((s, o) => s + (o ? o.totalQty : 0), 0)
    const activePlacedSum = laneOrders.reduce((s, o) => s + (o ? o.placedCount : 0), 0)
    const avgFillPct = activeSlotsSum > 0 ? Math.round((activePlacedSum / activeSlotsSum) * 100) : 100

    const picksPerHour =
      eStop || isWrongSku || doorOpen || !simRunning || pickPhase === 'WAVE_COMPLETE'
        ? 0
        : Math.round(520 * simSpeed)

    const accuracyDenom = Math.max(1, totalPicks + wrongSkuCount)
    const accuracyPct = Number(((totalPicks / accuracyDenom) * 100).toFixed(1))

    const laneWeights = laneOrders.map((ord) => {
      if (!ord) return 0
      let kg = 0
      for (let i = 0; i < ord.placedCount; i++) {
        kg += ord.slots[i]?.weightKg || 0
      }
      return Number(kg.toFixed(1))
    })

    return {
      completedOrdersCount,
      totalOrdersCount: orders.length,
      totalPicks,
      completedPallets,
      picksPerHour,
      avgFillPct,
      accuracyPct,
      laneWeights,
      activeAmrCount: eStop ? 0 : 7
    }
  }, [
    completedPallets,
    doorOpen,
    eStop,
    isWrongSku,
    laneOrders,
    orders,
    pickPhase,
    simRunning,
    simSpeed,
    totalPicks,
    wrongSkuCount
  ])

  const systemStatus = useMemo(() => {
    if (eStop) return { label: 'E-STOP ACTIVE', tone: 'error' }
    if (isWrongSku) return { label: 'SKU MISMATCH', tone: 'error' }
    if (doorOpen) return { label: 'PALLET MODE', tone: 'warn' }
    if (pickPhase === 'WAVE_COMPLETE') return { label: 'WAVE COMPLETE', tone: 'success' }
    if (pickPhase === 'PROJECTING_TARGET') {
      return { label: `PROJECTOR ON → L${(projectedLane ?? 0) + 1}`, tone: 'success' }
    }
    if (pickPhase === 'PICKED_AT_STATION') return { label: 'SCANNING AT STATION', tone: 'warn' }
    if (pickPhase === 'PLACING_ON_PALLET') return { label: 'PLACING ON PALLET', tone: 'success' }
    if (!simRunning) return { label: 'PAUSED (STANDBY)', tone: 'muted' }
    return { label: 'READY AT STATION', tone: 'muted' }
  }, [doorOpen, eStop, isWrongSku, pickPhase, projectedLane, simRunning])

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
    orders,
    laneOrders,
    laneOrderMap,
    activeLane,
    setActiveLane,
    pickPhase,
    currentTask,
    projectedLane,
    dispatchingLanes,
    lastPickAt,
    kpis,
    systemStatus,
    events,
    // Actions
    pickNextBox,
    confirmPlacement,
    dispatchLane,
    restartWave,
    toggleEStop,
    triggerWrongSku,
    toggleDoor,
    toggleCartonFlow
  }
}
