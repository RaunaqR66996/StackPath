# StackPath V35 versus PalletLab — independent comparative benchmark
## Executive findings
100 orders / 5,500 cartons, 50 deterministic seeds each at 40 and 70 cartons. Every engine placed every carton with no duplicate IDs, overlaps, out-of-bounds placement or payload exceedance in this dataset.
StackPath used 193 pallets. PalletLab default used 226; its full-support, weight-relaxed configuration used 244; its full-support, strict-weight configuration used 279.
StackPath was slower and exhibited heavier-on-lighter contact in 100/100 orders. PalletLab default and strict configurations had zero such contacts. These are simple mass-ratio checks, not compression measurements or transport approval.
## Protocol
- Repository: https://github.com/RiteshS1/palletizing-simulator — actual extreme_points.cpp, stability.cpp, pallet_state.cpp, generator.cpp and associated public headers, compiled unchanged with g++ 14.2.0, -O3, C++20. The custom C++ harness simply generates input and repeatedly calls the public packExtremePoints API on unplaced cartons. Eight random restarts, four deterministic initial sort orders, set seed equal to case-generation seed, reused for successive pallets.
- StackPath V35: unmodified solver code extracted from the HTML, Node v24.22.3, standard 3D mixed-carton mode, configured policy with Ti-Hi OFF, yaw permitted, no spatial clearance, no per-SKU cap, each carton assigned its own synthetic SKU. No active hard payload setting exists in this mode; the independent checker reports actual payload overruns. V35 integer stack-allocation search is skipped with more than 20 SKUs, leaving the established mixed heuristic search. No changes to the production HTML.
- Both engines received the exact same generated boxes including masses and dimensions. Native PalletLab generator: 40 or 70 boxes per order, seeds 1–50 inclusive. Standard PalletLab deck: 1200 × 1000 × 1800 mm usable height, 1000 kg payload. StackPath receives numerically identical dimensions in mm and weight in kg, bypassing the UI unit labels; it is scale-consistent for this geometry-only run. Zero gap and upright only.
- PalletLab default uses 75% minimum support (plus center over the support polygon and top-down reachability), weight factor 1.0. Full-support aligned run uses 100% support and no binding weight-ratio limit; strict run uses 100% support and factor 1.0. PalletLab may bridge multiple coplanar supporters. StackPath requires full support by a single carton and uses heavier-on-lighter as a ranking penalty rather than a hard rule. There is no exact equivalence of constraints between the released engines. Independent checking reports all contacts, geometry and actual payload. Lower pallet counts under looser weight constraints are not evidence of equivalently safe loads.
- Full-order primary metric: count all pallets until all cartons are placed. StackPath optimizes across the order; PalletLab optimizes one pallet at a time then repeats on leftover cartons. This tests their native planning strategies with a common full-order task. The PalletLab wrapper is not a claim about its WES multi-order engine.
- Metrics: mean rated-volume utilization averages each order’s mean fill (sum carton volume divided by deck area × 1800). Center offset is distance from the deck center, averaged within order then across orders. First and best pallet fill are descriptive only because one engine solves whole orders and the other maximizes a single pallet; no apples-to-apples single-pallet optimization claim. Runtime is wall-clock solver only, separate sequential native C++ and Node runs on the same execution environment, not browser latency or PLC timing. No equal-time budget; default search strategies compared.
## Results
| Cartons per order | Engine | Pallets total | Avg fill (%) | Avg CoM offset (mm) | Median runtime (ms) | Orders with heavier-on-lighter contacts |
|---|---|---:|---:|---:|---:|---:|
| 40 | StackPath V35 mixed | 93 | 39.89 | 181.5 | 482.95 | 50 |
| 40 | PalletLab default | 97 | 37.46 | 177.7 | 4.08 | 0 |
| 40 | PalletLab full support, relaxed weight | 101 | 35.25 | 131.6 | 3.75 | 50 |
| 40 | PalletLab full support, strict weight | 117 | 31.24 | 131.0 | 3.58 | 0 |
| 70 | StackPath V35 mixed | 100 | 62.70 | 110.3 | 970.54 | 50 |
| 70 | PalletLab default | 129 | 50.22 | 133.6 | 9.07 | 0 |
| 70 | PalletLab full support, relaxed weight | 143 | 44.55 | 143.5 | 9.38 | 50 |
| 70 | PalletLab full support, strict weight | 162 | 39.22 | 109.3 | 8.39 | 0 |
| all | StackPath V35 mixed | 193 | 51.29 | 145.9 | 828.47 | 100 |
| all | PalletLab default | 226 | 43.84 | 155.6 | 6.13 | 0 |
| all | PalletLab full support, relaxed weight | 244 | 39.90 | 137.6 | 6.05 | 100 |
| all | PalletLab full support, strict weight | 279 | 35.23 | 120.2 | 6.64 | 0 |

## Paired pallet-count results (StackPath fewer / equal / more)
- PalletLab default: [34, 65, 1].
- PalletLab full support, relaxed weight: [51, 49, 0].
- PalletLab full support, strict weight: [74, 26, 0].

## Interpretation
A lower pallet count is valuable only after engineering constraints and the ability to physically execute the build are confirmed. PalletLab’s explicit support/load rules and fast C++ extreme-point search are strong comparison points. StackPath’s multi-pallet planning and conservative full-contact geometry are useful. Priority: hard, configurable weight and measured allowable top-load constraints (not simply carton mass), load-aware packing plus multi-support validated compression, and execution feasibility. Rebenchmark before making claims of superiority. Neither engine was physically tested in this benchmark. No ROI extrapolation.
## Reproduction
- inputs.jsonl: exact generated input cartons and each PalletLab layout. Layout entries are [carton ID, x, y, z, L, W, H] in mm.
- stackpath_layouts.jsonl: independent StackPath layouts in the same format.
- results.jsonl: independent per-order metrics including per-pallet details.
- Per_Order_Results.csv, Summary.csv and Summary.json: tabulated outputs.
- driver.cpp: independent benchmark harness. Obtain the source files listed in Source_Hashes.txt from the public repository at their matching content hashes. Compile using g++ -std=c++20 -O3 -Icore/include driver.cpp core/src/extreme_points.cpp core/src/stability.cpp core/src/pallet_state.cpp core/src/generator.cpp -o bench; run ./bench > inputs.jsonl.
- compare.cjs: run node compare.cjs /path/to/StackPath_V35.html in a clean folder with inputs.jsonl. It appends to results.jsonl and stackpath_layouts.jsonl; remove old outputs or use an empty working directory before reproduction.
- Source_Hashes.txt records exact tested source fingerprints. No third-party source files are redistributed.

### Replaying the archived orders

Run these commands from the root of this repository. The supplied inputs contain the baseline layouts. The Node driver checks those layouts and computes fresh StackPath placements in a new output directory.

```sh
repo_dir=$(pwd)
run_dir=$(mktemp -d)
cp "$repo_dir/benchmarks/palletlab-v35/inputs.jsonl" "$run_dir/"
(
  cd "$run_dir" &&
  node "$repo_dir/benchmarks/palletlab-v35/compare.cjs" "$repo_dir/build-plan-app/versions/StackPath_V35.html"
)
cmp "$run_dir/stackpath_layouts.jsonl" "$repo_dir/benchmarks/palletlab-v35/stackpath_layouts.jsonl"
```

The CSV summaries contain the original run’s timings. Repeated runs can take different amounts of time.
