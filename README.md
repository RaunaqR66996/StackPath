# StackPath

### Intelligent mixed-carton palletization and warehouse packing optimization

**Release: V28 · Functional engineering prototype**

StackPath is a browser-local planning and execution-guidance platform for heterogeneous cartons. It converts order requirements and CASE-level material data into interactive 3D pallet layouts, with the objective of minimizing pallet count while respecting configured geometric and stacking constraints.

It is designed for warehouse planning, goods-to-person (GTP) stations, packing operations, and controlled evaluation of projection-guided fulfillment workflows.

> **Current status:** functional prototype under engineering validation. StackPath generates and checks digital layouts; it is not a certified load-stability system or a production WMS integration.

---

## Product showcase

The following visuals are illustrative recreations of the V25 controls, using pallet layouts calculated by the actual engine from its synthetic demo. They are not live browser screenshots or production validation.

### Automated mixed-carton planning

![StackPath V25 automated pallet planner with 3D layout, footprint and placement controls](docs/images/planner-automated-v25.svg)

### Exploded-tier inspection

![StackPath V25 assembled and exploded views of the same synthetic pallet](docs/images/planner-exploded-v25.svg)

### Manual build and barcode-guided execution

| Manual build lab | Scan-assisted build |
| --- | --- |
| ![Manual carton placement and 3D preview](docs/images/planner-manual-v25.svg) | ![Collapsible scan panel and barcode confirmation](docs/images/planner-scanner-v25.svg) |

---

## Get started

**Latest application:** [StackPath Build Planner — V28](build-plan-app/index.html)

1. Download the repository or clone it:
   ```bash
   git clone https://github.com/RaunaqR66996/StackPath.git
   ```
2. Open `build-plan-app/index.html` in a modern desktop browser.
3. Select **Load synthetic demo** to explore without operational data, or upload your order manifest and CASE material master.
4. Choose **Manual Plan** or **Automated Plan**.
5. Configure pallet dimensions, height, clearance, stacking policy, and preferred orientation. Inspect and export the draft build.

The standalone planner requires no server, dependency installation, or account. Imported data is processed in the browser.

## Product capabilities

| Module | Capability |
| --- | --- |
| **Material master** | CASE-level dimensions, units per case, known gross case weight, barcode references, SKU-specific Hi, and data-quality checks |
| **Order intake** | CSV order manifests, exact quantity conversion and reconciliation, order and station selection |
| **Automated planning** | Bounded hybrid stack-pattern search, integer quantity allocation, MaxRects footprint packing, and heuristic fallback |
| **Manual planning** | Interactive carton placement, six orientations, support selection, exact coordinates, undo/redo, removal, and placement history |
| **3D inspection** | Isometric viewing, rotation, zoom, full-size expanded workspace, exploded-tier inspection, and adjustable visual layer separation |
| **Scan-assisted workflow** | CASE barcode matching, wrong/unknown/ambiguous scan rejection, placement confirmation, live progress, and scan transaction export |
| **Weight advisories** | Known cargo weight, missing-weight flags, heavier remaining carton suggestions, and weight-aware candidate ranking |
| **Engineering diagnostics** | Candidate comparisons, observed tiers, footprint/cube metrics, and validated manual-session benchmarking |
| **Automated workstation** | Three separate desktop panels for 3D pallet view, 2D tier inspection and order details; independent setup and order scrolling; expandable diagnostics drawer |
| **Associate build guide** | Numbered per-tier footprints, exact SKU and orientation instructions, placement/support references, cumulative 3D checkpoints, and paginated draft handouts |
| **Draft exports** | Printable associate build guides, carton placement CSV, manual session JSON, and scan logs |

## How the optimization engine works

```mermaid
flowchart TD
    A[Order and CASE master] --> B[Validate material and quantities]
    B --> C[Generate compatible stack patterns]
    C --> D[Search integer stack allocations]
    D --> E[Pack stack footprints]
    E --> F[Validate 3D geometry and constraints]
    F --> G[Compare validated candidates]
    G --> H[Select layout and placement sequence]
    H --> I[3D inspection and draft exports]
```

### Hybrid optimization

StackPath evaluates same-SKU and mixed-SKU stack patterns derived from the uploaded material profiles. It combines a bounded combinatorial allocation search with MaxRects-style footprint packing and an established heuristic fallback.

The candidate selection prioritizes pallet count, known-weight placement advisories, preferred carton orientation, and operational layout characteristics. The maximum height is a constraint, not a height-minimization objective.

### Geometry checks

- Exact case quantity reconciliation
- Pallet deck boundaries and configured clearance
- Carton-to-carton overlap prevention
- Full single-carton footprint support for automated elevated placements
- Active global and SKU-specific tier restrictions
- User-configured maximum load height

These are geometric checks, not proof of carton compression strength, transport stability, or physical pallet safety.

## Configuration and orientation

StackPath supports configurable **rectangular** pallet footprints and load heights.

| Stacking policy | Behavior |
| --- | --- |
| Configured Ti-Hi | Enforces the entered global and explicit SKU-specific limits |
| SKU-specific caps | Requires an explicit stacking cap for each material |
| Exploratory adaptive | Explores height-based geometric possibilities without relaxing explicit SKU caps; scan execution is disabled |

All six orthogonal carton orientations are available in manual and automated planning:

- L × W × H — upright
- **W × L × H — upright rotated (automated default)**
- L × H × W — on side
- H × L × W — on side rotated
- W × H × L — on end
- H × W × L — on end rotated

The automated selection determines the vertical axis and preferred direction. Alternate horizontal rotation remains available when needed for valid packing. Side/end plans are draft-only and cannot start scan-guided execution pending physical orientation approval.

## Input files

Use the downloadable templates within the application, or prepare compatible CSVs.

### Order manifest example

```csv
Order ID,Material Number,cases
DEMO-001,DEMO-A,24
DEMO-001,DEMO-B,9
```

### CASE material master example

```csv
Material Number,Cross Reference Number,Barcode UOM,case_length,case_width,case_height,units_per_case,case_weight_lb,max_hi
DEMO-A,000000000001,CASE,14.2,4,4.5,1,2.5,3
DEMO-B,000000000002,CASE,11.5,7.5,4.6,5,6,3
```

Use recorded outer case dimensions in inches and case weights in pounds. Native SCALE multi-UOM CSV exports are also supported; the application filters CASE records and distinguishes them from EACH and pallet records.

StackPath does not invent missing case dimensions or default missing conversion quantities to one. Missing or conflicting data must be resolved before affected orders can be planned or scanned.

Use synthetic or appropriately authorized data when demonstrating the public repository. Do not commit operational customer files.

## Operator workflow

1. Generate or review the draft pallet plan.
2. Start an eligible scan-assisted session from the collapsible scanner panel.
3. Scan the physical CASE cross-reference using a keyboard-mode scanner.
4. Verify the expected material, orientation, and modeled placement.
5. Confirm the placement to advance the sequence.
6. Reconcile quantities and export the scan log.

The scanner verifies material identity; it does not independently verify the physical carton position or load integrity. Exploratory or unapproved side/end configurations cannot initiate a scan session.

## Automated workstation

In Automated Plan, switch between **Import files** and **Build settings** on the left. The main workspace has three dedicated panels: **3D pallet view** with playback and pallet selection, **2D tier view** with a tier selector, and **Order details** with order metrics, selected-pallet statistics, SKU quantities and export/guide actions. Configuration scrolls independently, the generate action stays accessible, and plan details (manifest, engineering diagnostics, carton master, scan-assisted build and draft notices) open below the preview. Smaller screens use a responsive stacked layout. This release changes the interface only; the packing engine, constraints and associate guide remain intact.

## Associate build guide

After reviewing a generated plan, open **Associate build guide** to inspect each pallet and tier. Follow the numbered carton steps, red target positions, actual placed dimensions, orientation, front-left X/Y/Z offsets, supporting carton step references, per-tier pick quantities and cumulative 3D checkpoints. The guide can print the selected pallet or all pallets, paginating detailed placement instructions. The optional digital-review checkbox is not physical approval: incomplete or exceptional manual builds and exploratory configurations remain visibly marked as drafts.

## Visual inspection and exports

The **Expand 3D** control opens a dedicated read-only viewer with orbit, tilt, zoom, and fit-to-view controls. **Explode tiers** visually separates carton layers for inspection without changing the model, physical coordinates, quantities, or exported build instructions.

Exported draft artifacts include:

- Numbered pallet footprints and tier counts
- Sequential carton placement coordinates and orientations
- Manual placement, rejection and override history
- Barcode confirmation and exception logs

## Related project: GTP station digital twin

The repository also contains the original React/Three.js GTP station and AR palletizing simulation. It models an AMR-serviced workstation, carton flow, projection-guided placement, simulated actuators, and operational controls.

![GTP station digital twin simulation](docs/images/hero-overview.png)

*Conceptual station simulation; the standalone planner is the V28 product prototype. Physical hardware, projection calibration and WMS integration are separate development and validation activities.*

<details>
<summary>More GTP digital-twin visuals</summary>

### Projector guidance simulation

![Overhead projection guidance demonstration](docs/images/projector-demo.gif)

### Night-shift station

![Night-shift AR palletizing simulation](docs/images/night-shift-ar.png)

### AMR automation field

![AMR-serviced fulfillment field](docs/images/amr-robotics-field.png)

### Station geometry and hydraulic-door simulation

![GTP station CAD and hydraulic door](docs/images/hydraulic-door-cad.png)

</details>

### Run the digital twin

```bash
npm install
npm run dev
```

Build for production with `npm run build` and preview with `npm run preview`.

The digital twin uses React, Three.js, React Three Fiber, and Vite. The standalone Build Planner uses HTML, CSS, JavaScript, and Canvas without external runtime dependencies.

## Repository structure

```text
StackPath/
├── build-plan-app/
│   └── index.html       # Standalone V28 palletization planner
├── src/                 # React/Three.js station digital twin
├── docs/images/         # Digital-twin demonstration visuals
├── index.html           # Digital-twin application entry
└── package.json         # Digital-twin dependencies and scripts
```

## Validation and roadmap

### Implemented

- Heterogeneous carton planning and mixed-SKU stack generation
- CASE master ingestion and quantity reconciliation
- Manual and automated planning
- Six selectable orientations, expandable/exploded 3D visualization, and scan-guided draft sequencing
- Geometry validation and export tooling

### Next development milestones

- Customer-specific packaging and maximum-height requirements
- Approved orientation, compression, and load-bearing data models
- Dynamic reoptimization for unexpected carton arrival sequences
- Physical pilot validation and multi-order regression testing
- WMS/ERP integration, persistence, audit, and enterprise access controls
- Projection hardware and station-level operational ROI measurement

### Important limitations

The optimization search is bounded and does not guarantee an absolute mathematical optimum. Results depend on the accuracy of case dimensions, quantities, barcode mapping, and stacking constraints. Physical validation, approved packaging limits, weight distribution, pallet capacity, handling safety, and transport restraint must be established before operational use.

## Project vision

Build a practical planning and execution intelligence layer that helps warehouse teams evaluate mixed-carton pallet builds, standardize placement guidance, and measure pallet utilization and operational performance — without sacrificing packaging quality.

**StackPath · Blue Ship Sync**
