/*
 * Dive lab view:
 *   1. Float or sink?  Buoyancy / ballast / trim simulator for a closed cylindrical hull.
 *   2. Drive it        Top-view game: steer with the two thrusters through checkpoint rings.
 *   3. Quiz            Eight questions with instant feedback.
 */
(function () {
  "use strict";

  const App = window.App;
  const { $, $$, el, icon, store, setPath, toast, selectTab, wireTabs } = App;
  const { QUIZ } = window.SUB;

  const SVG_NS = "http://www.w3.org/2000/svg";
  let root;
  let tab = "float";
  let active = false;

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      node.setAttribute(key, value);
    }
    return node;
  }

  function setRangeFill(range) {
    const min = Number(range.min);
    const max = Number(range.max);
    const pct = ((Number(range.value) - min) / (max - min)) * 100;
    range.style.setProperty("--fill", pct + "%");
  }

  // ===========================================================================
  // 1. FLOAT OR SINK
  // ===========================================================================
  const G = 9.81;
  const EXAMPLE = { d: 90, l: 1000, m: 2.5, b: 0, pos: 0, rho: 1000 };
  const TANK = { surface: 140, floor: 420, centerX: 400, maxLength: 560, maxDiameter: 110 };

  const sim = {
    inputs: Object.assign({}, EXAMPLE),
    result: null,
    scale: 1,
    y: null,
    vy: 0,
    angle: 0,
    va: 0,
    frame: null,
    last: 0,
    time: 0,
    bubbles: [],
    lastBubble: 0
  };

  // Area of a circle of radius r below a waterline, when the lowest point is h below it.
  function segmentArea(h, r) {
    if (h <= 0) {
      return 0;
    }
    if (h >= 2 * r) {
      return Math.PI * r * r;
    }
    const d = r - h;
    return r * r * Math.acos(d / r) - d * Math.sqrt(r * r - d * d);
  }

  // Distance from the circle centre down to the centroid of that submerged segment.
  function segmentCentroidDepth(h, r) {
    const area = segmentArea(h, r);
    if (area <= 0) {
      return r;
    }
    const d = Math.max(-r, Math.min(r, r - h));
    return (2 / 3) * Math.pow(r * r - d * d, 1.5) / area;
  }

  // Floating equilibrium of a closed cylinder (radius r, length len, mass in kg) with its
  // centre of gravity xG metres from mid-length (+ = towards the rear / access cap).
  // Returns draft at mid-length h0 (m) and trim angle theta (rad, + = rear down).
  function solveFloating(r, len, mass, rho, xG) {
    const slices = 72;
    const dx = len / slices;
    const xs = [];
    for (let i = 0; i < slices; i += 1) {
      xs.push(-len / 2 + (i + 0.5) * dx);
    }
    const targetVolume = mass / rho;

    function integrate(h0, slope) {
      let volume = 0;
      let moment = 0;
      for (const x of xs) {
        const a = segmentArea(h0 + x * slope, r) * dx;
        volume += a;
        moment += a * x;
      }
      return [volume, moment];
    }

    function draftFor(slope) {
      let lo = -(len / 2) * Math.abs(slope);
      let hi = 2 * r + (len / 2) * Math.abs(slope);
      for (let k = 0; k < 46; k += 1) {
        const mid = (lo + hi) / 2;
        if (integrate(mid, slope)[0] < targetVolume) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return (lo + hi) / 2;
    }

    function buoyancyCentre(slope) {
      const h0 = draftFor(slope);
      const [volume, moment] = integrate(h0, slope);
      return { h0, x: volume > 0 ? moment / volume : 0 };
    }

    if (Math.abs(xG) < 1e-9) {
      return { h0: draftFor(0), theta: 0, clamped: false };
    }
    const maxSlope = Math.min((2 * r) / len * 1.25, Math.tan(0.5));
    let lo = -maxSlope;
    let hi = maxSlope;
    const upper = buoyancyCentre(hi);
    if (upper.x <= xG) {
      return { h0: upper.h0, theta: Math.atan(hi), clamped: true };
    }
    const lower = buoyancyCentre(lo);
    if (lower.x >= xG) {
      return { h0: lower.h0, theta: Math.atan(lo), clamped: true };
    }
    for (let k = 0; k < 40; k += 1) {
      const mid = (lo + hi) / 2;
      if (buoyancyCentre(mid).x < xG) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    const slope = (lo + hi) / 2;
    return { h0: buoyancyCentre(slope).h0, theta: Math.atan(slope), clamped: false };
  }

  function computeFloat() {
    const { d, l, m, b, pos, rho } = sim.inputs;
    const r = d / 2000;
    const len = l / 1000;
    const volume = Math.PI * r * r * len;
    const mass = m + b;
    const maxBuoyancy = rho * G * volume;
    const weight = mass * G;
    const ballastForNeutral = rho * volume - m;
    const ratio = mass / (rho * volume);
    const xBallast = (pos / 100) * 0.9 * len;
    const xG = mass > 0 ? (b * xBallast) / mass : 0;

    const out = { r, len, volume, mass, maxBuoyancy, weight, ballastForNeutral, ratio, xBallast, xG, rho };
    if (Math.abs(ratio - 1) <= 0.02) {
      out.state = "neutral";
      out.h0 = 2 * r;
      out.theta = 0;
      out.buoyancy = weight;
    } else if (ratio < 1) {
      out.state = "floats";
      const solution = solveFloating(r, len, mass, rho, xG);
      out.h0 = solution.h0;
      out.theta = solution.theta;
      out.clamped = solution.clamped;
      out.buoyancy = weight;
    } else {
      out.state = "sinks";
      out.h0 = 2 * r;
      out.theta = 0;
      out.buoyancy = maxBuoyancy;
    }
    return out;
  }

  function fmt(value, digits) {
    return value.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function describeFloat(res) {
    $("#r-volume").textContent = fmt(res.volume * 1000, 2) + " L";
    $("#r-fbmax").textContent = fmt(res.maxBuoyancy, 1) + " N";
    $("#r-weight").textContent = fmt(res.weight, 1) + " N";
    $("#r-ballast").textContent = res.ballastForNeutral > 0 ? fmt(res.ballastForNeutral, 2) + " kg" : "none";

    const badge = $("#float-badge");
    const verdict = $("#float-verdict");
    badge.className = "verdict-badge " + res.state;
    verdict.className = "verdict " + res.state;

    if (res.state === "floats") {
      const pct = res.ratio * 100;
      const freeboard = (2 * res.r - res.h0) * 1000;
      const more = res.ballastForNeutral - sim.inputs.b;
      const deg = (res.theta * 180) / Math.PI;
      $("#r-sub").textContent = fmt(pct, 0) + " %";
      $("#r-trim").textContent = Math.abs(deg) < 0.05 ? "level" : fmt(Math.abs(deg), 1) + "° " + (deg > 0 ? "rear down" : "front down");
      badge.textContent = "Floats";
      let text = "Floats: " + fmt(pct, 0) + " % of the hull volume is under water and the top sits about " + fmt(Math.max(0, freeboard), 0) + " mm above the surface (at mid-length). Add about " + fmt(more, 2) + " kg more ballast, low and centred, to reach neutral.";
      if (pct < 60) {
        text += " That is what tank test 01 shows: the top of the hull rides above the water.";
      }
      if (res.clamped) {
        text += " The ballast is so far to one end that one end dips right under: move it towards the middle.";
      }
      verdict.textContent = text;
    } else if (res.state === "neutral") {
      $("#r-sub").textContent = "100 %";
      $("#r-trim").textContent = "not modelled";
      badge.textContent = "Neutral";
      verdict.textContent = "Neutral: within 2 % of neutral buoyancy, so it hovers. The thrusters only need small forces to take it down or bring it up. Fine-trim in the tank.";
    } else {
      $("#r-sub").textContent = "100 %";
      $("#r-trim").textContent = "on the floor";
      badge.textContent = "Sinks";
      verdict.textContent = "Sinks: " + fmt(res.weight - res.maxBuoyancy, 1) + " N too heavy. Remove about " + fmt(res.mass - res.rho * res.volume, 2) + " kg of ballast, or add flotation.";
    }
  }

  // Draw the hull (in its own frame) whenever the inputs change.
  function drawHull(res) {
    const group = $("#tank-sub");
    group.textContent = "";
    sim.scale = Math.min(TANK.maxLength / res.len, TANK.maxDiameter / (2 * res.r));
    const s = sim.scale;
    const half = (res.len * s) / 2;
    const rad = res.r * s;

    const body = svgEl("g", { id: "tank-body" });
    // Thruster pods (for recognition only; not in the maths).
    body.append(
      svgEl("circle", { class: "tank-grey", cx: (-half + 0.16 * half * 2).toFixed(1), cy: (rad + rad * 0.42).toFixed(1), r: (rad * 0.42).toFixed(1), opacity: "0.85" }),
      svgEl("rect", { class: "tank-grey", x: (half - 0.36 * half).toFixed(1), y: (rad + 2).toFixed(1), width: (0.26 * half).toFixed(1), height: (rad * 0.6).toFixed(1), rx: "4", opacity: "0.85" })
    );
    // Hull, front end cap (left) and threaded access cap (right).
    body.append(
      svgEl("rect", { class: "tank-hull", x: (-half).toFixed(1), y: (-rad).toFixed(1), width: (2 * half).toFixed(1), height: (2 * rad).toFixed(1), rx: "3" }),
      svgEl("rect", { class: "tank-hull", x: (-half - 7).toFixed(1), y: (-rad - 3).toFixed(1), width: "15", height: (2 * rad + 6).toFixed(1), rx: "5" }),
      svgEl("rect", { class: "tank-grey", x: (half - 4).toFixed(1), y: (-rad - 4).toFixed(1), width: "14", height: (2 * rad + 8).toFixed(1), rx: "2" }),
      svgEl("rect", { class: "tank-hull", x: (half + 10).toFixed(1), y: (-rad + 3).toFixed(1), width: "8", height: (2 * rad - 6).toFixed(1), rx: "3" })
    );
    // Ballast block inside the hull, drawn as if the pipe were see-through.
    if (sim.inputs.b > 0) {
      const width = Math.min(Math.max(12, 10 + sim.inputs.b * 7), half * 0.7);
      const height = Math.max(5, rad * 0.55);
      body.append(
        svgEl("rect", {
          class: "tank-ballast",
          x: (res.xBallast * s - width / 2).toFixed(1),
          y: (rad - height - 3).toFixed(1),
          width: width.toFixed(1),
          height: height.toFixed(1),
          rx: "2"
        })
      );
    }
    group.append(body, svgEl("g", { id: "tank-forces" }));
  }

  // Place the hull and the force arrows for the current animated position.
  function placeHull() {
    const res = sim.result;
    const body = $("#tank-body");
    if (!res || !body) {
      return;
    }
    body.setAttribute("transform", "translate(" + TANK.centerX + " " + sim.y.toFixed(2) + ") rotate(" + sim.angle.toFixed(3) + ")");

    const s = sim.scale;
    const rad = res.r * s;
    const a = (sim.angle * Math.PI) / 180;
    const toWorld = (x, y) => [TANK.centerX + x * Math.cos(a) - y * Math.sin(a), sim.y + x * Math.sin(a) + y * Math.cos(a)];

    const xG = res.xG * s;
    let bx = 0;
    let by = 0;
    if (res.state === "floats") {
      bx = xG;
      by = Math.min(rad, segmentCentroidDepth(res.h0, res.r) * s);
    }
    const [gx, gy] = toWorld(xG, 0);
    const [cbx, cby] = toWorld(bx, by);
    const maxForce = Math.max(res.weight, res.buoyancy);
    const scaleForce = 78 / maxForce;
    const up = res.buoyancy * scaleForce;
    const down = res.weight * scaleForce;

    const forces = $("#tank-forces");
    forces.textContent = "";
    forces.append(
      svgEl("path", { class: "tank-force up", d: "M" + cbx.toFixed(1) + " " + cby.toFixed(1) + " V" + (cby - up).toFixed(1), "marker-end": "url(#m-tank-up)" }),
      svgEl("path", { class: "tank-force down", d: "M" + (gx + 14).toFixed(1) + " " + gy.toFixed(1) + " V" + (gy + down).toFixed(1), "marker-end": "url(#m-tank-down)" }),
      svgEl("circle", { class: "tank-dot-b", cx: cbx.toFixed(1), cy: cby.toFixed(1), r: "5" }),
      svgEl("circle", { class: "tank-dot-g", cx: (gx + 14).toFixed(1), cy: gy.toFixed(1), r: "5" })
    );
    const label = (x, y, text) => {
      const node = svgEl("text", { class: "tank-mark", x: x.toFixed(1), y: y.toFixed(1) });
      node.textContent = text;
      return node;
    };
    forces.append(label(cbx - 26, cby - up + 4, "B"), label(gx + 24, gy + down + 2, "W"));
  }

  function targetFor(res) {
    const s = sim.scale;
    if (res.state === "floats") {
      return { y: TANK.surface + (res.h0 - res.r) * s, angle: (res.theta * 180) / Math.PI };
    }
    if (res.state === "neutral") {
      return { y: (TANK.surface + TANK.floor) / 2 + 12, angle: 0 };
    }
    return { y: TANK.floor - res.r * s - 2, angle: 0 };
  }

  function spawnBubbles(count) {
    const group = $("#tank-bubbles");
    if (!group || App.reducedMotion.matches) {
      return;
    }
    const half = sim.result ? (sim.result.len * sim.scale) / 2 : 200;
    for (let i = 0; i < count; i += 1) {
      const node = svgEl("circle", { class: "tank-bubble", r: (2 + Math.random() * 3).toFixed(1) });
      group.append(node);
      sim.bubbles.push({
        node,
        x: TANK.centerX + (Math.random() * 2 - 1) * half * 0.8,
        y: sim.y + 6,
        vy: -(30 + Math.random() * 40),
        phase: Math.random() * 6
      });
    }
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - (sim.last || now)) / 1000);
    sim.last = now;
    sim.time += dt;
    const res = sim.result;
    const target = targetFor(res);
    let bob = 0;
    if (!App.reducedMotion.matches) {
      if (res.state === "floats") {
        bob = Math.sin(sim.time * 1.7) * 1.4;
      } else if (res.state === "neutral") {
        bob = Math.sin(sim.time * 0.9) * 4;
      }
    }
    // Critically damped spring towards the target position and angle.
    const k = 26;
    const c = 2 * Math.sqrt(k);
    sim.vy += (k * (target.y + bob - sim.y) - c * sim.vy) * dt;
    sim.y += sim.vy * dt;
    sim.va += (k * (target.angle - sim.angle) - c * sim.va) * dt;
    sim.angle += sim.va * dt;
    placeHull();

    // Bubbles while sinking quickly.
    if (Math.abs(sim.vy) > 25 && now - sim.lastBubble > 120) {
      sim.lastBubble = now;
      spawnBubbles(2);
    }
    sim.bubbles = sim.bubbles.filter((bubble) => {
      bubble.y += bubble.vy * dt;
      bubble.phase += dt * 4;
      const x = bubble.x + Math.sin(bubble.phase) * 3;
      if (bubble.y < TANK.surface + 2) {
        bubble.node.remove();
        return false;
      }
      bubble.node.setAttribute("cx", x.toFixed(1));
      bubble.node.setAttribute("cy", bubble.y.toFixed(1));
      return true;
    });

    sim.frame = requestAnimationFrame(tick);
  }

  function startFloat() {
    cancelAnimationFrame(sim.frame);
    sim.last = 0;
    sim.frame = requestAnimationFrame(tick);
  }

  function stopFloat() {
    cancelAnimationFrame(sim.frame);
    sim.frame = null;
  }

  function updateFloat(options) {
    const opts = options || {};
    const previous = sim.result;
    sim.result = computeFloat();
    drawHull(sim.result);
    describeFloat(sim.result);
    if (sim.y === null || opts.jump || !sim.frame) {
      const target = targetFor(sim.result);
      sim.y = target.y;
      sim.angle = target.angle;
      sim.vy = 0;
      sim.va = 0;
    }
    if (previous && previous.mass !== sim.result.mass) {
      spawnBubbles(3);
    }
    placeHull();
    syncInputs();
  }

  const FIELDS = [
    { key: "d", range: "#f-d", number: "#f-d-n", min: 40, max: 200 },
    { key: "l", range: "#f-l", number: "#f-l-n", min: 200, max: 2000 },
    { key: "m", range: "#f-m", number: "#f-m-n", min: 0.1, max: 20 },
    { key: "b", range: "#f-b", number: "#f-b-n", min: 0, max: 20 }
  ];

  function syncInputs() {
    FIELDS.forEach((field) => {
      const range = $(field.range);
      const number = $(field.number);
      const value = sim.inputs[field.key];
      if (document.activeElement !== number) {
        number.value = String(Math.round(value * 100) / 100);
      }
      range.value = String(value);
      setRangeFill(range);
    });
    const pos = $("#f-pos");
    pos.value = String(sim.inputs.pos);
    setRangeFill(pos);
    const p = sim.inputs.pos;
    $("#f-pos-out").textContent = p === 0 ? "Centred" : Math.abs(p) + " % to the " + (p > 0 ? "rear" : "front");
    $$("[data-water]", root).forEach((button) => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.water) === sim.inputs.rho));
    });
  }

  function initFloat() {
    const saved = store.get("floatInputs", null);
    if (saved && typeof saved === "object") {
      Object.keys(EXAMPLE).forEach((key) => {
        if (typeof saved[key] === "number" && isFinite(saved[key])) {
          sim.inputs[key] = saved[key];
        }
      });
    }
    FIELDS.forEach((field) => {
      const range = $(field.range);
      const number = $(field.number);
      range.addEventListener("input", () => {
        sim.inputs[field.key] = Number(range.value);
        changed();
      });
      number.addEventListener("input", () => {
        const value = parseFloat(number.value);
        if (isFinite(value) && value >= field.min && value <= field.max) {
          sim.inputs[field.key] = value;
          changed();
        }
      });
      number.addEventListener("change", () => {
        const value = parseFloat(number.value);
        sim.inputs[field.key] = Math.min(field.max, Math.max(field.min, isFinite(value) ? value : sim.inputs[field.key]));
        number.value = String(sim.inputs[field.key]);
        changed();
      });
    });
    $("#f-pos").addEventListener("input", (event) => {
      sim.inputs.pos = Number(event.target.value);
      changed();
    });
    $$("[data-water]", root).forEach((button) => {
      button.addEventListener("click", () => {
        sim.inputs.rho = Number(button.dataset.water);
        changed();
      });
    });
    $$("[data-preset]", root).forEach((button) => {
      button.addEventListener("click", () => {
        if (button.dataset.preset === "example") {
          sim.inputs = Object.assign({}, EXAMPLE);
          toast("Example hull loaded: 90 mm × 1000 mm, 2.5 kg");
        } else if (button.dataset.preset === "neutral") {
          const r = sim.inputs.d / 2000;
          const volume = Math.PI * r * r * (sim.inputs.l / 1000);
          const needed = sim.inputs.rho * volume - sim.inputs.m;
          if (needed <= 0) {
            toast("Already heavier than neutral: no ballast needed");
            sim.inputs.b = 0;
          } else if (needed > 20) {
            toast("Needs more than 20 kg of ballast: try a smaller hull");
            sim.inputs.b = 20;
          } else {
            sim.inputs.b = Math.round(needed * 20) / 20;
            sim.inputs.pos = 0;
            toast("Ballast set to " + fmt(sim.inputs.b, 2) + " kg, centred");
          }
        }
        changed();
      });
    });
    updateFloat({ jump: true });
  }

  function changed() {
    updateFloat();
    store.set("floatInputs", sim.inputs);
  }

  // ===========================================================================
  // 2. DRIVE IT (top view)
  // ===========================================================================
  const WORLD = { w: 1000, h: 560 };
  const PHYS = { surge: 150, surgeDrag: 0.95, sway: 55, swayDrag: 3.2, yaw: 2.6, yawDrag: 2.4 };
  const MAX_SPEED = PHYS.surge / PHYS.surgeDrag;
  const HULL = { front: 128, rear: 150, half: 17 };

  const drive = {
    canvas: null,
    ctx: null,
    dpr: 1,
    scale: 1,
    colors: {},
    sub: null,
    keys: new Set(),
    pads: { t1: 0, t2: 0 },
    input: { t1: 0, t2: 0 },
    rings: [],
    started: false,
    done: false,
    startTime: 0,
    elapsed: 0,
    particles: [],
    frame: null,
    last: 0,
    spin: 0
  };

  function readColors() {
    const css = getComputedStyle(document.documentElement);
    const get = (name) => css.getPropertyValue(name).trim();
    drive.colors = {
      waterTop: get("--water-top"),
      waterBottom: get("--water-bottom"),
      accent: get("--accent"),
      warm: get("--warm"),
      ok: get("--ok"),
      pipe: get("--pipe"),
      pipeLo: get("--pipe-lo"),
      pipeStroke: get("--pipe-stroke"),
      greyHi: get("--grey-hi"),
      greyLo: get("--grey-lo")
    };
  }

  function newMission() {
    drive.sub = { x: 210, y: WORLD.h / 2, psi: 0, u: 0, v: 0, r: 0 };
    drive.rings = [];
    let guard = 0;
    while (drive.rings.length < 3 && guard < 500) {
      guard += 1;
      const ring = { x: 160 + Math.random() * (WORLD.w - 320), y: 110 + Math.random() * (WORLD.h - 220), got: false, pop: 0 };
      const farFromSub = Math.hypot(ring.x - drive.sub.x, ring.y - drive.sub.y) > 260;
      const farFromRings = drive.rings.every((other) => Math.hypot(other.x - ring.x, other.y - ring.y) > 230);
      if (farFromSub && farFromRings) {
        drive.rings.push(ring);
      }
    }
    drive.started = false;
    drive.done = false;
    drive.elapsed = 0;
    drive.particles = [];
    $("#drive-msg").textContent = "Press ↑ (or Forward) to start. ← → swing the front.";
    updateHud();
  }

  function resizeCanvas() {
    const wrap = $("#drive-wrap");
    const width = wrap.clientWidth;
    if (!width) {
      return;
    }
    const height = width * (WORLD.h / WORLD.w);
    drive.dpr = Math.min(2, window.devicePixelRatio || 1);
    drive.canvas.width = Math.round(width * drive.dpr);
    drive.canvas.height = Math.round(height * drive.dpr);
    drive.canvas.style.height = height + "px";
    drive.scale = width / WORLD.w;
    drawDrive();
  }

  function combineInput() {
    let t1 = drive.pads.t1;
    let t2 = drive.pads.t2;
    if (drive.keys.has("up")) {
      t2 = 1;
    }
    if (drive.keys.has("down")) {
      t2 = drive.keys.has("up") ? 0 : -1;
    }
    if (drive.keys.has("left")) {
      t1 = -1;
    }
    if (drive.keys.has("right")) {
      t1 = drive.keys.has("left") ? 0 : 1;
    }
    drive.input.t1 = t1;
    drive.input.t2 = t2;
    $$("[data-thrust]", root).forEach((button) => {
      const [motor, sign] = [button.dataset.thrust.slice(0, 2), button.dataset.thrust.slice(2)];
      const value = drive.input[motor];
      button.classList.toggle("is-on", (sign === "+" && value > 0) || (sign === "-" && value < 0));
    });
  }

  function emit(localX, localY, jetX, jetY) {
    if (App.reducedMotion.matches || drive.particles.length > 220) {
      return;
    }
    const s = drive.sub;
    const c = Math.cos(s.psi);
    const n = Math.sin(s.psi);
    const wx = s.x + localX * c - localY * n;
    const wy = s.y + localX * n + localY * c;
    const vx = jetX * c - jetY * n;
    const vy = jetX * n + jetY * c;
    drive.particles.push({
      x: wx,
      y: wy,
      vx: vx + (Math.random() - 0.5) * 40,
      vy: vy + (Math.random() - 0.5) * 40,
      life: 0.9,
      r: 2 + Math.random() * 3
    });
  }

  function distanceToHull(px, py) {
    const s = drive.sub;
    const c = Math.cos(s.psi);
    const n = Math.sin(s.psi);
    const dx = px - s.x;
    const dy = py - s.y;
    const along = Math.max(-HULL.rear + 10, Math.min(HULL.front - 10, dx * c + dy * n));
    const cx = s.x + along * c;
    const cy = s.y + along * n;
    return Math.hypot(px - cx, py - cy);
  }

  function stepDrive(dt) {
    const s = drive.sub;
    const { t1, t2 } = drive.input;
    if (!drive.started && (t1 !== 0 || t2 !== 0)) {
      drive.started = true;
      drive.startTime = performance.now();
      $("#drive-msg").textContent = "";
    }

    s.u += (PHYS.surge * t2 - PHYS.surgeDrag * s.u) * dt;
    s.v += (PHYS.sway * t1 - PHYS.swayDrag * s.v) * dt;
    s.r += (PHYS.yaw * t1 - PHYS.yawDrag * s.r) * dt;
    s.psi += s.r * dt;
    const c = Math.cos(s.psi);
    const n = Math.sin(s.psi);
    s.x += (s.u * c - s.v * n) * dt;
    s.y += (s.u * n + s.v * c) * dt;

    // Keep the bow and the stern inside the tank walls.
    const margin = 16;
    [HULL.front, -HULL.rear].forEach((offset) => {
      const px = s.x + offset * c;
      const py = s.y + offset * n;
      let ox = 0;
      let oy = 0;
      if (px < margin) {
        ox = margin - px;
      } else if (px > WORLD.w - margin) {
        ox = WORLD.w - margin - px;
      }
      if (py < margin) {
        oy = margin - py;
      } else if (py > WORLD.h - margin) {
        oy = WORLD.h - margin - py;
      }
      if (ox || oy) {
        s.x += ox;
        s.y += oy;
        s.u *= 0.35;
        s.v *= 0.35;
        s.r *= 0.6;
      }
    });

    // Water jets from the propellers (opposite to the thrust).
    drive.spin += dt * 30;
    if (t2 !== 0 && Math.random() < 0.8) {
      emit(-HULL.rear + 26, 0, -t2 * 160, 0);
    }
    if (t1 !== 0 && Math.random() < 0.8) {
      emit(78, 46, 0, -t1 * 150);
    }
    drive.particles = drive.particles.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      return p.life > 0;
    });

    // Rings.
    drive.rings.forEach((ring) => {
      if (!ring.got && distanceToHull(ring.x, ring.y) < 28) {
        ring.got = true;
        ring.pop = 0.6;
        const left = drive.rings.filter((other) => !other.got).length;
        if (left > 0) {
          toast(left === 1 ? "Ring collected: 1 to go" : "Ring collected: " + left + " to go");
        }
      }
      if (ring.pop > 0) {
        ring.pop -= dt;
      }
    });
    if (drive.started && !drive.done) {
      drive.elapsed = (performance.now() - drive.startTime) / 1000;
      if (drive.rings.every((ring) => ring.got)) {
        drive.done = true;
        const best = store.get("driveBest", null);
        const isBest = best === null || drive.elapsed < best;
        if (isBest) {
          store.set("driveBest", Math.round(drive.elapsed * 10) / 10);
        }
        $("#drive-msg").textContent = "Mission complete in " + drive.elapsed.toFixed(1) + " s" + (isBest ? ": new best!" : ". Best: " + best.toFixed(1) + " s");
      }
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawDrive() {
    const ctx = drive.ctx;
    if (!ctx || !drive.sub) {
      return;
    }
    const col = drive.colors;
    const k = drive.dpr * drive.scale;
    ctx.setTransform(k, 0, 0, k, 0, 0);

    // Water and floor tiles.
    const gradient = ctx.createLinearGradient(0, 0, 0, WORLD.h);
    gradient.addColorStop(0, col.waterTop);
    gradient.addColorStop(1, col.waterBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WORLD.w, WORLD.h);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 80; x < WORLD.w; x += 80) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD.h);
    }
    for (let y = 80; y < WORLD.h; y += 80) {
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD.w, y);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, WORLD.w - 6, WORLD.h - 6);

    // Rings.
    drive.rings.forEach((ring, i) => {
      if (ring.got && ring.pop <= 0) {
        return;
      }
      const grow = ring.got ? 1 + (0.6 - ring.pop) * 1.6 : 1;
      ctx.globalAlpha = ring.got ? Math.max(0, ring.pop / 0.6) : 1;
      ctx.lineWidth = 7;
      ctx.strokeStyle = col.warm;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, 36 * grow, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, 26 * grow, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = "700 18px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), ring.x, ring.y);
      ctx.globalAlpha = 1;
    });

    // Bubbles.
    drive.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life) * 0.8;
      ctx.strokeStyle = "rgba(225, 248, 255, 0.95)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // Submarine, top view. Local x points to the front (fixed end cap).
    const s = drive.sub;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.psi);

    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    roundRect(ctx, -HULL.rear + 6, -HULL.half + 8, HULL.rear + HULL.front, HULL.half * 2, 10);
    ctx.fill();

    // Thruster 2 pod under the rear of the hull (seen through it).
    ctx.fillStyle = col.greyLo;
    ctx.globalAlpha = 0.85;
    roundRect(ctx, -HULL.rear + 30, -12, 70, 24, 7);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Hull.
    const hullGradient = ctx.createLinearGradient(0, -HULL.half, 0, HULL.half);
    hullGradient.addColorStop(0, "#ffffff");
    hullGradient.addColorStop(0.5, col.pipe);
    hullGradient.addColorStop(1, col.pipeLo);
    ctx.fillStyle = hullGradient;
    ctx.strokeStyle = col.pipeStroke;
    ctx.lineWidth = 2;
    roundRect(ctx, -HULL.rear + 22, -HULL.half, HULL.rear + HULL.front - 36, HULL.half * 2, 5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(59, 130, 196, 0.55)";
    ctx.setLineDash([22, 8, 5, 8]);
    ctx.beginPath();
    ctx.moveTo(-90, 7);
    ctx.lineTo(80, 7);
    ctx.stroke();
    ctx.setLineDash([]);

    // Front end cap.
    ctx.fillStyle = hullGradient;
    ctx.strokeStyle = col.pipeStroke;
    roundRect(ctx, HULL.front - 18, -HULL.half - 3, 18, HULL.half * 2 + 6, 7);
    ctx.fill();
    ctx.stroke();

    // Threaded access cap at the rear: grey adapter + white plug.
    ctx.fillStyle = col.greyLo;
    roundRect(ctx, -HULL.rear + 10, -HULL.half - 4, 16, HULL.half * 2 + 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f3f6f8";
    roundRect(ctx, -HULL.rear, -HULL.half + 3, 11, HULL.half * 2 - 6, 3);
    ctx.fill();
    ctx.stroke();

    // Thruster 1 pod lying across the hull near the front, propeller on its end.
    ctx.fillStyle = col.greyHi;
    roundRect(ctx, 64, -36, 28, 74, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#f5c518";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(60, -20);
    ctx.lineTo(96, 20);
    ctx.moveTo(96, -20);
    ctx.lineTo(60, 20);
    ctx.stroke();
    const spin1 = drive.input.t1 !== 0 ? Math.abs(Math.sin(drive.spin)) : 1;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = col.pipeStroke;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(78, 44, 16 * (0.35 + 0.65 * spin1), 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Thruster 2 propeller, just ahead of the access cap.
    const spin2 = drive.input.t2 !== 0 ? Math.abs(Math.sin(drive.spin)) : 1;
    ctx.beginPath();
    ctx.ellipse(-HULL.rear + 30, 0, 3.5, 15 * (0.35 + 0.65 * spin2), 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.9;
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Little tags so the controls map to the hardware.
    ctx.font = "700 13px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tag = (text, x, y, on) => {
      ctx.fillStyle = on ? col.accent : "rgba(3, 18, 30, 0.75)";
      roundRect(ctx, x - 15, y - 10, 30, 20, 6);
      ctx.fill();
      ctx.fillStyle = on ? "#032830" : "#fff";
      ctx.fillText(text, x, y + 1);
    };
    tag("T1", 78, -50, drive.input.t1 !== 0);
    tag("T2", -HULL.rear + 64, 0, drive.input.t2 !== 0);
    ctx.restore();
  }

  function updateHud() {
    const { t1, t2 } = drive.input;
    const t2Label = $("#d-t2");
    const t1Label = $("#d-t1");
    t2Label.textContent = t2 > 0 ? "Forward" : t2 < 0 ? "Reverse" : "Off";
    t1Label.textContent = t1 > 0 ? "Front right" : t1 < 0 ? "Front left" : "Off";
    t2Label.classList.toggle("is-on", t2 !== 0);
    t1Label.classList.toggle("is-on", t1 !== 0);
    const speed = drive.sub ? Math.min(100, (Math.abs(drive.sub.u) / MAX_SPEED) * 100) : 0;
    $("#d-speed").textContent = Math.round(speed) + " %";
    const got = drive.rings.filter((ring) => ring.got).length;
    $("#d-rings").textContent = got + " / " + drive.rings.length;
    $("#d-time").textContent = drive.elapsed.toFixed(1) + " s";
    const best = store.get("driveBest", null);
    $("#d-best").textContent = best === null ? "–" : best.toFixed(1) + " s";
  }

  function driveLoop(now) {
    const dt = Math.min(1 / 30, (now - (drive.last || now)) / 1000);
    drive.last = now;
    stepDrive(dt);
    drawDrive();
    updateHud();
    drive.frame = requestAnimationFrame(driveLoop);
  }

  function startDrive() {
    readColors();
    resizeCanvas();
    cancelAnimationFrame(drive.frame);
    drive.last = 0;
    drive.frame = requestAnimationFrame(driveLoop);
  }

  function stopDrive() {
    cancelAnimationFrame(drive.frame);
    drive.frame = null;
    drive.keys.clear();
    drive.pads = { t1: 0, t2: 0 };
    combineInput();
  }

  const KEY_MAP = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    W: "up",
    s: "down",
    S: "down",
    a: "left",
    A: "left",
    d: "right",
    D: "right"
  };

  function driveKeysActive(event) {
    if (!active || tab !== "drive") {
      return false;
    }
    if (document.querySelector("dialog[open]")) {
      return false;
    }
    const target = event.target;
    return !(target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT"));
  }

  function initDrive() {
    drive.canvas = $("#drive-canvas");
    drive.ctx = drive.canvas.getContext("2d");
    newMission();

    document.addEventListener("keydown", (event) => {
      const action = KEY_MAP[event.key];
      if (!action || !driveKeysActive(event) || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      event.preventDefault();
      drive.keys.add(action);
      combineInput();
    });
    document.addEventListener("keyup", (event) => {
      const action = KEY_MAP[event.key];
      if (action) {
        drive.keys.delete(action);
        combineInput();
      }
    });
    window.addEventListener("blur", () => {
      drive.keys.clear();
      drive.pads = { t1: 0, t2: 0 };
      combineInput();
    });

    $$("[data-thrust]", root).forEach((button) => {
      const motor = button.dataset.thrust.slice(0, 2);
      const sign = button.dataset.thrust.endsWith("+") ? 1 : -1;
      const press = (event) => {
        event.preventDefault();
        if (button.setPointerCapture && event.pointerId !== undefined) {
          button.setPointerCapture(event.pointerId);
        }
        drive.pads[motor] = sign;
        combineInput();
      };
      const release = () => {
        if (drive.pads[motor] === sign) {
          drive.pads[motor] = 0;
          combineInput();
        }
      };
      button.addEventListener("pointerdown", press);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
      button.addEventListener("contextmenu", (event) => event.preventDefault());
      // Keyboard users: Space / Enter on a focused pad button gives a short burst.
      button.addEventListener("keydown", (event) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          drive.pads[motor] = sign;
          combineInput();
        }
      });
      button.addEventListener("keyup", release);
    });

    $("#drive-reset").addEventListener("click", () => {
      newMission();
      toast("New mission: 3 new rings");
    });

    if ("ResizeObserver" in window) {
      new ResizeObserver(() => {
        if (drive.frame) {
          resizeCanvas();
        }
      }).observe($("#drive-wrap"));
    }
    new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  // ===========================================================================
  // 3. QUIZ
  // ===========================================================================
  const quiz = { index: 0, score: 0, answered: false };

  function renderQuiz() {
    const box = $("#quiz");
    box.textContent = "";
    if (quiz.index >= QUIZ.length) {
      renderQuizResult(box);
      return;
    }
    const item = QUIZ[quiz.index];
    const options = el("div", { class: "quiz-options", role: "group", "aria-label": "Answers" });
    item.options.forEach((option, i) => {
      options.append(
        el(
          "button",
          { type: "button", class: "quiz-option", onclick: () => answerQuiz(i) },
          el("span", { class: "quiz-letter" }, "ABCD"[i]),
          el("span", null, option)
        )
      );
    });
    box.append(
      el("div", { class: "quiz-head" }, el("span", null, "Question " + (quiz.index + 1) + " of " + QUIZ.length), el("span", null, "Score " + quiz.score)),
      el("div", { class: "quiz-bar" }, el("i", { style: "width: " + (quiz.index / QUIZ.length) * 100 + "%" })),
      el("h2", { class: "quiz-q" }, item.q),
      options,
      el("p", { class: "quiz-why", id: "quiz-why", hidden: true }),
      el(
        "div",
        { class: "quiz-actions" },
        el("button", { type: "button", class: "btn btn-primary", id: "quiz-next", hidden: true, onclick: nextQuestion }, quiz.index === QUIZ.length - 1 ? "See my score" : "Next question", icon("arrow"))
      )
    );
    quiz.answered = false;
  }

  function answerQuiz(choice) {
    if (quiz.answered) {
      return;
    }
    quiz.answered = true;
    const item = QUIZ[quiz.index];
    const right = choice === item.answer;
    if (right) {
      quiz.score += 1;
    }
    $$(".quiz-option", $("#quiz")).forEach((button, i) => {
      button.disabled = true;
      if (i === item.answer) {
        button.classList.add("is-correct");
      } else if (i === choice) {
        button.classList.add("is-wrong");
      }
    });
    const why = $("#quiz-why");
    why.hidden = false;
    why.textContent = (right ? "Correct. " : "Not quite. ") + item.why;
    $(".quiz-head span:last-child", $("#quiz")).textContent = "Score " + quiz.score;
    const next = $("#quiz-next");
    next.hidden = false;
    next.focus();
  }

  function nextQuestion() {
    quiz.index += 1;
    renderQuiz();
  }

  function renderQuizResult(box) {
    const best = Math.max(store.get("quizBest", 0), quiz.score);
    store.set("quizBest", best);
    const total = QUIZ.length;
    const message =
      quiz.score === total
        ? "Perfect score. You could present this project yourself."
        : quiz.score >= total - 2
          ? "Great result. Check the explanations you missed and try again."
          : "Good start. Explore the parts and the build story, then have another go.";
    box.append(
      el(
        "div",
        { class: "quiz-result" },
        el("p", { class: "kicker" }, "Your score"),
        el("p", { class: "score-big" }, quiz.score + " / " + total),
        el("p", null, message),
        el("p", { class: "muted small" }, "Best in this browser: " + best + " / " + total),
        el(
          "div",
          { class: "quiz-actions" },
          el("button", { type: "button", class: "btn btn-primary", onclick: restartQuiz }, icon("reset"), "Try again"),
          el("a", { class: "btn btn-quiet", href: "#explore" }, icon("explore"), "Explore the parts")
        )
      )
    );
  }

  function restartQuiz() {
    quiz.index = 0;
    quiz.score = 0;
    renderQuiz();
  }

  // ===========================================================================
  // Tabs and lifecycle
  // ===========================================================================
  function showTab(id, options) {
    const opts = options || {};
    tab = selectTab(root, id);
    if (tab === "float" && active) {
      startFloat();
    } else {
      stopFloat();
    }
    if (tab === "drive" && active) {
      startDrive();
    } else {
      stopDrive();
    }
    if (!opts.keepPath) {
      setPath("lab/" + tab);
    }
  }

  function init() {
    root = $("#view-lab");
    wireTabs(root, (id) => showTab(id));
    initFloat();
    initDrive();
    renderQuiz();
  }

  function enter(params) {
    active = true;
    showTab(params[0] || tab, { keepPath: Boolean(params[0]) });
  }

  function leave() {
    active = false;
    stopFloat();
    stopDrive();
  }

  App.registerView("lab", { init, enter, leave });
})();
