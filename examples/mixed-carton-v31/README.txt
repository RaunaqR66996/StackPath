StackPath V31 — Non-homogeneous stacking verification
Synthetic digital test inputs only; do not use to build physical loads.

Load Test_Orders.csv and Test_Item_Master.csv in the app.
Automated Plan, 48 x 40 in deck, 60 in height cap, 0.25 in clearance,
configured Ti-Hi ON, max Hi 3, preferred W x L x H.
Select MIXED-TEST-01 or MIXED-TEST-02, then select Mixed-carton mode.
Test 01: 3 cases, 3 different SKUs, 1 modeled pallet versus 3 in same-SKU-only mode.
Test 02: 7 cases, 3 different SKUs, 1 modeled pallet versus 2 in same-SKU-only mode.
Test_Results.json records actual engine outputs from a local logic test.
The algorithm rejects unsupported geometry and cross-SKU supports in same-SKU-only mode.
No packaging verification or physical approval is implied by this digital test.
