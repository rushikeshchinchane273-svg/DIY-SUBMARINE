/*
 * DIY Submarine: site content.
 *
 * All text, parts, build steps, photos, videos and quiz questions live in this one file,
 * so the site can be updated without touching the layout or the code.
 *
 * Add a photo:
 *   1. Put the full-size image in   assets/images/full/<Name>.jpg
 *   2. Put an ~800 px copy in       assets/images/thumbs/<Name>.jpg
 *   3. Add an entry to MEDIA below with id "<Name>".
 */
(function () {
  "use strict";

  const PROJECT = {
    name: "DIY Submarine",
    group: "Group 5",
    institute: "Sanjivani University",
    lab: "Makerspace",
    guide: "Dr. Kiran Wakchaure",
    team: ["Autade Yashraj", "Viraj Patare", "Pranav Kathale", "Rushikesh Chinchane"],
    headline: "Prototype built: floats in the tank, diving is next",
    updated: "29 November 2026"
  };

  // ---------------------------------------------------------------------------
  // Parts of the submarine (Explore view). Order = order in the part list.
  // status tone: "ok" built / done, "warn" pending, "todo" not started.
  // ---------------------------------------------------------------------------
  const PARTS = [
    {
      id: "hull",
      name: "Hull",
      title: "uPVC pressure-pipe hull",
      status: "Built",
      tone: "ok",
      summary: "The sealed, air-filled body that keeps everything afloat.",
      text: "White uPVC pressure pipe forming a sealed, air-filled body. The volume of water it pushes aside sets the buoyancy, so on its own it floats. Ballast inside brings it towards neutral buoyancy so the thrusters only need to push a little.",
      facts: [
        ["Material", "White uPVC pressure pipe"],
        ["Outer diameter", "To measure"],
        ["Length", "To measure"]
      ],
      todo: "Record the outer diameter and length.",
      photos: ["Twin_Thrusters_Overview", "Hull_Strapping_And_Drilling", "Tank_Test_Floating_Trim"],
      steps: [2, 3, 4],
      keywords: "pipe body pvc buoyancy volume"
    },
    {
      id: "endcap",
      name: "Fixed end cap",
      title: "Fixed end cap (front)",
      status: "Built",
      tone: "ok",
      summary: "Permanently closes the front end of the hull.",
      text: "A permanent uPVC end cap closes the front end of the hull, next to thruster 1. The joint is sealed to keep water out.",
      facts: [
        ["Position", "Front end, next to thruster 1"],
        ["Type", "Permanent uPVC cap"],
        ["Seal", "Leak test pending"]
      ],
      todo: null,
      photos: ["Twin_Thrusters_Overview", "CAD_Hull_Assembly_Screen"],
      steps: [1, 2],
      keywords: "cap front seal"
    },
    {
      id: "access",
      name: "Threaded access cap",
      title: "Threaded access cap (rear)",
      status: "Built",
      tone: "ok",
      summary: "A screw-in hatch so the hull can be opened and closed again.",
      text: "A grey threaded adapter with a white screw-in plug at the rear end. It unscrews to reach the inside of the hull for ballast or internal parts, then closes again without cutting the pipe.",
      facts: [
        ["Parts", "Grey threaded adapter + white screw-in plug"],
        ["Position", "Rear end, next to thruster 2"],
        ["Seal", "Leak test pending"]
      ],
      todo: "Leak-test the thread seal under water.",
      photos: ["Thruster_2_Rear_Pod", "Thruster_And_Access_Cap_Fitting", "Hull_Strapping_And_Drilling"],
      steps: [1, 2],
      keywords: "hatch plug thread adapter opening ballast"
    },
    {
      id: "thruster1",
      name: "Thruster 1 (front)",
      title: "Thruster 1, near the fixed end cap",
      status: "Built",
      tone: "ok",
      summary: "DC motor pod mounted across the hull near the front.",
      text: "A small DC motor sealed in a grey PVC sleeve, both ends packed with sealant. It is mounted across the hull near the fixed end cap and tied on with yellow wire, so its thrust line runs across the hull. It drives a white propeller 3D-printed on the Bambu Lab A1 mini. Reversing the polarity reverses the thrust.",
      facts: [
        ["Mounting", "Across the hull, tied on with wire"],
        ["Thrust line", "Across the hull (sideways)"],
        ["Motor rating", "To record"]
      ],
      todo: "Record the motor voltage and current.",
      photos: ["Thruster_1_Front_Pod", "Twin_Thrusters_Overview"],
      steps: [2, 7],
      keywords: "motor pod front dc propulsion"
    },
    {
      id: "thruster2",
      name: "Thruster 2 (rear)",
      title: "Thruster 2, near the threaded access cap",
      status: "Built",
      tone: "ok",
      summary: "DC motor pod mounted along the hull at the rear.",
      text: "A second DC motor in a sealed grey PVC sleeve, mounted along the hull on a bracket next to the threaded access cap and taped in place. Its white 3D-printed propeller faces the access-cap end, so it pushes along the length of the hull. Reversing the polarity reverses the thrust.",
      facts: [
        ["Mounting", "Along the hull, on a bracket, taped"],
        ["Thrust line", "Along the hull (forward / reverse)"],
        ["Motor rating", "To record"]
      ],
      todo: "Record the motor voltage and current.",
      photos: ["Thruster_2_Rear_Pod", "Twin_Thrusters_Overview", "Wiring_Twin_Thrusters"],
      steps: [2, 7],
      keywords: "motor pod rear dc propulsion"
    },
    {
      id: "props",
      name: "Propellers",
      title: "3D-printed propellers",
      status: "Printed",
      tone: "ok",
      summary: "Our own 5-blade, Ø 60 mm propellers, printed in white PLA.",
      text: "Our own five-blade propeller, Ø 60 mm, modelled in SolidWorks, sliced in Bambu Studio and printed in white PLA on the Bambu Lab A1 mini. It replaced the bought red four-blade propellers. The hub is bored to fit the motor shaft directly, and the pitch can be changed and re-printed the same day.",
      facts: [
        ["Blades", "5"],
        ["Diameter", "Ø 60 mm"],
        ["Material", "White PLA"],
        ["Water test", "Pending"]
      ],
      todo: "Water-test the printed propellers. PETG is the fallback for longer use.",
      photos: ["Propeller_Bambu_Studio_Slicing", "A1_Mini_Printing_Propeller", "Thruster_2_Rear_Pod"],
      steps: [6, 7],
      keywords: "propeller prop 3d print pla bambu a1 mini blades"
    },
    {
      id: "straps",
      name: "Straps and ties",
      title: "Wire ties, wire and tape",
      status: "Built",
      tone: "ok",
      summary: "Hold the thruster pods on and keep the leads tidy.",
      text: "Wire ties, yellow wire and tape hold the two thruster pods against the hull and keep the motor leads tidy along it, without loose loops that could catch.",
      facts: [
        ["Thruster 1", "Tied on with yellow wire"],
        ["Thruster 2", "Bracket + tape"],
        ["Cable", "Tied along the hull"]
      ],
      todo: "Laser-cut cradles will stop the pods from rotating.",
      photos: ["Hull_Strapping_And_Drilling", "Thruster_1_Front_Pod", "Thruster_2_Rear_Pod"],
      steps: [3, 7],
      keywords: "ties zip tape mounting cradle"
    },
    {
      id: "tether",
      name: "Tether cable",
      title: "Tether to the surface",
      status: "Built",
      tone: "ok",
      summary: "Brings power and switching down from the surface.",
      text: "The tether carries motor power and switching from the surface, so no battery or electronics need to be sealed inside the hull. It is also a safety line for pulling the vehicle back out.",
      facts: [
        ["Carries", "Motor power + switching"],
        ["Power source", "On the surface, kept dry"],
        ["Also", "Retrieval line"]
      ],
      todo: "Check the tether for heating at full motor current.",
      photos: ["Tether_Wiring_Routing", "Wiring_Twin_Thrusters", "Tank_Test_Thruster_Pod"],
      steps: [3, 7],
      keywords: "cable wire power control surface"
    }
  ];

  // ---------------------------------------------------------------------------
  // Build story (Build view): one entry per step, in order.
  // media: ids from MEDIA (photos or videos). parts: ids from PARTS.
  // ---------------------------------------------------------------------------
  const STEPS = [
    {
      phase: "Design",
      title: "CAD model in SolidWorks",
      short: "Model the hull before cutting anything.",
      text: "The hull was modelled first: a long cylindrical pipe body with an end cap on one end and the threaded adapter-and-plug access cap on the other, plus a mount for the motor at the access end. Working in CAD let us check the proportions and where parts attach before cutting anything.",
      points: [],
      media: ["CAD_Review_SolidWorks", "CAD_Hull_Assembly_Screen"],
      parts: ["hull", "endcap", "access"]
    },
    {
      phase: "Build",
      title: "Hull, access cap and thruster pods",
      short: "uPVC pipe, a screw-in hatch and sealed motor pods.",
      text: "The hull is white uPVC pipe. One end takes a grey threaded adapter with a white screw-in plug: the removable access hatch. Small DC motors were housed in short PVC sleeves, the open ends packed with white sealant, with red four-blade propellers on the shafts.",
      points: ["Two motor pods are visible during fitting.", "Motor leads leave each pod through the sealant."],
      media: ["Thruster_And_Access_Cap_Fitting"],
      parts: ["hull", "access", "thruster1", "thruster2"]
    },
    {
      phase: "Build",
      title: "Strapping, wiring and tether routing",
      short: "Tie everything on and route the cable.",
      text: "Wire ties were wrapped around the hull at several stations to hold the motor pods and to route the cable along the hull without loose loops. The motor leads were joined to the tether that runs back to the surface for power and switching.",
      points: [],
      media: ["Hull_Strapping_And_Drilling", "Tether_Wiring_Routing"],
      parts: ["straps", "tether"]
    },
    {
      phase: "Test",
      title: "First tank test",
      short: "It floats: closed, buoyant and level.",
      text: "The vehicle was lowered into a water tank. It floats horizontally at the surface with the top of the hull above the waterline, the thruster pod strapped underneath and the tether running to the tank edge. This confirms a closed, strongly buoyant hull and sets the next task: ballast and trim for diving.",
      points: ["Floating is a result, not a failure: it shows how much ballast is needed before diving."],
      media: ["Tank_Test_video", "Tank_Test_Launch", "Tank_Test_Floating_Trim", "Tank_Test_Thruster_Pod"],
      parts: ["hull"]
    },
    {
      phase: "Design",
      title: "CAD update in SolidWorks",
      short: "Bring the model up to the as-built layout.",
      text: "After the float test the SolidWorks model was updated to the as-built layout: two thruster pods with propellers under the hull and the threaded access cap at one end. The custom parts for the next iteration (propeller, pod cradles and fins) are designed in this model so they fit the hull before anything is made.",
      points: [],
      media: ["CAD_Hull_Turntable_video", "CAD_Hull_Twin_Thrusters", "CAD_Hull_Turntable_Still"],
      parts: ["thruster1", "thruster2"]
    },
    {
      phase: "Fabricate",
      title: "3D-printed propeller on the Bambu Lab A1 mini",
      short: "Our own 5-blade, Ø 60 mm propeller.",
      text: "Our own five-blade propeller (Ø 60 mm) was exported from SolidWorks as STL, sliced in Bambu Studio and printed in white PLA on the Bambu Lab A1 mini. It replaces the bought red four-blade propellers.",
      points: ["Hub bored to fit the motor shaft directly, with no adapter.", "Blade pitch can be tuned for thrust at low motor speed under water.", "A spare set costs a few grams of filament."],
      media: ["A1_Mini_Propeller_Print_video", "Propeller_Bambu_Studio_Slicing", "A1_Mini_Printing_Propeller"],
      parts: ["props"]
    },
    {
      phase: "Build",
      title: "Two thrusters fitted with printed propellers",
      short: "Both motor pods on the hull, both wired up.",
      text: "Both motor pods are now on the hull, each with a white 3D-printed propeller. Each motor sits in a grey PVC sleeve with the ends sealed, and both leads were connected to the tether on the lab floor, next to the Bambu Lab printers that made the propellers.",
      points: [
        "Thruster 1: near the fixed end cap, mounted across the hull and tied on with wire.",
        "Thruster 2: near the threaded access cap, mounted along the hull on a bracket and taped, propeller facing the cap end."
      ],
      media: ["Twin_Thrusters_Overview", "Thruster_1_Front_Pod", "Thruster_2_Rear_Pod", "Wiring_Twin_Thrusters"],
      parts: ["thruster1", "thruster2", "props", "tether"]
    },
    {
      phase: "Fabricate",
      title: "Laser cutting: flat parts",
      short: "Cradles, fins and a ballast tray from DXF.",
      text: "Flat parts are exported from SolidWorks as DXF and cut on the Makerspace CO2 laser cutter, so the cut outline always matches the CAD model.",
      points: [
        "Motor-pod cradles: saddle plates so the straps cannot let a pod rotate.",
        "Stabiliser fins: flat plates under the hull so it runs straight instead of yawing.",
        "Internal ballast tray: slides in through the threaded cap and holds the weights low and centred."
      ],
      media: ["Laser_Cutter_Makerspace"],
      parts: ["straps"],
      upcoming: true
    }
  ];

  // ---------------------------------------------------------------------------
  // Photos and videos (Media view, lightbox, build steps).
  // type "photo" uses assets/images/{full,thumbs}/<id>.jpg unless full / thumb are given.
  // type "video" uses src + poster. hidden: true keeps an item out of the Media grid.
  // ---------------------------------------------------------------------------
  const CATEGORIES = [
    { id: "cad", label: "CAD" },
    { id: "hull", label: "Hull & caps" },
    { id: "thrusters", label: "Thrusters" },
    { id: "wiring", label: "Wiring & tether" },
    { id: "testing", label: "Tank test" },
    { id: "fabrication", label: "Laser & 3D print" }
  ];

  const MEDIA = [
    { id: "poster", type: "photo", hidden: true, full: "poster/DIY_Submarine_Poster_preview.jpg", thumb: "poster/DIY_Submarine_Poster_web.jpg", original: "poster/DIY_Submarine_Poster.pdf", w: 2400, h: 1600, category: "poster", kind: "Poster", title: "Project poster, 36 × 24 in", caption: "The whole project on one page: problem, idea, how it works, a worked buoyancy example, the labelled submarine, CAD, build photos, specifications, fabrication, status, testing plan and safety. Open the PDF to print it." },

    { id: "Tank_Test_video", type: "video", src: "assets/video/Tank_Test.mp4", poster: "assets/video/Tank_Test_poster.jpg", w: 478, h: 850, category: "testing", kind: "Video", title: "Tank test 01 (video)", caption: "The hull is lowered into the test tank and floats level at the surface. 12 s, with sound." },
    { id: "CAD_Hull_Turntable_video", type: "video", src: "assets/video/CAD_Hull_Turntable.mp4", poster: "assets/video/CAD_Hull_Turntable_poster.jpg", w: 478, h: 850, category: "cad", kind: "Video", title: "SolidWorks turntable (video)", caption: "Screen recording of the twin-thruster assembly rotating in SolidWorks. 8 s." },
    { id: "A1_Mini_Propeller_Print_video", type: "video", src: "assets/video/A1_Mini_Propeller_Print.mp4", poster: "assets/video/A1_Mini_Propeller_Print_poster.jpg", w: 478, h: 850, category: "fabrication", kind: "Video", title: "A1 mini printing the propeller (video)", caption: "Bambu Lab A1 mini printing the propeller. 4 s." },

    { id: "Twin_Thrusters_Overview", type: "photo", w: 800, h: 602, category: "thrusters", kind: "Photo", title: "Two thrusters on the hull", caption: "Full hull with both motor pods fitted: thruster 1 near the fixed end cap, thruster 2 near the threaded access cap, both with white 3D-printed propellers." },
    { id: "Thruster_1_Front_Pod", type: "photo", w: 800, h: 602, category: "thrusters", kind: "Photo", title: "Thruster 1, near the fixed end cap", caption: "Motor in a sealed grey PVC sleeve, mounted across the hull and tied on with yellow wire; white printed propeller." },
    { id: "Thruster_2_Rear_Pod", type: "photo", w: 800, h: 602, category: "thrusters", kind: "Photo", title: "Thruster 2, near the access cap", caption: "Motor pod mounted along the hull on a bracket next to the threaded access cap and taped in place; white printed propeller." },
    { id: "Wiring_Twin_Thrusters", type: "photo", w: 600, h: 800, category: "wiring", kind: "Photo", title: "Wiring both thrusters", caption: "Connecting the motor leads of the two-thruster hull to the tether in the Makerspace; Bambu Lab printers on the bench behind." },
    { id: "CAD_Hull_Twin_Thrusters", type: "photo", w: 600, h: 800, category: "cad", kind: "CAD", title: "SolidWorks assembly, second iteration", caption: "Updated hull model with two thruster pods and propellers under the hull and the threaded access cap at the right. Photographed from the laptop screen." },
    { id: "CAD_Hull_Assembly_Screen", type: "photo", w: 800, h: 642, category: "cad", kind: "CAD", title: "SolidWorks hull assembly", caption: "The first hull model on screen: pipe body, end caps and motor mount at the access end. Photographed from the laptop screen." },
    { id: "CAD_Review_SolidWorks", type: "photo", w: 602, h: 800, category: "cad", kind: "Photo", title: "Reviewing the CAD model", caption: "Team member checking the SolidWorks hull model in the Makerspace." },
    { id: "CAD_Hull_Turntable_Still", type: "photo", w: 450, h: 800, category: "cad", kind: "Video still", title: "SolidWorks turntable", caption: "Still from the screen recording of the assembly being rotated in SolidWorks." },
    { id: "Thruster_And_Access_Cap_Fitting", type: "photo", w: 602, h: 800, category: "thrusters", kind: "Photo", title: "Fitting thrusters and access cap", caption: "Red-propeller thruster at one end and a sealed motor pod at the threaded-cap end of the hull (first propellers)." },
    { id: "Hull_Strapping_And_Drilling", type: "photo", w: 600, h: 800, category: "hull", kind: "Photo", title: "Strapping the hull", caption: "Wire ties wrapped around the hull at several stations; grey threaded adapter and white plug at the near end." },
    { id: "Tether_Wiring_Routing", type: "photo", w: 600, h: 800, category: "wiring", kind: "Photo", title: "Routing the tether", caption: "Trimming and joining wires; the motor pod and cable are tied to the hull." },
    { id: "Tank_Test_Launch", type: "photo", w: 450, h: 800, category: "testing", kind: "Video still", title: "Tank test: launch", caption: "Lowering the hull into the test tank (still from the tank-test video)." },
    { id: "Tank_Test_Floating_Trim", type: "photo", w: 450, h: 800, category: "testing", kind: "Video still", title: "Tank test: floating", caption: "The sealed hull floats level at the surface with the top above the waterline." },
    { id: "Tank_Test_Thruster_Pod", type: "photo", w: 450, h: 800, category: "testing", kind: "Video still", title: "Tank test: thruster pod", caption: "Motor pod strapped beneath the hull; tether running to the tank edge." },
    { id: "Laser_Cutter_Makerspace", type: "photo", w: 602, h: 800, category: "fabrication", kind: "Photo", title: "Makerspace laser cutter", caption: "The CO2 laser cutter used for the flat parts (cradles, fins, ballast tray) cut from SolidWorks DXF exports." },
    { id: "Propeller_Bambu_Studio_Slicing", type: "photo", w: 600, h: 800, category: "fabrication", kind: "Photo", title: "Propeller in Bambu Studio", caption: "The five-blade propeller STL placed on the A1 mini textured PEI plate, ready to slice." },
    { id: "A1_Mini_Printing_Propeller", type: "photo", w: 450, h: 800, category: "fabrication", kind: "Video still", title: "A1 mini printing the propeller", caption: "Bambu Lab A1 mini printing the propeller blades in white PLA (still from the video)." }
  ];

  // ---------------------------------------------------------------------------
  // Quiz (Dive lab > Quiz). answer = index of the correct option.
  // ---------------------------------------------------------------------------
  const QUIZ = [
    {
      q: "In tank test 01 the hull floated with its top above the water. What does that tell us?",
      options: [
        "The hull is leaking",
        "Its weight is less than the buoyancy it would get fully submerged, so it needs ballast to dive",
        "The motors are too weak",
        "The tether is pulling it up"
      ],
      answer: 1,
      why: "A sealed, air-filled pipe displaces a lot of water for its weight. Floating high confirms the hull is closed and shows how much ballast is still needed."
    },
    {
      q: "Where should the ballast go to keep the hull level and stop it rolling?",
      options: ["On top, at the front", "Low and centred", "Hanging from the tether", "Inside one thruster pod"],
      answer: 1,
      why: "Weight placed low and centred puts the centre of gravity below the centre of buoyancy, which keeps the hull upright and level."
    },
    {
      q: "What is the threaded access cap for?",
      options: [
        "It holds the propeller",
        "It lets water in so the sub can dive",
        "Opening the hull to add ballast or parts, then sealing it again",
        "It is the motor's power switch"
      ],
      answer: 2,
      why: "The grey threaded adapter and white screw-in plug make a reusable opening without cutting the hull."
    },
    {
      q: "How do you make a DC thruster push the other way?",
      options: ["Reverse the motor polarity", "Turn the propeller around", "Add more ballast", "Use a longer tether"],
      answer: 0,
      why: "Swapping the supply polarity reverses the motor's rotation, and so the direction of thrust."
    },
    {
      q: "Why does this prototype use a tether?",
      options: [
        "To tow it behind a boat",
        "To measure the depth",
        "To bring power and switching from the surface, so no battery needs sealing in the hull",
        "To make it heavier"
      ],
      answer: 2,
      why: "Power and switching stay dry on the surface. The tether also doubles as a retrieval line."
    },
    {
      q: "Which machine printed the 5-blade, Ø 60 mm propeller?",
      options: ["CO2 laser cutter", "Bambu Lab A1 mini", "CNC lathe", "It was bought from a shop"],
      answer: 1,
      why: "The propeller went SolidWorks → STL → Bambu Studio → Bambu Lab A1 mini, in white PLA."
    },
    {
      q: "Which file type goes to the laser cutter for the flat parts?",
      options: ["STL", "DXF", "MP4", "CSV"],
      answer: 1,
      why: "Flat parts are exported as DXF (1:1, mm). STL is for the 3D printer."
    },
    {
      q: "A closed hull 90 mm across and 1000 mm long, fully under fresh water, displaces about…",
      options: ["0.6 L", "6.4 L", "64 L", "9 L"],
      answer: 1,
      why: "V = πD²L/4 = π × 0.09² × 1.0 / 4 ≈ 0.00636 m³ ≈ 6.4 L, so up to about 6.4 kg of buoyancy."
    }
  ];

  // ---------------------------------------------------------------------------
  // Project status (Home + About > Status).
  // ---------------------------------------------------------------------------
  const STATUS = {
    done: [
      "SolidWorks hull model",
      "uPVC hull with fixed end cap",
      "Threaded access cap fitted",
      "Sealed DC-motor thruster pods",
      "Pods strapped and wiring routed",
      "Tether to surface power",
      "First tank test (float)",
      "CAD updated to the twin-thruster layout",
      "5-blade propeller printed on the Bambu Lab A1 mini"
    ],
    doing: [
      "Leak test of the closed hull",
      "Ballast and trim for neutral buoyancy",
      "Submerged thruster run",
      "Laser-cut cradles, fins and ballast tray (DXF from SolidWorks)",
      "Fit and water-test the printed propellers"
    ],
    planned: [
      "Record dimensions, mass and motor ratings",
      "Direction / depth control from the surface",
      "Onboard camera and light",
      "Upload SolidWorks files, DXF and STL exports"
    ]
  };

  // Next test plan (About > Testing).
  const TESTS = [
    { name: "Leak test", method: "Hold the closed hull fully under water for a set time; open it and check for water inside. Repeat after every reseal.", record: "Time under water, water found (yes / no)" },
    { name: "Ballast and trim", method: "Add weight in steps, low in the hull, until it just floats level; then trim end to end.", record: "Ballast mass" },
    { name: "Thrust and speed", method: "Time a run over a marked distance in the tank.", record: "Distance, time, supply voltage" },
    { name: "Dive and surface", method: "Check the thrusters can take the trimmed hull down and bring it back up.", record: "Pass / fail, notes" },
    { name: "Electrical", method: "Measure motor current at the surface supply; check the tether for heating.", record: "Voltage, current" }
  ];

  // Pre-test safety checklist (About > Testing). Interactive, saved in the browser.
  const SAFETY = [
    "Surface power supply, switches and battery are away from the tank and dry. Low voltage only.",
    "Mains power is never connected to the tether.",
    "Power is disconnected before handling the vehicle, propellers or wiring.",
    "Fingers are clear of the propellers whenever it is powered.",
    "Testing in a supervised tank, with the tether kept as a retrieval line.",
    "After the wet test: seals, cable entries and the threaded cap dried and inspected."
  ];

  // Engineering record (About > Team & docs). href is relative to the repository root.
  const DOCS = [
    { title: "Project overview", href: "docs/project-overview.md", note: "Problem, aim and scope" },
    { title: "Working principle", href: "docs/working-principle.md", note: "Buoyancy, trim, propulsion, sealing" },
    { title: "Design and materials", href: "docs/design-and-materials.md", note: "Specification and bill of materials" },
    { title: "Fabrication log", href: "docs/fabrication-log.md", note: "Every build step with photos" },
    { title: "Testing and results", href: "docs/testing-and-results.md", note: "Tank test 01 and the next tests" },
    { title: "Safety", href: "docs/safety.md", note: "Rules for wet testing" },
    { title: "References", href: "docs/references.md", note: "Books and build guides" }
  ];

  const REFERENCES = [
    "Archimedes' principle and buoyancy: any first-year engineering mechanics / fluid mechanics text.",
    "Christ, R. D. & Wernli, R. L. The ROV Manual: A User Guide for Remotely Operated Vehicles. Butterworth-Heinemann.",
    "Moore, S. W., Bohm, H. & Jensen, V. Underwater Robotics: Science, Design & Fabrication. MATE Center.",
    "SeaPerch programme: open build guides for PVC-frame student ROVs."
  ];

  window.SUB = {
    PROJECT,
    PARTS,
    STEPS,
    CATEGORIES,
    MEDIA,
    QUIZ,
    STATUS,
    TESTS,
    SAFETY,
    DOCS,
    REFERENCES
  };
})();
