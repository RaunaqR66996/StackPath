# StackPath — 3D Goods-to-Person (G2P) Pick Station & AR Palletizing Digital Twin

![StackPath Overhead AR Projector Lighting Up](docs/images/projector-demo.gif)

*Pick-triggered overhead AR laser palletizing on Lane 2 (`#7417606` • `CR333A`): projectors remain in standby until a carton is scanned at the station, then illuminate the exact Layer-2 target footprint and supporting carton underneath before turning off upon placement.*

## What is StackPath?

**StackPath** is an interactive, real-time 3D digital twin of an automated **Goods-to-Person (G2P) warehouse pick station and Augmented Reality (AR) palletizing cell**, built with **React**, **Three.js**, and **React Three Fiber**.

It models an end-to-end fulfillment workflow inside a **9 ft (2.74 m) hydraulic safety cage** connected directly to a **1-acre (100 m × 40 m) autonomous mobile robot (AMR) fulfillment field**:

1. **AMR Pod Delivery (Rear Cage Entrance):** Autonomous mobile robots retrieve multi-shelf inventory pods stocked with pick totes from the 1-acre storage matrix and drive directly into the open rear bay of the 9 ft safety cage.
2. **Guided Operator Picking:** Dual 27" workstation monitors (Zone A & Zone B), Zebra thermal label printers, handheld barcode scanners, and an extendable **Carton Flow Bed** support ergonomic picking from the cage's always-open side windows and front station.
3. **Pick-Triggered Overhead AR Laser Palletizing:** Overhead laser projectors stay in **standby (OFF)** until a carton is picked and scanned at the station. Immediately after a box is picked, **only the target lane's projector lights up**, casting a neon-green (or red fault) target footprint (`Slot • SKU • Dimensions`) onto **4 floor-fixed pallet roller lanes** across **3 interlocking layers** until placement is confirmed and the full order pallet is shrink-wrapped for dispatch.
4. **Real HP Outbound CSV Wave Engine (`#7436608` – `#7408614`):** Powered by 10 real multi-SKU LTL outbound orders extracted from `outbound_11th-Sep-2026-7_55-am.csv`, with official web-sourced HP package and master-carton dimensions (`mm`) and weights (`kg`) dynamically shelf-packed onto 40"×48" GMA pallets by crush class (`HEAVY` base → `MEDIUM` tie → `LIGHT` top cap). Plus client-side **Load CSV** support for arbitrary outbound datasets.
4. **Industrial Safety Interlocks:** A front hydraulic safety door switches the cell between **Pick Mode** (door locked, carton flow bed raised, light curtains active) and **Pallet Mode** (hydraulic door lifted via dual synchronized piston rods, carton flow bed retracted to the floor, and AMRs held outside the cage).

---

## Visual Showcase

### Full 3D Pick Station & 1-Acre Overview
Wide-angle view of the 9 ft hydraulic pick station, 4 palletizing roller lanes with overhead AR laser booms, Carton Flow Bed, and the connected 1-acre AMR storage field.

![StackPath 3D G2P Pick Station Overview](docs/images/hero-overview.png)

---

### Night Shift AR Laser Palletizing
Overhead projectors illuminate the exact next carton footprint, dimensions, and SKU directly on top of the active wooden pallet layer while completed cartons rest on instanced rubber roller rails.

![Night Shift AR Laser Palletizing](docs/images/night-shift-ar.png)

---

### 1-Acre Automation Field & AMR Fleet
Seven animated Autonomous Mobile Robots operate across the fenced 100 m × 40 m warehouse floor—2 station-servicing G2P AMRs cycling inventory pods into the rear of the 9 ft cage and 5 highway AMRs cruising between 72 instanced storage pods (432 colored pick totes) and charging docks.

![1-Acre AMR Automation Field](docs/images/amr-robotics-field.png)

---

### Hydraulic Front Door, Safety Interlocks & CAD Dimensions
Switching to **Pallet Mode** lifts the front mesh door on dual synchronized chrome hydraulic cylinders, automatically retracts the scissor-lift carton flow bed, and overlays live 3D CAD engineering dimensions (`3000 mm × 2200 mm × 2743.2 mm`).

![Hydraulic Door Pallet Mode & CAD Dimensions](docs/images/hydraulic-door-cad.png)

---

## Key Features

- **Real HP Outbound Dataset & Web-Sourced SKU Dimensions (`src/simulation/orderManifest.js`):**
  - 10 real multi-SKU LTL outbound orders (`#7436608`, `#7417606`, `#7417446`, `#7401539`, `#7402486`, `#7402496`, `#7401521`, `#7405009`, `#7378051`, `#7408614`) from `outbound_11th-Sep-2026-7_55-am.csv`, spanning 29 HP SKUs (HP 218A/48A/58A/87A LaserJet toners, HP 881/883/891/638 5L & 10L Latex inks, HP 3D700 agents, photo paper, and 24-pack ink master cases).
  - Dynamic 3D shelf-packing palletizer (`computeOrderPalletSlots`) sorts by crush class (`HEAVY` → `MEDIUM` → `LIGHT`), groups flat layers, avoids pallet overhang, and centers each layer over the `1016 × 1219 mm` pallet.
  - **5-Stage Pick-to-Project Cycle:** `Pick & Scan at Station` → `Target Lane Projector Lights Up` → `Controlled Horizontal + Vertical Placement` → `Projector Turns OFF` → `Stretch-Wrap & Dispatch`.
  - Smooth Carton Flow Bed glide and 2-phase controlled placement (`StationCartonTransfer.jsx`), plus client-side **Load CSV** import and automatic wave induction as pallets ship.
- **Industrial Safety & Fault Simulation:**
  - **Front Hydraulic Door Interlock (`D`):** Automatically retracts the carton flow bed and holds incoming AMRs outside the rear cage threshold while open.
  - **Emergency Stop (`E` or click 3D E-Stop buttons):** Immediately halts all actuator, carton, and AMR motion and strobes the corner stack lights crimson.
  - **Wrong-SKU Interlock:** Turns the active overhead laser pyramid and pallet AR projection flashing red while flagging the Zone monitor with `SKU MISMATCH`.
- **Command-Center HUD & Camera Presets (`1`–`6`):**
  - Real-time KPI telemetry (`PPH` throughput, cartons placed, average pallet fill %, completed pallets, active AMRs).
  - Collapsible **Station Inspector** drawer with 4-lane progress matrix, actuator toggles, visual layer chips, and live timestamped event feed.
  - Optional synthesized Web Audio API feedback (barcode scan chirp, fault buzz, hydraulic whoosh, dispatch chime).
- **High-FPS Procedural 3D Architecture:**
  - Instanced geometry (`<instancedMesh>`) for roller rails, axles, anchor bolts, carton flow wheels, and warehouse storage pods/totes.
  - Zero external image dependencies—concrete floors, hazard striping, pallet lumber grain, corrugated cardboard labels, and AMR floor lanes are generated procedurally via `THREE.CanvasTexture`.

---

## Controls & Keyboard Shortcuts

| Key / Control | Action |
| :--- | :--- |
| `Space` | Play / Pause live auto-picking simulation |
| `1` – `6` | Smooth camera presets (`Overview`, `Operator`, `Blueprint`, `AMR Field`, `Hydraulics`, `AR Pallet`) |
| `D` | Toggle Front Hydraulic Door (`Pick Mode` ↔ `Pallet Mode`) |
| `E` | Engage / Reset Emergency Stop (`E-STOP`) |
| `L` | Cycle warehouse lighting (`Daylight` → `Night Shift` → `Laser Only`) |
| `H` | Hide / Show HUD overlay |
| Mouse Drag / Scroll | Orbit, pan, and zoom (`OrbitControls` automatically yields from presets) |

### URL Deep-Link Parameters
You can launch specific configurations directly via query string:
- `?preset=pallet&light=dim` — Night Shift AR pallet close-up
- `?preset=robotics&light=dim` — 1-Acre AMR fleet view
- `?preset=door&door=open&labels=1` — Pallet Mode with hydraulic door open and CAD dimensions enabled
- `?sku=wrong` or `?hud=0` — Start in Wrong-SKU fault mode or clean HUD-free viewport

---

## Project Structure

```text
StackPath/
├── docs/images/                  # Live WebGL screenshots for documentation
├── src/
│   ├── components/
│   │   ├── rollerSystem/         # Instanced roller rails, wooden pallets, AR projections, end stops
│   │   ├── AmrFleet.jsx          # 7 animated AMRs with LiDAR turrets & door safety interlocks
│   │   ├── AutomationField.jsx   # 1-acre fenced grid, instanced 72-pod matrix, trusses, charging docks
│   │   ├── CageFrame.jsx         # 9ft structural steel safety cage & bolted base plates
│   │   ├── CameraRig.jsx         # 6 smooth-lerp camera presets + OrbitControls integration
│   │   ├── CartonFlowBed.jsx     # Instanced flow conveyor with retracting scissor-lift legs
│   │   ├── StationCartonTransfer.jsx # Controlled station-to-pallet carton transfer & barcode scan
│   │   ├── HudOverlay.jsx        # Glassmorphic WMS 10-order wave console, stepper & control dock
│   │   ├── HydraulicDoor.jsx     # Animated front mesh door & synchronized hydraulic piston rods
│   │   ├── Labels.jsx            # 3D CAD dimension lines & engineering callouts
│   │   ├── MeshPanels.jsx        # Wire-mesh perimeter safety panels & side opening trim
│   │   ├── OperatorMonitors.jsx  # Dual Zone A/B 3D telemetry monitors, Zebra printers & scanners
│   │   ├── ProjectorBeams.jsx    # Overhead AR laser booms, volumetric beams & scan-ring pulses
│   │   └── SafetyDetails.jsx     # Clickable 3D E-stops, animated stack lights, bollards & light curtains
│   ├── simulation/
│   │   ├── orderManifest.js      # 10-order multi-line wave manifest, SKU catalog & weight-sorted slots
│   │   ├── palletPlan.js         # Re-exports lane geometry & manifest helpers
│   │   └── useSimulation.js      # 5-stage WMS pick-to-project engine, safety interlocks & KPIs
│   ├── utils/
│   │   ├── sound.js              # Web Audio API synthesized station sound effects
│   │   └── textures.js           # Procedural CanvasTextures (concrete, cardboard, wood, hazard stripes)
│   ├── App.jsx                   # Main Three.js Canvas, lighting, shadows & keyboard shortcuts
│   ├── main.jsx                  # React entrypoint
│   └── styles.css                # Command-center glassmorphic HUD styling
├── index.html
├── package.json
└── vite.config.js
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build locally
npm run preview
```

---

## Tech Stack

- **React 18** & **Vite 5**
- **Three.js** (`0.163`) with **@react-three/fiber** (`8.16`) & **@react-three/drei** (`9.105`)
- **Web Audio API** & **HTML5 Canvas** procedural textures
