# StackPath — GTP Build Plan MVP

Open `index.html` directly in a modern browser. No server, package install, credentials or network connection is required. All CSV processing takes place in the browser.

## Workflow
1. Drop a GreyOrange outbound order/wave CSV and a product master CSV, or use the synthetic demo.
2. Select the order and requested-versus-picked quantity basis.
3. Review case dimensions, quantity, case pack and SKU-specific Hi caps.
4. Generate the modeled pallets and play the proposed tier-first placement sequence.
5. Export XYZ placements or print a two-page plan for the selected pallet (choose Save as PDF in the browser).

## CSV formats
- GreyOrange export: Order ID, SKU, TotalExpectedQty, Picked Quantity, UOMpicked, UOMpickedQty, PPS.
- Product master: skuName, levels, dimension (inch format), weight. Multi-item outer case dimensions are estimated from item dimensions and case packs.
- Simplified manifest template: Order ID, SKU, cases.
- Explicit case master template: SKU, case_length, case_width, case_height, units_per_case, case_weight_lb, max_hi. Dimensions in inches.

The built-in demo is synthetic. Do not commit customer, order, SKU-master or operational exports to this public repository.

## MVP boundary
The deterministic rectangle heuristic models upright, same-SKU columns, XY rotation, deck and draft height/Hi limits, clearance, exact case reconciliation and no footprint overlap. It can split an order across multiple pallets. It is **not** a certified pallet engineering tool, actual pick-sequencing engine or production WMS integration. Case weight is displayed/reviewable but not used to certify load capacity, stability or compression. All outputs are draft-only until the site's approved physical validation and packaging review. This prototype does not write to SCALE or GreyOrange and does not transmit imported data.

## Verification
Node-based engine tests verified parsing and exact quantity reconciliation against authorized local order/master exports. Those exports are not included here. Full browser/device and print-output testing remains pending.
