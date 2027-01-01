const SOURCE_TYPES = new Set(["battery", "coin_cell", "aa_cell", "dc_supply"]);
const DIODE_TYPES = new Set(["diode", "schottky", "zener", "led", "power_led"]);
const TRANSISTOR_TYPES = new Set(["npn", "pnp", "nmos", "pmos"]);
const RESISTIVE_TYPES = new Set([
  "resistor",
  "potentiometer",
  "thermistor",
  "ldr",
  "fuse",
  "heater",
  "bulb",
  "motor",
  "buzzer",
  "speaker",
]);
const SWITCH_TYPES = new Set(["switch", "push_no", "push_nc", "slide_switch"]);

function solveCircuit(components, wires) {
  const result = {
    nodeVoltages: {},
    compResults: {},
    wireCurrents: {},
    error: null,
  };

  if (components.length === 0) return result;

  const parent = new Map();
  const find = (k) => {
    if (!parent.has(k)) parent.set(k, k);
    if (parent.get(k) !== k) parent.set(k, find(parent.get(k)));
    return parent.get(k);
  };

  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };

  const key = (x, y) => `${Math.round(x)},${Math.round(y)}`;

  for (const comp of components) {
    const def = COMPONENT_DEFS[comp.type];
    for (const pin of def.pins) {
      const pos = getPinWorldPos(comp, pin);
      find(key(pos.x, pos.y));
    }
  }

  for (const wire of wires) {
    union(key(wire.x1, wire.y1), key(wire.x2, wire.y2));
  }

  let groundRoot = null;
  for (const comp of components) {
    if (comp.type === "ground") {
      const pos = getPinWorldPos(comp, COMPONENT_DEFS.ground.pins[0]);
      groundRoot = find(key(pos.x, pos.y));
      break;
    }
  }

  if (!groundRoot) {
    const src = components.find((c) => SOURCE_TYPES.has(c.type));
    if (src) {
      const pos = getPinWorldPos(src, COMPONENT_DEFS[src.type].pins[1]);
      groundRoot = find(key(pos.x, pos.y));
    }
  }

  const rootToNode = new Map();
  let nodeCount = 0;
  for (const k of parent.keys()) {
    const r = find(k);
    if (r === groundRoot) {
      rootToNode.set(r, 0);
    } else if (!rootToNode.has(r)) {
      nodeCount++;
      rootToNode.set(r, nodeCount);
    }
  }

  const getNode = (x, y) => {
    const r = find(key(x, y));
    return rootToNode.has(r) ? rootToNode.get(r) : 0;
  };

  const diodeStates = {};
  for (const comp of components) {
    if (DIODE_TYPES.has(comp.type)) {
      diodeStates[comp.id] = true;
    }
  }

  let solution = null;
  let vSources = [];

  for (let i = 0; i < 6; i++) {
    vSources = [];
    for (const comp of components) {
      if (SOURCE_TYPES.has(comp.type)) {
        const def = COMPONENT_DEFS[comp.type];
        const p1 = getPinWorldPos(comp, def.pins[0]);
        const p2 = getPinWorldPos(comp, def.pins[1]);
        vSources.push({
          comp,
          n1: getNode(p1.x, p1.y),
          n2: getNode(p2.x, p2.y),
          voltage: Number(comp.props.voltage) || 0,
        });
      } else if (DIODE_TYPES.has(comp.type) && diodeStates[comp.id]) {
        const def = COMPONENT_DEFS[comp.type];
        const p1 = getPinWorldPos(comp, def.pins[0]);
        const p2 = getPinWorldPos(comp, def.pins[1]);
        vSources.push({
          comp,
          n1: getNode(p1.x, p1.y),
          n2: getNode(p2.x, p2.y),
          voltage: Number(comp.props.vf) || 0.7,
        });
      }
    }

    const size = nodeCount + vSources.length;
    if (size === 0) break;

    const A = Array.from({ length: size }, () => new Array(size).fill(0));
    const z = new Array(size).fill(0);

    for (let j = 0; j < nodeCount; j++) {
      A[j][j] += 1e-9;
    }

    const stampResistor = (n1, n2, R) => {
      const G = 1 / Math.max(R, 1e-4);
      if (n1 > 0) A[n1 - 1][n1 - 1] += G;
      if (n2 > 0) A[n2 - 1][n2 - 1] += G;
      if (n1 > 0 && n2 > 0) {
        A[n1 - 1][n2 - 1] -= G;
        A[n2 - 1][n1 - 1] -= G;
      }
    };

    for (const comp of components) {
      const def = COMPONENT_DEFS[comp.type];
      if (def.pins.length < 2) continue;
      const p1 = getPinWorldPos(comp, def.pins[0]);
      const p2 = getPinWorldPos(comp, def.pins[1]);
      const n1 = getNode(p1.x, p1.y);
      const n2 = getNode(p2.x, p2.y);

      if (RESISTIVE_TYPES.has(comp.type)) {
        stampResistor(n1, n2, Number(comp.props.resistance) || 100);
      } else if (SWITCH_TYPES.has(comp.type) && comp.props.closed) {
        stampResistor(n1, n2, 0.001);
      } else if (comp.type === "inductor" || comp.type === "ammeter") {
        stampResistor(n1, n2, 0.001);
      } else if (comp.type === "capacitor" || comp.type === "voltmeter") {
        stampResistor(n1, n2, 1e7);
      }
    }

    vSources.forEach((vs, idx) => {
      const row = nodeCount + idx;
      if (vs.n1 > 0) {
        A[vs.n1 - 1][row] += 1;
        A[row][vs.n1 - 1] += 1;
      }
      if (vs.n2 > 0) {
        A[vs.n2 - 1][row] -= 1;
        A[row][vs.n2 - 1] -= 1;
      }
      z[row] = vs.voltage;
    });

    solution = gaussianElimination(A, z);

    if (!solution) {
      result.error = "Circuit could not be solved. Check if it has short-circuits.";
      return result;
    }

    let changed = false;
    for (const comp of components) {
      if (!DIODE_TYPES.has(comp.type)) continue;
      const def = COMPONENT_DEFS[comp.type];
      const p1 = getPinWorldPos(comp, def.pins[0]);
      const p2 = getPinWorldPos(comp, def.pins[1]);
      const n1 = getNode(p1.x, p1.y);
      const n2 = getNode(p2.x, p2.y);
      const v1 = n1 === 0 ? 0 : solution[n1 - 1];
      const v2 = n2 === 0 ? 0 : solution[n2 - 1];
      const vf = Number(comp.props.vf) || 0.7;

      const vsIdx = vSources.findIndex((vs) => vs.comp.id === comp.id);
      if (diodeStates[comp.id] && vsIdx !== -1) {
        const current = solution[nodeCount + vsIdx];
        if (current < -1e-6) {
          diodeStates[comp.id] = false;
          changed = true;
        }
      } else if (!diodeStates[comp.id] && v1 - v2 > vf) {
        diodeStates[comp.id] = true;
        changed = true;
      }
    }

    if (!changed) break;
  }

  if (!solution) return result;

  result.nodeVoltages[0] = 0;
  for (let i = 1; i <= nodeCount; i++) {
    result.nodeVoltages[i] = solution[i - 1];
  }

  for (const comp of components) {
    const def = COMPONENT_DEFS[comp.type];
    if (def.pins.length < 2) continue;

    const p1 = getPinWorldPos(comp, def.pins[0]);
    const p2 = getPinWorldPos(comp, def.pins[1]);
    const v1 = result.nodeVoltages[getNode(p1.x, p1.y)] || 0;
    const v2 = result.nodeVoltages[getNode(p2.x, p2.y)] || 0;
    const vDrop = v1 - v2;

    let current = 0;
    if (RESISTIVE_TYPES.has(comp.type)) {
      current = vDrop / Math.max(Number(comp.props.resistance) || 100, 1e-4);
    } else if (SWITCH_TYPES.has(comp.type)) {
      current = comp.props.closed ? vDrop / 0.001 : 0;
    } else if (comp.type === "inductor" || comp.type === "ammeter") {
      current = vDrop / 0.001;
    } else if (comp.type === "capacitor" || comp.type === "voltmeter") {
      current = vDrop / 1e7;
    } else if (SOURCE_TYPES.has(comp.type)) {
      const vsIdx = vSources.findIndex((vs) => vs.comp.id === comp.id);
      if (vsIdx !== -1) current = -solution[nodeCount + vsIdx];
    } else if (DIODE_TYPES.has(comp.type)) {
      const vsIdx = vSources.findIndex((vs) => vs.comp.id === comp.id);
      if (vsIdx !== -1) current = solution[nodeCount + vsIdx];
    }

    result.compResults[comp.id] = {
      vDrop,
      current,
      power: Math.abs(vDrop * current),
      active: Math.abs(current) > 1e-4,
    };
  }

  const adj = new Map();
  const addEdge = (k1, k2, wireId, dir) => {
    if (!adj.has(k1)) adj.set(k1, []);
    adj.get(k1).push({ to: k2, wireId, dir });
  };

  for (const wire of wires) {
    const k1 = key(wire.x1, wire.y1);
    const k2 = key(wire.x2, wire.y2);
    addEdge(k1, k2, wire.id, 1);
    addEdge(k2, k1, wire.id, -1);
    result.wireCurrents[wire.id] = 0;
  }

  const sources = [];
  for (const comp of components) {
    const def = COMPONENT_DEFS[comp.type];
    if (def.pins.length < 2) continue;
    const res = result.compResults[comp.id];
    if (!res || !res.active) continue;

    const p1 = getPinWorldPos(comp, def.pins[0]);
    const p2 = getPinWorldPos(comp, def.pins[1]);
    if (SOURCE_TYPES.has(comp.type)) {
      sources.push({ k: res.current > 0 ? key(p1.x, p1.y) : key(p2.x, p2.y), i: Math.abs(res.current) });
    } else {
      sources.push({ k: res.current > 0 ? key(p2.x, p2.y) : key(p1.x, p1.y), i: Math.abs(res.current) });
    }
  }

  const visitedNodes = new Set();
  const visitedWires = new Set();
  const queue = [];

  for (const s of sources) {
    if (!visitedNodes.has(s.k)) {
      visitedNodes.add(s.k);
      queue.push(s);
    }
  }

  while (queue.length > 0) {
    const curr = queue.shift();
    const edges = adj.get(curr.k) || [];
    for (const edge of edges) {
      if (visitedWires.has(edge.wireId)) continue;
      visitedWires.add(edge.wireId);
      result.wireCurrents[edge.wireId] = curr.i * edge.dir;
      if (!visitedNodes.has(edge.to)) {
        visitedNodes.add(edge.to);
        queue.push({ k: edge.to, i: curr.i });
      }
    }
  }

  return result;
}

function gaussianElimination(A, z) {
  const n = z.length;
  const M = A.map((row, i) => [...row, z[i]]);

  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[maxRow][col])) {
        maxRow = row;
      }
    }
    if (Math.abs(M[maxRow][col]) < 1e-12) return null;

    [M[col], M[maxRow]] = [M[maxRow], M[col]];

    for (let row = col + 1; row < n; row++) {
      const factor = M[row][col] / M[col][col];
      for (let k = col; k <= n; k++) {
        M[row][k] -= factor * M[col][k];
      }
    }
  }

  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * x[j];
    }
    x[i] = sum / M[i][i];
  }
  return x;
}