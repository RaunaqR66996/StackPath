# StackPath V36 · Standalone pallet planner

Download the [V36 ZIP](https://github.com/RaunaqR66996/StackPath/raw/refs/heads/main/build-plan-app/StackPath_V36.zip), extract it and open the HTML in a modern desktop browser. From a checkout, open [index.html](index.html). All CSV processing takes place in the browser. The planner runs offline and needs no installation, credentials or server.

## Workflow

1. Select **Load synthetic demo** or import an order manifest and CASE master.
2. Choose **Manual Plan** to place cartons yourself, or **Automated Plan** to generate a layout. Select the order, requested or picked quantities, deck dimensions, load height, clearance and stacking constraints.
3. In automated planning, choose mixed cartons, same-SKU columns, homogeneous cartons with identical placed dimensions, one SKU per pallet or a hybrid build. Hybrid can combine full same-dimension pallets with mixed remainders. The default orientation is W × L × H.
4. Inspect the 3D view, open the 2D tier view, compare **Stacking alternatives** and check per-pallet SKU quantities. In **Associate build guide**, review or print one pallet or the full order. Each step shows the SKU, orientation, support and placement from the deck’s front-left corner.
5. Open **Equipment handoffs** to assign case picking, optional transfer, placement and an optional loaded-pallet move. Enter equipment limits and tare, inspect tasks by pallet and carton, and export the proposed workflow as JSON. If a conveyor or station supplies a fixed arrival sequence, enter one SKU per case under **Check carton arrival order** and set the available staging capacity.
6. For eligible automated plans, open **Scan-assisted build** to match the next CASE reference, confirm the placement and export the scan log.

## CSV formats

| Input | Recognized data |
| --- | --- |
| Outbound order | GreyOrange order/wave export or an order CSV with order ID, SKU/material and case quantity |
| CASE master | Material number, outer case length/width/height (in), units per case, known gross weight (lb), optional CASE barcode cross-references and SKU-specific Hi |
| SCALE multi-UOM master | Select the material company as needed. The importer uses CASE-level records and qualifying CASE barcode references. |

Use **Order CSV** and **Material CSV** in the import panel for templates. Missing outer case dimensions require recorded measurements before the affected cartons can be planned. Keep SKU and barcode identifiers as text to preserve leading zeros.

## Planning boundary

The engine checks modeled geometry, support, order quantities and applicable stacking limits. Mixed packing uses a weight preference and can put a heavier carton on a lighter one. The **Engineering safety review** accepts verified gross weights, allowable top loads, transport criteria and supporting evidence. It can record an external review result. Physical validation, actual equipment capability and site release remain separate.

The handoff file describes proposed work and its prerequisites. AGVs and forklifts can transport carriers or loaded pallets. A carton-handling robot or associate can pick and place. The feed check simulates one pallet at a time and assumes each waiting case in staging is individually retrievable. Live WMS integration, vehicle dispatch and robot motion planning are outside V36.

## Examples and verification

- [Mixed-carton example](../examples/mixed-carton-v31/)
- [Mixed-SKU examples with different weights and dimensions](../examples/heterogeneous-v35/)
- [V35 benchmark report and methods](../benchmarks/palletlab-v35/Benchmark_Report.md)
- [Archived standalone planners, V29 through V35](versions/)

Use the synthetic examples for demonstrations and keep operational customer files private.
