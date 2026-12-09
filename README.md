# StackPath

### Mixed-carton pallet planning and equipment handoffs

**V36 · Standalone planning prototype**

StackPath turns an order and CASE material master into a pallet layout and a step-by-step build guide. Use it to plan mixed cartons of different sizes, weights and SKUs, inspect alternative layouts and assign picking, transfer, stacking and pallet movement to the people and equipment at a station.

**Get V36** · [Download the standalone ZIP](https://github.com/RaunaqR66996/StackPath/raw/refs/heads/main/build-plan-app/StackPath_V36.zip) · [Browse the HTML source](build-plan-app/index.html) · [Open an earlier version (V29–V35)](build-plan-app/versions/)

The planner runs locally and produces digital drafts. Physical load validation, operating approvals and live equipment control take place outside the planner.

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

1. Download the [V36 offline ZIP](https://github.com/RaunaqR66996/StackPath/raw/refs/heads/main/build-plan-app/StackPath_V36.zip), extract it and open the HTML in a modern desktop browser. From a repository checkout, open `build-plan-app/index.html`.
2. Select **Load synthetic demo**, or upload an order manifest and CASE material master.
3. Choose **Manual Plan** or **Automated Plan**, select an order and set the pallet dimensions, usable height, clearance and orientation.
4. Review the 3D pallet and 2D tiers. Open **Associate build guide** for the carton-by-carton instructions or **Equipment handoffs** to assign the work.

The standalone planner requires no server, dependency installation or account. It processes imported data in the browser.

## Product capabilities

| Module | Capability |
| --- | --- |
| **Material master** | CASE-level dimensions, units per case, known gross case weight, barcode references, SKU-specific Hi, and data-quality checks |
| **Order intake** | CSV order manifests, exact quantity conversion and reconciliation, order and station selection |
| **Automated planning** | Mixed cartons, same-SKU columns, identical-dimension pallets, one-SKU pallets and hybrid plans. Inspect distinct valid stacking alternatives when available. |
| **Manual planning** | Interactive carton placement, six orientations, support selection, exact coordinates, undo/redo, removal, and placement history |
| **3D inspection** | Isometric viewing, rotation, zoom, full-size expanded workspace, exploded-tier inspection, and adjustable visual layer separation |
| **Scan-assisted workflow** | CASE barcode matching, wrong/unknown/ambiguous scan rejection, placement confirmation, live progress, and scan transaction export |
| **Weight advisories** | Known cargo weight, missing-weight flags, heavier remaining carton suggestions, and weight-aware candidate ranking |
| **Engineering diagnostics** | Candidate comparisons, observed tiers, footprint/cube metrics, and validated manual-session benchmarking |
| **Automated workstation** | Three separate desktop panels for 3D pallet view, 2D tier inspection and order details; independent setup and order scrolling; expandable diagnostics drawer |
| **Associate build guide** | Numbered per-tier footprints, exact SKU and orientation instructions, placement/support references, cumulative 3D checkpoints, and paginated draft handouts |
| **Engineering safety review** | Screens configured compression and transport inputs and records evidence, unresolved findings and external review references |
| **Equipment handoffs** | Assign separate pick, transfer, place and finished-pallet move duties and inspect case limits, gross pallet weight and task dependencies |
| **Arrival order** | Compare a proposed SKU-by-case feed against guide order with direct or buffered arrivals |
| **Draft exports** | Printable associate guides, placement CSV, manual sessions, scan logs, engineering review and handoff JSON |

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

The packing mode determines which cartons can share a pallet. **3D mixed-carton draft** allows different SKUs, dimensions and weights. **Homogeneous** groups cartons by identical allowed placed dimensions and retains each SKU’s identity and weight. **Single SKU** dedicates each pallet to one SKU. **Same-SKU columns** keeps each column uniform and can put different columns on a pallet.

**Hybrid** compares full same-dimension pallets plus a mixed remainder with mixed and dedicated layouts. StackPath uses bounded searches and heuristics. It ranks candidates by pallet count and configured criteria, including orientation and weight preferences. A preference for heavier cartons below lighter cartons can still yield heavier-on-lighter contacts in mixed mode.

### Geometry checks

The planner checks carton counts, deck bounds, overlap, usable height and applicable tier limits. Mixed automated placements require a supporting carton that contains the elevated carton’s footprint. Dedicated layer patterns can use a fully supporting layer. A geometry pass describes the modeled arrangement. Engineering safety review uses separate evidence inputs.

### Engineering evidence

Open **Engineering safety review** to enter verified gross weights, allowable top loads and supporting references for each placed orientation. The transport screen uses a supplied acceleration envelope for a simplified moment check. Physical compression and transport testing, independent certification and site release are separate steps. An exploratory manual override retains its reason and findings in the draft.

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

Use recorded outer case dimensions in inches and case weights in pounds. For native SCALE multi-UOM CSV exports, the application filters for CASE records and distinguishes them from EACH and pallet records.

StackPath does not invent missing case dimensions or default missing conversion quantities to one. Missing or conflicting data must be resolved before affected orders can be planned or scanned.

Use synthetic or appropriately authorized data when demonstrating the public repository. Do not commit operational customer files.

## Operator workflow

1. Generate or review the draft pallet plan.
2. Start an eligible scan-assisted session from the collapsible scanner panel.
3. Scan the physical CASE cross-reference using a keyboard-mode scanner.
4. Verify the expected material, orientation, and modeled placement.
5. Confirm the placement to advance the sequence.
6. Reconcile quantities and export the scan log.

A scan confirms material identity. The operator confirms placement. Exploratory and side/end configurations keep scan-assisted execution disabled.

## Equipment handoffs and carton arrivals

Open **Equipment handoffs** from a manual or automated result. Choose how stock reaches the picker, then assign the pick, optional case transfer, placement and optional loaded-pallet move. For example, at a GTP station an associate can pick, a carton-handling robot can place and an AGV can move the finished pallet. The robot that presents inventory at a GTP station and the resource that picks the carton can have different duties.

Enter each resource’s case limit and the pallet mover’s gross load limit and tare. Pick and place require case-handling capability. An AGV or forklift can carry a case on a carrier or move the loaded pallet. For site-specific equipment, enter its name and declare the applicable capability.

Open **Check carton arrival order** if the sequence is fixed. Supply one SKU per case in arrival order and any available staging slots. The check compares it with the guide, one pallet at a time, and shows the peak number of cases waiting where applicable. **Export workflow JSON** includes pallet-relative placements, predecessor tasks, review flags and feed results. The workflow is a planning exchange file. Live WMS messages, motion planning and vehicle dispatch require separate integrations.

## Automated workstation

In Automated Plan, switch between **Import files** and **Build settings** on the left. The main workspace has three dedicated panels: **3D pallet view** with playback and pallet selection, **2D tier view** with a tier selector, and **Order details** with order metrics, selected-pallet statistics, SKU quantities and export/guide actions. Configuration scrolls independently, the generate action stays accessible, and plan details (manifest, engineering diagnostics, carton master, scan-assisted build and draft notices) open below the preview. Smaller screens use a responsive stacked layout.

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

*Conceptual station simulation; the standalone planner is the V36 product prototype. Physical hardware, projection calibration and WMS integration are separate development and validation activities.*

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
│   ├── index.html         # Current standalone planner
│   ├── StackPath_V36.zip  # Offline V36 download
│   └── versions/          # Archived standalone planners V29–V35
├── examples/              # Synthetic mixed-carton orders and CASE masters
├── benchmarks/            # V35 mixed-carton comparison and reproduction files
├── src/                   # React/Three.js station digital twin
├── docs/images/           # Planner illustrations and digital-twin visuals
├── index.html             # Digital-twin application entry
└── package.json           # Digital-twin dependencies and scripts
```

- [V31 mixed-carton example](examples/mixed-carton-v31/)
- [V35 heterogeneous examples](examples/heterogeneous-v35/)
- [V35 comparison with PalletLab, methods and results](benchmarks/palletlab-v35/Benchmark_Report.md). The comparison covers synthetic orders and documents the differences in support and weight rules. It benchmarks the V35 packing engine.

## Validation and roadmap

### Implemented

- Heterogeneous carton planning and mixed-SKU stack generation
- CASE master ingestion and quantity reconciliation
- Manual and automated planning
- Six selectable orientations, expandable/exploded 3D visualization, and scan-guided draft sequencing
- Geometry validation, engineering evidence review, workflow handoffs and arrival sequence checks

### Next development milestones

- Customer-specific packaging and maximum-height requirements
- Governed site catalogs for approved packaging limits, orientations and handling equipment
- Dynamic reoptimization for unexpected carton arrival sequences
- Physical pilot validation and multi-order regression testing
- WMS/ERP integration, persistence, audit, and enterprise access controls
- Projection hardware and station-level operational ROI measurement

### Important limitations

The optimization search is bounded and does not guarantee an absolute mathematical optimum. Results depend on the accuracy of case dimensions, quantities, barcode mapping, and stacking constraints. Physical validation, approved packaging limits, weight distribution, pallet capacity, handling safety, and transport restraint must be established before operational use.

## Project vision

Build a practical planning and execution intelligence layer that helps warehouse teams evaluate mixed-carton pallet builds, standardize placement guidance, and measure pallet utilization and operational performance — without sacrificing packaging quality.

**StackPath · Blue Ship Sync**
