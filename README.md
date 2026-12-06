# StackPath — 3D Goods-to-Person (G2P) Pick Station & AR Palletizing Digital Twin

![StackPath Overhead AR Projector Lighting Up](docs/images/projector-demo.gif)

*Pick-triggered overhead AR laser palletizing on Lane 2 (`#7417606` • `CR333A`): projectors remain in standby until a carton is scanned at the station, then illuminate the exact Layer-2 target footprint and supporting carton underneath before turning off upon placement.*

## What is StackPath?

**StackPath** is an interactive, real-time 3D digital twin of an automated **Goods-to-Person (G2P) warehouse pick station and Augmented Reality (AR) palletizing cell**, built with **React**, **Three.js**, and **React Three Fiber**.

It models an end-to-end fulfillment workflow inside a **9 ft (2.74 m) hydraulic safety cage** connected directly to a **43,056 sq ft (100 m × 40 m) autonomous mobile robot (AMR) fulfillment field**:

1. **AMR Pod Delivery (Rear Cage Entrance):** Autonomous mobile robots retrieve multi-shelf inventory pods stocked with pick totes from the 43,056 sq ft storage matrix and drive directly into the open rear bay of the 9 ft safety cage.
2. **Guided Operator Picking:** Dual 27" workstation monitors (Zone A & Zone B), Zebra thermal label printers, handheld barcode scanners, and an extendable **Carton Flow Bed** support ergonomic picking from the cage's always-open side windows and front station.
3. **Pick-Triggered Overhead AR Laser Palletizing:** Overhead laser projectors stay in **standby (OFF)** until a carton is picked and scanned at the station. Immediately after a box is picked, **only the target lane's projector lights up**, casting a neon-green (or red fault) target footprint (`Slot • SKU • Dimensions`) onto **4 floor-fixed pallet roller lanes** across **3 interlocking layers** until placement is confirmed and the full order pallet is shrink-wrapped for dispatch.
4. **Multi-SKU Outbound CSV Wave Engine (`#7436608` – `#7408614`):** Powered by 10 multi-SKU LTL outbound orders with realistic package and master-carton dimensions (`mm`) and weights (`kg`) dynamically shelf-packed onto 40"×48" GMA pallets by crush class (`HEAVY` base → `MEDIUM` tie → `LIGHT` top cap), plus client-side **Load CSV** support for arbitrary outbound datasets.
5. **Industrial Safety Interlocks:** A front hydraulic safety door switches the cell between **Pick Mode** (door locked, carton flow bed raised, light curtains active) and **Pallet Mode** (hydraulic door lifted via dual synchronized piston rods, carton flow bed retracted to the floor, and AMRs held outside the cage).

---

## Visual Showcase

### Full 3D Pick Station & 43,056 sq ft Field Overview
Wide-angle view of the 9 ft hydraulic pick station, 4 palletizing roller lanes with overhead AR laser booms, Carton Flow Bed, and the connected 43,056 sq ft AMR storage field.

![StackPath 3D G2P Pick Station Overview](docs/images/hero-overview.png)

---

### Night Shift AR Laser Palletizing
Overhead projectors illuminate the exact next carton footprint, dimensions, and SKU directly on top of the active wooden pallet layer while completed cartons rest on instanced rubber roller rails.

![Night Shift AR Laser Palletizing](docs/images/night-shift-ar.png)

---

### 43,056 sq ft Automation Field & AMR Fleet
Seven animated Autonomous Mobile Robots operate across the fenced 43,056 sq ft (100 m × 40 m) warehouse floor—2 station-servicing G2P AMRs cycling inventory pods into the rear of the 9 ft cage and 5 highway AMRs cruising between 72 instanced storage pods (432 colored pick totes) and charging docks.

![43,056 sq ft AMR Automation Field](docs/images/amr-robotics-field.png)

---

### Hydraulic Front Door, Safety Interlocks & CAD Dimensions
Switching to **Pallet Mode** lifts the front mesh door on dual synchronized chrome hydraulic cylinders, automatically retracts the scissor-lift carton flow bed, and overlays live 3D CAD engineering dimensions (`3000 mm × 2200 mm × 2743.2 mm`).

![Hydraulic Door Pallet Mode & CAD Dimensions](docs/images/hydraulic-door-cad.png)

---

## Key Features

- **Multi-SKU Outbound Dataset & Dynamic Palletizing (`src/simulation/orderManifest.js`):**
  - 10 multi-SKU LTL outbound orders (`#7436608`, `#7417606`, `#7417446`, `#7401539`, `#7402486`, `#7402496`, `#7401521`, `#7405009`, `#7378051`, `#7408614`) spanning 29 distinct SKUs across multiple carton footprints, weight classes, and case packs.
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
- `?preset=robotics&light=dim` — 43,056 sq ft AMR fleet view
- `?preset=door&door=open&labels=1` — Pallet Mode with hydraulic door open and CAD dimensions enabled
- `?sku=wrong` or `?hud=0` — Start in Wrong-SKU fault mode or clean HUD-free viewport

---

## Standalone Pallet Build Planner (V25)

The independent browser-local StackPath planning prototype is available in [`build-plan-app/index.html`](build-plan-app/index.html). Download or clone the repository and open that file in a browser; no server or dependency installation is required for this planner. The original React/Three.js digital twin remains unchanged.

- Import order CSVs and recorded CASE-level material profiles, including units per case, outer dimensions, reported case weights and CASE barcode cross-references.
- Manual build lab with placement editing, weight advisories, action history and CSV/JSON exports.
- Automated hybrid stack-pattern search and MaxRects footprint optimization with a heuristic fallback, explicit stacking policies and geometry validation.
- Read-only expandable 3D preview, orbit and zoom controls, and scan-assisted draft sequencing in a collapsible panel with live session status.
- Professional navy/crimson workstation layout, import-to-export workflow status, onboarding, a prominent 3D viewer, accessible action controls, and collapsible engineering diagnostics.
- Animated exploded-tier inspection in manual and automated views, adjustable visual tier spacing in the expanded viewer, and collapse to the assembled model. Exploding the view does not modify placement coordinates.
- Six selectable automated carton orientations, with W × L × H (upright rotated) as the default. The chosen orientation establishes the vertical axis; alternate horizontal rotation is available for valid packing. Side/end configurations are draft-only pending physical approval. Actual orientation is shown in sequential guidance and CSV exports.

The optimizer uses bounded search rather than a guarantee of mathematical optimality. All plans are engineering drafts: physical carton dimensions, compression limits, capacity, handling, transport stability and approved stacking constraints must be verified before floor use. Input data stays in the browser; use synthetic data when demonstrating the public repository.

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
