# Fabrication log

Photographs: `assets/images/full/`. Dates to be added.

## Step 01 — CAD model
The hull was modelled in SolidWorks: pipe body, end caps and a motor mount at the access end.
![CAD](../assets/images/full/CAD_Hull_Assembly_Screen.jpg)

## Step 02 — Hull, access cap and thruster pods
uPVC hull; grey threaded adapter and white screw-in plug at one end. DC motors housed in short PVC sleeves, open ends packed with white sealant, red four-blade propellers fitted. Two motor pods visible during fitting.
![Fitting](../assets/images/full/Thruster_And_Access_Cap_Fitting.jpg)

## Step 03 — Strapping, wiring and tether
Wire ties wrapped round the hull at several stations to hold the pods and route the cable. Motor leads joined to the tether.
![Strapping](../assets/images/full/Hull_Strapping_And_Drilling.jpg)
![Wiring](../assets/images/full/Tether_Wiring_Routing.jpg)

## Step 04 — Tank test 01
Hull lowered into a water tank; floats level at the surface. See [testing-and-results.md](testing-and-results.md).
![Tank test](../assets/images/full/Tank_Test_Thruster_Pod.jpg)

## Step 05 — Second iteration: CAD update, 3D-printed propeller, laser-cut parts
The SolidWorks assembly was updated to the as-built layout: two thruster pods with propellers under the hull, threaded access cap at one end.
![CAD second iteration](../assets/images/full/CAD_Hull_Twin_Thrusters.jpg)

### 3D printing — Bambu Lab A1 mini
- Part: five-blade propeller, Ø 60 mm, SolidWorks part `Submarine_Propeller_60mm_5mm.SLDPRT` → STL.
- Slicer: Bambu Studio, textured PEI plate; orientation hub-up, blades on the plate with supports under the tips.
- Printer: Bambu Lab A1 mini (180 × 180 × 180 mm, 0.4 mm nozzle). Material: white PLA.
- To record: layer height, wall count, infill, print time, mass. Video: `assets/video/A1_Mini_Propeller_Print.mp4`.
![Propeller in Bambu Studio](../assets/images/full/Propeller_Bambu_Studio_Slicing.jpg)
![A1 mini printing](../assets/images/full/A1_Mini_Printing_Propeller.jpg)

### Laser cutting — Makerspace CO2 laser (SIL Lasers)
- Parts: motor-pod cradles, stabiliser fins, internal ballast tray.
- File: DXF exported 1:1 (mm) from the SolidWorks sketch of each flat part.
- Material: 3 mm acrylic or MDF (to confirm). Power, speed and kerf to record after the test cut.
![Laser cutter](../assets/images/full/Laser_Cutter_Makerspace.jpg)

| Setting | Value |
|---|---|
| Laser power / speed | — % / — mm/s (to record) |
| Kerf | — mm (measure on test cut) |
| Print layer height / walls / infill | — mm / — / — % (to record) |
| Print time / mass | — min / — g (to record) |
