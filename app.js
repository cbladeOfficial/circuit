const GRID = 20;
const SVG_NS = "http://www.w3.org/2000/svg";
const STORAGE_KEY = "circuit_sim_autosave_v1";
const MAX_HISTORY = 30;

const canvas = document.getElementById("canvas");
const canvasWrap = document.querySelector(".canvas-wrap");
const layerWires = document.getElementById("layer-wires");
const layerDots = document.getElementById("layer-dots");
const layerComponents = document.getElementById("layer-components");
const layerPreview = document.getElementById("layer-preview");
const paletteList = document.getElementById("palette-list");
const paletteSearch = document.getElementById("palette-search");
const inspectorBody = document.getElementById("inspector-body");
const chkFlow = document.getElementById("chk-flow");
const btnRun = document.getElementById("btn-run");
const btnStop = document.getElementById("btn-stop");
const btnSave = document.getElementById("btn-save");
const btnOpen = document.getElementById("btn-open");
const fileOpen = document.getElementById("file-open");

let layerNoteLines = document.getElementById("layer-notes");
if (!layerNoteLines) {
  layerNoteLines = document.createElementNS(SVG_NS, "g");
  layerNoteLines.setAttribute("id", "layer-notes");
  canvas.appendChild(layerNoteLines);
}

let notesContainer = document.getElementById("notes-container");
if (!notesContainer) {
  notesContainer = document.createElement("div");
  notesContainer.id = "notes-container";
  notesContainer.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:visible;";
  canvasWrap.appendChild(notesContainer);
}

let components = [];
let wires = [];
let notes = [];
let nextId = 1;
let selected = null;
let lastResult = { nodeVoltages: {}, compResults: {}, wireCurrents: {}, error: null };

let draggingComp = null;
let dragOffset = { x: 0, y: 0 };
let dragStart = { x: 0, y: 0 };
let didDrag = false;
let draggingNote = null;
let noteDragOffset = { x: 0, y: 0 };
let editingNoteId = null;
let wiringFrom = null;
let flowOffset = 0;
let isRunning = false;
let contextMenuEl = null;

let viewX = 0;
let viewY = 0;
let viewZoom = 1;
let isPanning = false;
let isSpaceDown = false;
let panStart = { x: 0, y: 0 };
let panViewStart = { x: 0, y: 0 };

let undoStack = [];
let redoStack = [];
let dragSnapshotTaken = false;

let audioCtx = null;
const activeTones = new Map();

const snap = (v) => Math.round(v / GRID) * GRID;

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

function getSvgPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) / viewZoom + viewX,
    y: (e.clientY - rect.top) / viewZoom + viewY,
  };
}

function applyViewBox() {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, rect.width) / viewZoom;
  const h = Math.max(1, rect.height) / viewZoom;
  canvas.setAttribute("viewBox", `${viewX} ${viewY} ${w} ${h}`);

  const bgRect = canvas.querySelector('rect[fill^="url("]');
  if (bgRect) {
    bgRect.setAttribute("x", viewX);
    bgRect.setAttribute("y", viewY);
    bgRect.setAttribute("width", w);
    bgRect.setAttribute("height", h);
  }
}

function getStateSnapshot() {
  return JSON.stringify({ components, wires, notes, nextId });
}

function pushUndo() {
  const snapStr = getStateSnapshot();
  if (undoStack.length > 0 && undoStack[undoStack.length - 1] === snapStr) return;
  undoStack.push(snapStr);
  if (undoStack.length > MAX_HISTORY) {
    undoStack.shift();
  }
  redoStack = [];
}

function restoreSnapshot(snapStr) {
  try {
    const parsed = JSON.parse(snapStr);
    if (!Array.isArray(parsed.components) || !Array.isArray(parsed.wires)) return;
    components = parsed.components;
    wires = parsed.wires;
    notes = Array.isArray(parsed.notes) ? parsed.notes : [];
    nextId = Number(parsed.nextId) || components.length + wires.length + notes.length + 1;
    selected = null;
    editingNoteId = null;
    wiringFrom = null;
    draggingComp = null;
    draggingNote = null;
    layerPreview.innerHTML = "";
    saveAutoState();
    update(true);
  } catch {
    return;
  }
}

function undo() {
  if (undoStack.length === 0) return;
  redoStack.push(getStateSnapshot());
  const prev = undoStack.pop();
  restoreSnapshot(prev);
}

function redo() {
  if (redoStack.length === 0) return;
  undoStack.push(getStateSnapshot());
  const next = redoStack.pop();
  restoreSnapshot(next);
}

function saveAutoState() {
  try {
    localStorage.setItem(STORAGE_KEY, getStateSnapshot());
  } catch {
    return;
  }
}

function loadAutoState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.components) || !Array.isArray(parsed.wires)) return;
    components = parsed.components;
    wires = parsed.wires;
    notes = Array.isArray(parsed.notes) ? parsed.notes : [];
    nextId = Number(parsed.nextId) || components.length + wires.length + notes.length + 1;
  } catch {
    return;
  }
}

function closeContextMenu() {
  if (contextMenuEl) {
    contextMenuEl.remove();
    contextMenuEl = null;
  }
}

function showContextMenu(x, y, items) {
  closeContextMenu();
  const menu = document.createElement("div");
  menu.className = "context-menu";
  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
  for (const item of items) {
    const row = document.createElement("div");
    row.className = "context-menu-item";
    row.textContent = item.label;
    row.addEventListener("mousedown", (e) => {
      e.stopPropagation();
      closeContextMenu();
      item.action();
    });
    menu.appendChild(row);
  }
  document.body.appendChild(menu);
  contextMenuEl = menu;
}

function addNote(targetType, targetId, x, y) {
  pushUndo();
  const note = {
    id: `n${nextId++}`,
    targetType,
    targetId,
    x,
    y,
    text: "Note...",
    bgColor: "#fffbe6",
    textColor: "#222222",
    borderColor: "#d4b106",
    arrowColor: "#b59600",
  };
  notes.push(note);
  selected = { kind: "note", id: note.id };
  editingNoteId = note.id;
  saveAutoState();
  renderNotes();
  renderInspector();
}

function getNoteAnchor(note) {
  if (note.targetType === "component") {
    const comp = components.find((c) => c.id === note.targetId);
    if (comp) return { x: comp.x, y: comp.y };
  } else if (note.targetType === "wire") {
    const wire = wires.find((w) => w.id === note.targetId);
    if (wire) return { x: (wire.x1 + wire.x2) / 2, y: (wire.y1 + wire.y2) / 2 };
  }
  return null;
}

function renderNotes() {
  layerNoteLines.innerHTML = "";
  notesContainer.innerHTML = "";

  for (const note of notes) {
    const anchor = getNoteAnchor(note);
    if (note.targetType !== "canvas" && !anchor) continue;

    const bgColor = note.bgColor || "#fffbe6";
    const textColor = note.textColor || "#222222";
    const borderColor = note.borderColor || "#d4b106";
    const arrowColor = note.arrowColor || "#b59600";

    const screenX = (note.x - viewX) * viewZoom;
    const screenY = (note.y - viewY) * viewZoom;

    const el = document.createElement("div");
    const isSel = selected && selected.kind === "note" && selected.id === note.id;
    el.className = `canvas-note${isSel ? " selected" : ""}`;
    el.style.left = `${screenX}px`;
    el.style.top = `${screenY}px`;
    el.style.transformOrigin = "top left";
    el.style.transform = `scale(${viewZoom})`;
    el.style.backgroundColor = bgColor;
    el.style.color = textColor;
    if (!isSel) {
      el.style.borderColor = borderColor;
    }
    el.style.pointerEvents = "auto";

    if (editingNoteId === note.id) {
      const ta = document.createElement("textarea");
      ta.value = note.text;
      ta.style.color = textColor;
      ta.addEventListener("mousedown", (e) => e.stopPropagation());
      ta.addEventListener("input", () => {
        note.text = ta.value;
        saveAutoState();
      });
      ta.addEventListener("blur", () => {
        if (!note.text.trim()) {
          notes = notes.filter((n) => n.id !== note.id);
        }
        editingNoteId = null;
        saveAutoState();
        renderNotes();
      });
      ta.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Escape") {
          ta.blur();
        }
      });
      el.appendChild(ta);
      notesContainer.appendChild(el);
      setTimeout(() => {
        ta.focus();
        ta.select();
      }, 0);
    } else {
      el.textContent = note.text;
      el.addEventListener("mousedown", (e) => {
        if (e.button !== 0 || isSpaceDown) return;
        e.stopPropagation();
        closeContextMenu();
        selected = { kind: "note", id: note.id };
        const pt = getSvgPoint(e);
        draggingNote = note;
        dragSnapshotTaken = false;
        noteDragOffset = { x: pt.x - note.x, y: pt.y - note.y };
        renderNotes();
        renderInspector();
      });
      el.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        pushUndo();
        editingNoteId = note.id;
        renderNotes();
      });
      el.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
        selected = { kind: "note", id: note.id };
        renderInspector();
        showContextMenu(e.clientX, e.clientY, [
          {
            label: "Edit Note",
            action: () => {
              pushUndo();
              editingNoteId = note.id;
              renderNotes();
            },
          },
          {
            label: "Delete Note",
            action: () => {
              pushUndo();
              notes = notes.filter((n) => n.id !== note.id);
              selected = null;
              saveAutoState();
              renderNotes();
              renderInspector();
            },
          },
        ]);
      });
      notesContainer.appendChild(el);
    }

    if (anchor) {
      const boxW = el.offsetWidth || 110;
      const boxH = el.offsetHeight || 28;
      const startX = note.x + boxW / 2;
      const startY = note.y + boxH / 2;
      layerNoteLines.appendChild(
        svgEl("line", {
          x1: startX,
          y1: startY,
          x2: anchor.x,
          y2: anchor.y,
          stroke: arrowColor,
          "stroke-width": 1.2,
          "stroke-dasharray": "4 3",
        })
      );
      layerNoteLines.appendChild(
        svgEl("circle", {
          cx: anchor.x,
          cy: anchor.y,
          r: 3,
          fill: arrowColor,
        })
      );
    }
  }
}

function syncAudio() {
  if (!isRunning) {
    for (const { osc } of activeTones.values()) {
      osc.stop();
    }
    activeTones.clear();
    return;
  }

  const shouldPlay = new Set();
  for (const comp of components) {
    if (comp.type !== "buzzer" && comp.type !== "speaker") continue;
    const res = lastResult.compResults[comp.id];
    if (res && res.active) {
      shouldPlay.add(comp.id);
      if (!activeTones.has(comp.id)) {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = comp.type === "buzzer" ? "square" : "sine";
        osc.frequency.value = comp.type === "buzzer" ? 880 : 440;
        gain.gain.value = 0.08;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        activeTones.set(comp.id, { osc, gain });
      }
    }
  }

  for (const [id, { osc }] of activeTones.entries()) {
    if (!shouldPlay.has(id)) {
      osc.stop();
      activeTones.delete(id);
    }
  }
}

function buildPalette(filter = "") {
  paletteList.innerHTML = "";
  const q = filter.trim().toLowerCase();
  const groups = new Map();

  for (const [type, def] of Object.entries(COMPONENT_DEFS)) {
    const matchName = def.name.toLowerCase().includes(q);
    const matchCat = (def.category || "").toLowerCase().includes(q);
    const matchType = type.toLowerCase().includes(q);
    if (q && !matchName && !matchCat && !matchType) continue;

    const cat = def.category || "Other";
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push([type, def]);
  }

  if (groups.size === 0) {
    const empty = document.createElement("div");
    empty.className = "muted";
    empty.style.padding = "10px 8px";
    empty.style.fontSize = "12px";
    empty.textContent = "No matching components.";
    paletteList.appendChild(empty);
    return;
  }

  for (const [cat, items] of groups.entries()) {
    const header = document.createElement("div");
    header.className = "palette-category";
    header.textContent = cat;
    paletteList.appendChild(header);

    for (const [type, def] of items) {
      const item = document.createElement("div");
      item.className = "palette-item";
      item.draggable = true;
      item.innerHTML = `
        <svg width="40" height="22" viewBox="-42 -42 84 84">${def.svg}</svg>
        <span>${def.name}</span>
      `;
      item.addEventListener("dragstart", (e) => {
        e.dataTransfer.effectAllowed = "copy";
        e.dataTransfer.setData("text/plain", type);
      });
      paletteList.appendChild(item);
    }
  }
}

if (paletteSearch) {
  paletteSearch.addEventListener("input", () => {
    buildPalette(paletteSearch.value);
  });
}

canvasWrap.addEventListener("dragover", (e) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = "copy";
});

canvasWrap.addEventListener("drop", (e) => {
  e.preventDefault();
  const type = e.dataTransfer.getData("text/plain");
  const def = COMPONENT_DEFS[type];
  if (!def) return;

  pushUndo();
  const pt = getSvgPoint(e);
  const comp = {
    id: `c${nextId++}`,
    type,
    x: snap(pt.x),
    y: snap(pt.y),
    rotation: 0,
    props: { ...def.defaults },
  };
  components.push(comp);
  selected = { kind: "component", id: comp.id };
  update();
});

canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const beforeX = mx / viewZoom + viewX;
    const beforeY = my / viewZoom + viewY;

    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    viewZoom = Math.min(3, Math.max(0.4, viewZoom * factor));

    viewX = beforeX - mx / viewZoom;
    viewY = beforeY - my / viewZoom;
    applyViewBox();
    renderNotes();
  },
  { passive: false }
);

canvas.addEventListener("mousemove", (e) => {
  if (isPanning) {
    const dx = (e.clientX - panStart.x) / viewZoom;
    const dy = (e.clientY - panStart.y) / viewZoom;
    viewX = panViewStart.x - dx;
    viewY = panViewStart.y - dy;
    applyViewBox();
    renderNotes();
    return;
  }

  const pt = getSvgPoint(e);

  if (draggingNote) {
    if (!dragSnapshotTaken) {
      pushUndo();
      dragSnapshotTaken = true;
    }
    draggingNote.x = pt.x - noteDragOffset.x;
    draggingNote.y = pt.y - noteDragOffset.y;
    saveAutoState();
    renderNotes();
    return;
  }

  if (draggingComp) {
    if (Math.hypot(pt.x - dragStart.x, pt.y - dragStart.y) > 4) {
      if (!dragSnapshotTaken) {
        pushUndo();
        dragSnapshotTaken = true;
      }
      didDrag = true;
    }
    draggingComp.x = snap(pt.x - dragOffset.x);
    draggingComp.y = snap(pt.y - dragOffset.y);
    update();
    return;
  }

  if (wiringFrom) {
    layerPreview.innerHTML = "";
    const endX = snap(pt.x);
    const endY = snap(pt.y);
    const d = `M ${wiringFrom.x} ${wiringFrom.y} L ${endX} ${wiringFrom.y} L ${endX} ${endY}`;
    layerPreview.appendChild(
      svgEl("path", {
        d,
        fill: "none",
        stroke: "#0066cc",
        "stroke-width": 2,
        "stroke-dasharray": "4 4",
      })
    );
  }
});

window.addEventListener("mouseup", (e) => {
  if (isPanning) {
    isPanning = false;
    canvas.style.cursor = isSpaceDown ? "grab" : "default";
    return;
  }

  if (draggingNote) {
    draggingNote = null;
    dragSnapshotTaken = false;
  }

  if (draggingComp) {
    if (!didDrag && isRunning && SWITCH_TYPES.has(draggingComp.type)) {
      pushUndo();
      draggingComp.props.closed = !draggingComp.props.closed;
      update();
    }
    draggingComp = null;
    dragSnapshotTaken = false;
    didDrag = false;
  }

  if (wiringFrom) {
    const pt = getSvgPoint(e);
    const endX = snap(pt.x);
    const endY = snap(pt.y);
    if (endX !== wiringFrom.x || endY !== wiringFrom.y) {
      pushUndo();
      if (endX !== wiringFrom.x && endY !== wiringFrom.y) {
        wires.push({
          id: `w${nextId++}`,
          x1: wiringFrom.x,
          y1: wiringFrom.y,
          x2: endX,
          y2: wiringFrom.y,
        });
        wires.push({
          id: `w${nextId++}`,
          x1: endX,
          y1: wiringFrom.y,
          x2: endX,
          y2: endY,
        });
      } else {
        wires.push({
          id: `w${nextId++}`,
          x1: wiringFrom.x,
          y1: wiringFrom.y,
          x2: endX,
          y2: endY,
        });
      }
      update();
    }
    wiringFrom = null;
    layerPreview.innerHTML = "";
  }
});

window.addEventListener("mousedown", () => {
  closeContextMenu();
});

canvas.addEventListener("mousedown", (e) => {
  if (e.button === 1 || (e.button === 0 && isSpaceDown)) {
    e.preventDefault();
    isPanning = true;
    panStart = { x: e.clientX, y: e.clientY };
    panViewStart = { x: viewX, y: viewY };
    canvas.style.cursor = "grabbing";
    return;
  }

  if (e.target === canvas || e.target.tagName === "rect") {
    selected = null;
    renderInspector();
    render();
  }
});

canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  const pt = getSvgPoint(e);
  showContextMenu(e.clientX, e.clientY, [
    {
      label: "Add Note Here",
      action: () => addNote("canvas", null, pt.x, pt.y),
    },
  ]);
});

function formatCurrent(a) {
  const abs = Math.abs(a);
  if (abs < 1e-6) return "0 A";
  if (abs < 1) return `${(a * 1000).toFixed(1)} mA`;
  return `${a.toFixed(2)} A`;
}

function render() {
  layerWires.innerHTML = "";
  layerDots.innerHTML = "";
  layerComponents.innerHTML = "";

  for (const wire of wires) {
    const isSel = selected && selected.kind === "wire" && selected.id === wire.id;
    const line = svgEl("line", {
      x1: wire.x1,
      y1: wire.y1,
      x2: wire.x2,
      y2: wire.y2,
      stroke: isSel ? "#0066cc" : "#111111",
      "stroke-width": isSel ? 3 : 2,
      "stroke-linecap": "round",
      style: "cursor:pointer",
    });
    line.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || isSpaceDown) return;
      e.stopPropagation();
      closeContextMenu();
      selected = { kind: "wire", id: wire.id };
      renderInspector();
      render();
    });
    line.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      selected = { kind: "wire", id: wire.id };
      const pt = getSvgPoint(e);
      showContextMenu(e.clientX, e.clientY, [
        {
          label: "Add Note",
          action: () => addNote("wire", wire.id, pt.x + 20, pt.y - 40),
        },
        {
          label: "Delete Wire",
          action: () => deleteSelected(),
        },
      ]);
    });
    layerWires.appendChild(line);

    for (const [hx, hy] of [
      [wire.x1, wire.y1],
      [wire.x2, wire.y2],
    ]) {
      const handle = svgEl("circle", {
        cx: hx,
        cy: hy,
        r: 5,
        fill: "transparent",
        style: "cursor:crosshair",
      });
      handle.addEventListener("mousedown", (e) => {
        if (e.button !== 0 || isSpaceDown) return;
        e.stopPropagation();
        wiringFrom = { x: hx, y: hy };
      });
      layerWires.appendChild(handle);
    }
  }

  for (const comp of components) {
    const def = COMPONENT_DEFS[comp.type];
    if (!def) continue;
    const isSel = selected && selected.kind === "component" && selected.id === comp.id;
    const res = isRunning ? lastResult.compResults[comp.id] : null;
    const isTransistor = TRANSISTOR_TYPES.has(comp.type);

    const g = svgEl("g", {
      transform: `translate(${comp.x}, ${comp.y}) rotate(${comp.rotation})`,
      style: SWITCH_TYPES.has(comp.type) && isRunning ? "cursor:pointer" : "cursor:move",
    });

    const hit = svgEl("rect", {
      x: -44,
      y: isTransistor ? -44 : -22,
      width: 88,
      height: isTransistor ? 88 : 44,
      fill: isSel ? "rgba(0,102,204,0.08)" : "transparent",
      stroke: isSel ? "#0066cc" : "none",
      "stroke-dasharray": isSel ? "3 2" : "none",
    });
    g.appendChild(hit);

    const body = svgEl("g");
    body.innerHTML = def.getSvg ? def.getSvg(comp) : def.svg;

    if (comp.type === "bulb" && res && res.active) {
      const glow = body.querySelector(".bulb-glow");
      if (glow) {
        const intensity = Math.min(1, res.power / 1.5);
        glow.setAttribute("fill", `rgba(255, 220, 60, ${0.35 + intensity * 0.65})`);
      }
      g.insertBefore(
        svgEl("circle", {
          cx: 0,
          cy: 0,
          r: 22,
          fill: "rgba(255, 220, 60, 0.35)",
          stroke: "none",
        }),
        hit.nextSibling
      );
    }

    if ((comp.type === "led" || comp.type === "power_led") && res && res.active) {
      const ledColor = comp.props.color || "#ff3333";
      const glow = body.querySelector(".led-glow");
      if (glow) {
        glow.setAttribute("fill", ledColor);
        glow.setAttribute("stroke", ledColor);
      }
      g.insertBefore(
        svgEl("circle", {
          cx: 0,
          cy: 0,
          r: comp.type === "power_led" ? 22 : 18,
          fill: ledColor,
          opacity: "0.35",
          stroke: "none",
        }),
        hit.nextSibling
      );
    }

    g.appendChild(body);

    for (const pin of def.pins) {
      const c = svgEl("circle", {
        cx: pin.x,
        cy: pin.y,
        r: 4,
        fill: "#ffffff",
        stroke: "#0066cc",
        "stroke-width": 1.5,
        style: "cursor:crosshair",
      });
      c.addEventListener("mousedown", (e) => {
        if (e.button !== 0 || isSpaceDown) return;
        e.stopPropagation();
        const wp = getPinWorldPos(comp, pin);
        wiringFrom = { x: wp.x, y: wp.y };
      });
      g.appendChild(c);
    }

    g.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || isSpaceDown) return;
      e.stopPropagation();
      closeContextMenu();
      selected = { kind: "component", id: comp.id };
      const pt = getSvgPoint(e);
      draggingComp = comp;
      dragSnapshotTaken = false;
      dragStart = { x: pt.x, y: pt.y };
      didDrag = false;
      dragOffset = { x: pt.x - comp.x, y: pt.y - comp.y };
      renderInspector();
      render();
    });

    g.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      if (SWITCH_TYPES.has(comp.type) && !isRunning) {
        pushUndo();
        comp.props.closed = !comp.props.closed;
        update();
      }
    });

    g.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      selected = { kind: "component", id: comp.id };
      renderInspector();
      render();
      showContextMenu(e.clientX, e.clientY, [
        {
          label: "Add Note",
          action: () => addNote("component", comp.id, comp.x + 50, comp.y - 50),
        },
        {
          label: "Rotate",
          action: () => rotateSelected(),
        },
        {
          label: "Delete",
          action: () => deleteSelected(),
        },
      ]);
    });

    layerComponents.appendChild(g);

    if (def.propKey && def.propKey !== "closed") {
      const lbl = svgEl("text", {
        x: comp.x,
        y: comp.y + (isTransistor ? 56 : 30),
        "text-anchor": "middle",
        "font-size": 11,
        fill: "#333333",
      });
      lbl.textContent = `${comp.props[def.propKey]}${def.unit}`;
      layerComponents.appendChild(lbl);
    } else if ((comp.type === "ammeter" || comp.type === "voltmeter") && res) {
      const lbl = svgEl("text", {
        x: comp.x,
        y: comp.y + 30,
        "text-anchor": "middle",
        "font-size": 11,
        fill: "#0055aa",
      });
      lbl.textContent =
        comp.type === "ammeter"
          ? formatCurrent(res.current)
          : `${res.vDrop.toFixed(2)} V`;
      layerComponents.appendChild(lbl);
    }
  }

  renderDots();
  renderNotes();
}

function renderDots() {
  layerDots.innerHTML = "";
  if (!isRunning || !chkFlow.checked || components.length === 0 || wires.length === 0) return;

  for (const wire of wires) {
    const curr = lastResult.wireCurrents ? lastResult.wireCurrents[wire.id] || 0 : 0;
    if (Math.abs(curr) < 1e-4) continue;

    const dir = curr >= 0 ? 1 : -1;
    const sx = dir > 0 ? wire.x1 : wire.x2;
    const sy = dir > 0 ? wire.y1 : wire.y2;
    const ex = dir > 0 ? wire.x2 : wire.x1;
    const ey = dir > 0 ? wire.y2 : wire.y1;

    const dx = ex - sx;
    const dy = ey - sy;
    const len = Math.hypot(dx, dy);
    if (len < 12) continue;

    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const spacing = 28;
    for (let d = flowOffset % spacing; d < len; d += spacing) {
      const t = d / len;
      const px = sx + dx * t;
      const py = sy + dy * t;
      layerDots.appendChild(
        svgEl("polygon", {
          points: "5,0 -4,-3.5 -4,3.5",
          fill: "#0066cc",
          transform: `translate(${px}, ${py}) rotate(${angle})`,
        })
      );
    }
  }
}

function getInspectorStatsHtml(res) {
  let html = "";
  if (res) {
    html += `
      <div style="border-top:1px solid #cccccc;padding-top:8px;font-size:12px;line-height:1.6;">
        <div>Voltage: <strong>${res.vDrop.toFixed(2)} V</strong></div>
        <div>Current: <strong>${formatCurrent(res.current)}</strong></div>
        <div>Power: <strong>${(res.power * 1000).toFixed(1)} mW</strong></div>
        ${typeof res.on === "boolean" ? `<div>State: <strong>${res.on ? "ON" : "OFF"}</strong></div>` : ""}
      </div>
    `;
  } else if (!isRunning) {
    html += `<p class="muted" style="margin-top:8px;font-size:12px;">Click Run to simulate.</p>`;
  }

  if (isRunning && lastResult.error) {
    html += `<p style="color:#bb0000;margin-top:8px;font-size:12px;">${lastResult.error}</p>`;
  }
  return html;
}

function updateInspectorStats() {
  const statsEl = document.getElementById("inspector-stats");
  if (!statsEl || !selected || selected.kind !== "component") return;
  const res = isRunning ? lastResult.compResults[selected.id] : null;
  statsEl.innerHTML = getInspectorStatsHtml(res);
}

function renderInspector() {
  if (!selected) {
    inspectorBody.innerHTML = `<p class="muted">Select a component or wire to edit.</p>`;
    return;
  }

  if (selected.kind === "wire") {
    inspectorBody.innerHTML = `<p><strong>Wire</strong></p><p class="muted">Press Delete to remove. Right-click to add a note.</p>`;
    return;
  }

  if (selected.kind === "note") {
    const note = notes.find((n) => n.id === selected.id);
    if (!note) return;
    inspectorBody.innerHTML = `
      <p style="margin-bottom:8px;"><strong>Note</strong></p>
      <label style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
        Background
        <input type="color" id="note-bg" value="${note.bgColor || "#fffbe6"}" />
      </label>
      <label style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
        Text
        <input type="color" id="note-text" value="${note.textColor || "#222222"}" />
      </label>
      <label style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
        Border
        <input type="color" id="note-border" value="${note.borderColor || "#d4b106"}" />
      </label>
      <label style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
        Arrow
        <input type="color" id="note-arrow" value="${note.arrowColor || "#b59600"}" />
      </label>
      <p class="muted" style="font-size:12px;">Double-click to edit, drag to move freely, or press Delete to remove.</p>
    `;

    const noteBg = document.getElementById("note-bg");
    if (noteBg) {
      noteBg.addEventListener("input", () => {
        note.bgColor = noteBg.value;
        saveAutoState();
        renderNotes();
      });
    }

    const noteText = document.getElementById("note-text");
    if (noteText) {
      noteText.addEventListener("input", () => {
        note.textColor = noteText.value;
        saveAutoState();
        renderNotes();
      });
    }

    const noteBorder = document.getElementById("note-border");
    if (noteBorder) {
      noteBorder.addEventListener("input", () => {
        note.borderColor = noteBorder.value;
        saveAutoState();
        renderNotes();
      });
    }

    const noteArrow = document.getElementById("note-arrow");
    if (noteArrow) {
      noteArrow.addEventListener("input", () => {
        note.arrowColor = noteArrow.value;
        saveAutoState();
        renderNotes();
      });
    }
    return;
  }

  const comp = components.find((c) => c.id === selected.id);
  if (!comp) return;
  const def = COMPONENT_DEFS[comp.type];
  const res = isRunning ? lastResult.compResults[comp.id] : null;

  let html = `<p style="margin-bottom:8px;"><strong>${def.name}</strong></p>`;

  if (def.propKey === "closed") {
    html += `
      <label style="display:flex;align-items:center;gap:6px;margin-bottom:10px;">
        <input type="checkbox" id="prop-closed" ${comp.props.closed ? "checked" : ""} />
        ${def.propLabel || "Closed"}
      </label>
    `;
  } else if (def.propKey) {
    html += `
      <label style="display:block;margin-bottom:10px;">
        ${def.propLabel}
        <input type="number" id="prop-val" value="${comp.props[def.propKey]}"
          step="any" style="width:100%;margin-top:4px;padding:3px;" />
      </label>
    `;
  }

  if (comp.type === "led" || comp.type === "power_led") {
    html += `
      <label style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
        Color
        <input type="color" id="prop-color" value="${comp.props.color || "#ff3333"}" />
      </label>
    `;
  }

  html += `<div id="inspector-stats">${getInspectorStatsHtml(res)}</div>`;

  inspectorBody.innerHTML = html;

  const propVal = document.getElementById("prop-val");
  if (propVal) {
    propVal.addEventListener("focus", () => pushUndo());
    propVal.addEventListener("input", () => {
      const val = propVal.value === "" ? 0 : Number(propVal.value);
      comp.props[def.propKey] = Number.isNaN(val) ? 0 : val;
      if (isRunning) {
        lastResult = solveCircuit(components, wires);
        syncAudio();
      }
      saveAutoState();
      render();
      updateInspectorStats();
    });
  }

  const propColor = document.getElementById("prop-color");
  if (propColor) {
    propColor.addEventListener("input", () => {
      comp.props.color = propColor.value;
      saveAutoState();
      render();
    });
  }

  const propClosed = document.getElementById("prop-closed");
  if (propClosed) {
    propClosed.addEventListener("change", () => {
      pushUndo();
      comp.props.closed = propClosed.checked;
      update();
    });
  }
}

function update(skipAutoSave = false) {
  if (isRunning) {
    lastResult = solveCircuit(components, wires);
  }
  if (!skipAutoSave) {
    saveAutoState();
  }
  syncAudio();
  render();
  renderInspector();
}

function startSim() {
  isRunning = true;
  btnRun.disabled = true;
  btnRun.textContent = "Running";
  btnStop.disabled = false;
  update(true);
}

function stopSim() {
  isRunning = false;
  btnRun.disabled = false;
  btnRun.textContent = "Run";
  btnStop.disabled = true;
  lastResult = { nodeVoltages: {}, compResults: {}, wireCurrents: {}, error: null };
  syncAudio();
  render();
  renderInspector();
}

async function saveCircuit() {
  const data = JSON.stringify({ components, wires, notes, nextId }, null, 2);

  if ("showSaveFilePicker" in window) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: "circuit.cir",
        types: [
          {
            description: "Circuit File",
            accept: { "application/json": [".cir"] },
          },
          {
            description: "JSON",
            accept: { "application/json": [".json"] },
          },
        ],
        excludeAcceptAllOption: false,
      });
      const writable = await handle.createWritable();
      await writable.write(data);
      await writable.close();
      return;
    } catch {
      return;
    }
  }

  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "circuit.cir";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function loadCircuitText(text) {
  try {
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed.components) || !Array.isArray(parsed.wires)) return;
    stopSim();
    pushUndo();
    components = parsed.components;
    wires = parsed.wires;
    notes = Array.isArray(parsed.notes) ? parsed.notes : [];
    nextId = Number(parsed.nextId) || components.length + wires.length + notes.length + 1;
    selected = null;
    wiringFrom = null;
    draggingComp = null;
    draggingNote = null;
    editingNoteId = null;
    didDrag = false;
    viewX = 0;
    viewY = 0;
    viewZoom = 1;
    applyViewBox();
    layerPreview.innerHTML = "";
    saveAutoState();
    render();
    renderInspector();
  } catch {
    return;
  }
}

async function openCircuit() {
  if ("showOpenFilePicker" in window) {
    try {
      const [handle] = await window.showOpenFilePicker({
        multiple: false,
        types: [
          {
            description: "Circuit File",
            accept: { "application/json": [".cir"] },
          },
          {
            description: "JSON",
            accept: { "application/json": [".json"] },
          },
        ],
        excludeAcceptAllOption: false,
      });
      const file = await handle.getFile();
      loadCircuitText(await file.text());
    } catch {
      return;
    }
  } else {
    fileOpen.click();
  }
}

function deleteSelected() {
  if (!selected) return;
  pushUndo();
  if (selected.kind === "component") {
    components = components.filter((c) => c.id !== selected.id);
    notes = notes.filter((n) => !(n.targetType === "component" && n.targetId === selected.id));
  } else if (selected.kind === "wire") {
    wires = wires.filter((w) => w.id !== selected.id);
    notes = notes.filter((n) => !(n.targetType === "wire" && n.targetId === selected.id));
  } else if (selected.kind === "note") {
    notes = notes.filter((n) => n.id !== selected.id);
  }
  selected = null;
  update();
}

function rotateSelected() {
  if (!selected || selected.kind !== "component") return;
  const comp = components.find((c) => c.id === selected.id);
  if (comp) {
    pushUndo();
    comp.rotation = (comp.rotation + 90) % 360;
    update();
  }
}

function clearAll() {
  if (components.length > 0 || wires.length > 0 || notes.length > 0) {
    pushUndo();
  }
  stopSim();
  components = [];
  wires = [];
  notes = [];
  selected = null;
  wiringFrom = null;
  draggingComp = null;
  draggingNote = null;
  editingNoteId = null;
  didDrag = false;
  viewX = 0;
  viewY = 0;
  viewZoom = 1;
  applyViewBox();
  layerWires.innerHTML = "";
  layerDots.innerHTML = "";
  layerComponents.innerHTML = "";
  layerPreview.innerHTML = "";
  layerNoteLines.innerHTML = "";
  notesContainer.innerHTML = "";
  saveAutoState();
  renderInspector();
}

btnRun.addEventListener("click", startSim);
btnStop.addEventListener("click", stopSim);
btnSave.addEventListener("click", saveCircuit);
btnOpen.addEventListener("click", openCircuit);
fileOpen.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => loadCircuitText(reader.result);
  reader.readAsText(file);
  e.target.value = "";
});
document.getElementById("btn-clear").addEventListener("click", clearAll);
document.getElementById("btn-delete").addEventListener("click", deleteSelected);
document.getElementById("btn-rotate").addEventListener("click", rotateSelected);
chkFlow.addEventListener("change", renderDots);

window.addEventListener("resize", () => {
  applyViewBox();
  renderNotes();
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Space" && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
    e.preventDefault();
    isSpaceDown = true;
    if (!isPanning) canvas.style.cursor = "grab";
    return;
  }

  if (e.key === "Escape") {
    wiringFrom = null;
    layerPreview.innerHTML = "";
    closeContextMenu();
    return;
  }

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
    e.preventDefault();
    saveCircuit();
    return;
  }

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "o") {
    e.preventDefault();
    openCircuit();
    return;
  }

  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    if (isRunning) stopSim();
    else startSim();
    return;
  }

  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
    return;
  }

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
    e.preventDefault();
    redo();
    return;
  }

  if (e.key === "r" || e.key === "R") rotateSelected();
  if (e.key === "Delete" || e.key === "Backspace") deleteSelected();
});

window.addEventListener("keyup", (e) => {
  if (e.code === "Space") {
    isSpaceDown = false;
    if (!isPanning) canvas.style.cursor = "default";
  }
});

function animate() {
  if (isRunning) {
    flowOffset = (flowOffset + 0.5) % 28;
    renderDots();
  }
  requestAnimationFrame(animate);
}

btnRun.disabled = false;
btnStop.disabled = true;
applyViewBox();
loadAutoState();
buildPalette();
render();
renderInspector();
animate();