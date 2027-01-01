const COMPONENT_DEFS = {
  battery: {
    name: "Battery (DC)",
    category: "Sources",
    defaults: { voltage: 9 },
    unit: "V",
    propKey: "voltage",
    propLabel: "Voltage (V)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "+" },
      { id: "p2", x: 40, y: 0, label: "-" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-8" y2="0" stroke="#111" stroke-width="2" />
      <line x1="-8" y1="-16" x2="-8" y2="16" stroke="#111" stroke-width="2.5" />
      <line x1="8" y1="-8" x2="8" y2="8" stroke="#111" stroke-width="2.5" />
      <line x1="8" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
      <text x="-22" y="-8" font-size="14" font-weight="bold" font-family="sans-serif" fill="#111">+</text>
      <text x="15" y="-8" font-size="15" font-weight="bold" font-family="sans-serif" fill="#111">-</text>
    `,
  },

  coin_cell: {
    name: "Coin Cell (3V)",
    category: "Sources",
    defaults: { voltage: 3 },
    unit: "V",
    propKey: "voltage",
    propLabel: "Voltage (V)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "+" },
      { id: "p2", x: 40, y: 0, label: "-" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-14" y2="0" stroke="#111" stroke-width="2" />
      <circle cx="0" cy="0" r="14" fill="#fff" stroke="#111" stroke-width="2" />
      <text x="0" y="4" font-size="10" text-anchor="middle" font-weight="bold" font-family="sans-serif" fill="#111">3V</text>
      <line x1="14" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
      <text x="-26" y="-8" font-size="14" font-weight="bold" font-family="sans-serif" fill="#111">+</text>
    `,
  },

  aa_cell: {
    name: "AA Cell (1.5V)",
    category: "Sources",
    defaults: { voltage: 1.5 },
    unit: "V",
    propKey: "voltage",
    propLabel: "Voltage (V)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "+" },
      { id: "p2", x: 40, y: 0, label: "-" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-18" y2="0" stroke="#111111" stroke-width="2" />
      <rect x="-18" y="-4" width="4" height="8" fill="#111111" />
      <rect x="-14" y="-9" width="32" height="18" rx="2" fill="#f2f2f2" stroke="#111111" stroke-width="2" />
      <line x1="18" y1="0" x2="40" y2="0" stroke="#111111" stroke-width="2" />
      <text x="2" y="3" font-size="8" text-anchor="middle" font-weight="bold" font-family="sans-serif" fill="#111111">AA</text>
      <text x="-28" y="-8" font-size="14" font-weight="bold" font-family="sans-serif" fill="#111111">+</text>
      <text x="22" y="-8" font-size="15" font-weight="bold" font-family="sans-serif" fill="#111111">-</text>
    `,
  },

  dc_supply: {
    name: "DC Power Supply",
    category: "Sources",
    defaults: { voltage: 5 },
    unit: "V",
    propKey: "voltage",
    propLabel: "Voltage (V)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "+" },
      { id: "p2", x: 40, y: 0, label: "-" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-16" y2="0" stroke="#111" stroke-width="2" />
      <rect x="-16" y="-13" width="32" height="26" fill="#fff" stroke="#111" stroke-width="2" />
      <text x="0" y="4" font-size="9" text-anchor="middle" font-weight="bold" font-family="sans-serif" fill="#111">PSU</text>
      <line x1="16" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
      <text x="-27" y="-8" font-size="14" font-weight="bold" font-family="sans-serif" fill="#111">+</text>
      <text x="19" y="-8" font-size="15" font-weight="bold" font-family="sans-serif" fill="#111">-</text>
    `,
  },

  ground: {
    name: "Ground (GND)",
    category: "Sources",
    defaults: {},
    unit: "",
    propKey: null,
    pins: [{ id: "p1", x: 0, y: -20, label: "GND" }],
    svg: `
      <line x1="0" y1="-20" x2="0" y2="4" stroke="#111" stroke-width="2" />
      <line x1="-14" y1="4" x2="14" y2="4" stroke="#111" stroke-width="2" />
      <line x1="-9" y1="10" x2="9" y2="10" stroke="#111" stroke-width="2" />
      <line x1="-4" y1="16" x2="4" y2="16" stroke="#111" stroke-width="2" />
    `,
  },

  resistor: {
    name: "Resistor",
    category: "Passive",
    defaults: { resistance: 100 },
    unit: "Ω",
    propKey: "resistance",
    propLabel: "Resistance (Ω)",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-24" y2="0" stroke="#111" stroke-width="2" />
      <polyline points="-24,0 -18,-10 -12,10 -6,-10 0,10 6,-10 12,10 18,-10 24,0"
        fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round" />
      <line x1="24" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  potentiometer: {
    name: "Potentiometer",
    category: "Passive",
    defaults: { resistance: 500 },
    unit: "Ω",
    propKey: "resistance",
    propLabel: "Resistance (Ω)",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-24" y2="0" stroke="#111" stroke-width="2" />
      <polyline points="-24,0 -18,-10 -12,10 -6,-10 0,10 6,-10 12,10 18,-10 24,0"
        fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round" />
      <line x1="24" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
      <line x1="-12" y1="14" x2="12" y2="-14" stroke="#111" stroke-width="1.8" />
      <polygon points="12,-14 6,-12 10,-7" fill="#111" />
    `,
  },

  thermistor: {
    name: "Thermistor (NTC)",
    category: "Passive",
    defaults: { resistance: 470 },
    unit: "Ω",
    propKey: "resistance",
    propLabel: "Resistance (Ω)",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-20" y2="0" stroke="#111" stroke-width="2" />
      <rect x="-20" y="-8" width="40" height="16" fill="#fff" stroke="#111" stroke-width="2" />
      <line x1="-22" y1="12" x2="22" y2="-12" stroke="#111" stroke-width="1.6" />
      <line x1="20" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  ldr: {
    name: "Photoresistor (LDR)",
    category: "Passive",
    defaults: { resistance: 220 },
    unit: "Ω",
    propKey: "resistance",
    propLabel: "Resistance (Ω)",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-16" y2="0" stroke="#111" stroke-width="2" />
      <circle cx="0" cy="0" r="14" fill="#fff" stroke="#111" stroke-width="1.8" />
      <polyline points="-10,0 -6,-6 -2,6 2,-6 6,6 10,0" fill="none" stroke="#111" stroke-width="1.6" />
      <line x1="-18" y1="-16" x2="-10" y2="-8" stroke="#111" stroke-width="1.5" />
      <line x1="-10" y1="-20" x2="-2" y2="-12" stroke="#111" stroke-width="1.5" />
      <line x1="16" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  fuse: {
    name: "Fuse",
    category: "Passive",
    defaults: { resistance: 0.1 },
    unit: "Ω",
    propKey: "resistance",
    propLabel: "Resistance (Ω)",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-18" y2="0" stroke="#111" stroke-width="2" />
      <rect x="-18" y="-7" width="36" height="14" rx="2" fill="#fff" stroke="#111" stroke-width="1.8" />
      <path d="M -18 0 Q -9 -8 0 0 T 18 0" fill="none" stroke="#111" stroke-width="1.6" />
      <line x1="18" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  heater: {
    name: "Heating Element",
    category: "Passive",
    defaults: { resistance: 40 },
    unit: "Ω",
    propKey: "resistance",
    propLabel: "Resistance (Ω)",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-20" y2="0" stroke="#111" stroke-width="2" />
      <rect x="-20" y="-9" width="40" height="18" fill="#fff" stroke="#111" stroke-width="2" />
      <line x1="-10" y1="-9" x2="-10" y2="9" stroke="#111" stroke-width="1.5" />
      <line x1="0" y1="-9" x2="0" y2="9" stroke="#111" stroke-width="1.5" />
      <line x1="10" y1="-9" x2="10" y2="9" stroke="#111" stroke-width="1.5" />
      <line x1="20" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  capacitor: {
    name: "Capacitor (DC Open)",
    category: "Passive",
    defaults: { capacitance: 100 },
    unit: "µF",
    propKey: "capacitance",
    propLabel: "Capacitance (µF)",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-5" y2="0" stroke="#111" stroke-width="2" />
      <line x1="-5" y1="-13" x2="-5" y2="13" stroke="#111" stroke-width="2.5" />
      <line x1="5" y1="-13" x2="5" y2="13" stroke="#111" stroke-width="2.5" />
      <line x1="5" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  inductor: {
    name: "Inductor (DC Short)",
    category: "Passive",
    defaults: { inductance: 10 },
    unit: "mH",
    propKey: "inductance",
    propLabel: "Inductance (mH)",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-24" y2="0" stroke="#111" stroke-width="2" />
      <path d="M -24 0 A 6 6 0 0 1 -12 0 A 6 6 0 0 1 0 0 A 6 6 0 0 1 12 0 A 6 6 0 0 1 24 0" fill="none" stroke="#111" stroke-width="2" />
      <line x1="24" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  bulb: {
    name: "Light Bulb",
    category: "Output",
    defaults: { resistance: 50 },
    unit: "Ω",
    propKey: "resistance",
    propLabel: "Resistance (Ω)",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-16" y2="0" stroke="#111" stroke-width="2" />
      <circle class="bulb-glow" cx="0" cy="0" r="16" fill="#fff" stroke="#111" stroke-width="2" />
      <line x1="-11" y1="-11" x2="11" y2="11" stroke="#111" stroke-width="1.6" />
      <line x1="11" y1="-11" x2="-11" y2="11" stroke="#111" stroke-width="1.6" />
      <line x1="16" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  motor: {
    name: "DC Motor",
    category: "Output",
    defaults: { resistance: 20 },
    unit: "Ω",
    propKey: "resistance",
    propLabel: "Resistance (Ω)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "+" },
      { id: "p2", x: 40, y: 0, label: "-" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-15" y2="0" stroke="#111" stroke-width="2" />
      <circle cx="0" cy="0" r="15" fill="#fff" stroke="#111" stroke-width="2" />
      <text x="0" y="5" font-size="13" text-anchor="middle" font-weight="bold" font-family="sans-serif" fill="#111">M</text>
      <line x1="15" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  buzzer: {
    name: "Buzzer / Piezo",
    category: "Output",
    defaults: { resistance: 120 },
    unit: "Ω",
    propKey: "resistance",
    propLabel: "Resistance (Ω)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "+" },
      { id: "p2", x: 40, y: 0, label: "-" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-14" y2="0" stroke="#111" stroke-width="2" />
      <path d="M -14,-10 L -14,10 L 0,10 A 10 10 0 0 0 0,-10 Z" fill="#fff" stroke="#111" stroke-width="2" />
      <text x="-4" y="4" font-size="10" text-anchor="middle" font-weight="bold" font-family="sans-serif" fill="#111">B</text>
      <line x1="10" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  speaker: {
    name: "Speaker (8Ω)",
    category: "Output",
    defaults: { resistance: 8 },
    unit: "Ω",
    propKey: "resistance",
    propLabel: "Impedance (Ω)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "+" },
      { id: "p2", x: 40, y: 0, label: "-" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-14" y2="0" stroke="#111" stroke-width="2" />
      <rect x="-14" y="-8" width="10" height="16" fill="#fff" stroke="#111" stroke-width="2" />
      <polygon points="-4,-8 10,-16 10,16 -4,8" fill="#fff" stroke="#111" stroke-width="2" />
      <line x1="10" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  switch: {
    name: "Switch (SPST)",
    category: "Controls",
    defaults: { closed: false },
    unit: "",
    propKey: "closed",
    propLabel: "Closed",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    getSvg(comp) {
      const armEndY = comp.props.closed ? 0 : -16;
      return `
        <line x1="-40" y1="0" x2="-14" y2="0" stroke="#111" stroke-width="2" />
        <line x1="14" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
        <line x1="-14" y1="0" x2="14" y2="${armEndY}" stroke="#111" stroke-width="2.5" />
        <circle cx="-14" cy="0" r="3" fill="#fff" stroke="#111" stroke-width="1.8" />
        <circle cx="14" cy="0" r="3" fill="#fff" stroke="#111" stroke-width="1.8" />
      `;
    },
    svg: `
      <line x1="-40" y1="0" x2="-14" y2="0" stroke="#111" stroke-width="2" />
      <line x1="14" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
      <line x1="-14" y1="0" x2="14" y2="-16" stroke="#111" stroke-width="2.5" />
      <circle cx="-14" cy="0" r="3" fill="#fff" stroke="#111" stroke-width="1.8" />
      <circle cx="14" cy="0" r="3" fill="#fff" stroke="#111" stroke-width="1.8" />
    `,
  },

  push_no: {
    name: "Push Button (NO)",
    category: "Controls",
    defaults: { closed: false },
    unit: "",
    propKey: "closed",
    propLabel: "Pressed",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    getSvg(comp) {
      const barY = comp.props.closed ? -2 : -9;
      return `
        <line x1="-40" y1="0" x2="-14" y2="0" stroke="#111" stroke-width="2" />
        <circle cx="-14" cy="0" r="3" fill="#111" />
        <circle cx="14" cy="0" r="3" fill="#111" />
        <line x1="-16" y1="${barY}" x2="16" y2="${barY}" stroke="#111" stroke-width="2" />
        <line x1="0" y1="${barY}" x2="0" y2="${barY - 8}" stroke="#111" stroke-width="2" />
        <line x1="14" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
      `;
    },
    svg: `
      <line x1="-40" y1="0" x2="-14" y2="0" stroke="#111" stroke-width="2" />
      <circle cx="-14" cy="0" r="3" fill="#111" />
      <circle cx="14" cy="0" r="3" fill="#111" />
      <line x1="-16" y1="-9" x2="16" y2="-9" stroke="#111" stroke-width="2" />
      <line x1="0" y1="-9" x2="0" y2="-17" stroke="#111" stroke-width="2" />
      <line x1="14" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  push_nc: {
    name: "Push Button (NC)",
    category: "Controls",
    defaults: { closed: true },
    unit: "",
    propKey: "closed",
    propLabel: "Closed",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    getSvg(comp) {
      const barY = comp.props.closed ? 2 : 10;
      return `
        <line x1="-40" y1="0" x2="-14" y2="0" stroke="#111" stroke-width="2" />
        <circle cx="-14" cy="0" r="3" fill="#111" />
        <circle cx="14" cy="0" r="3" fill="#111" />
        <line x1="-16" y1="${barY}" x2="16" y2="${barY}" stroke="#111" stroke-width="2" />
        <line x1="0" y1="${barY}" x2="0" y2="${barY - 12}" stroke="#111" stroke-width="2" />
        <line x1="14" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
      `;
    },
    svg: `
      <line x1="-40" y1="0" x2="-14" y2="0" stroke="#111" stroke-width="2" />
      <circle cx="-14" cy="0" r="3" fill="#111" />
      <circle cx="14" cy="0" r="3" fill="#111" />
      <line x1="-16" y1="2" x2="16" y2="2" stroke="#111" stroke-width="2" />
      <line x1="0" y1="2" x2="0" y2="-12" stroke="#111" stroke-width="2" />
      <line x1="14" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  slide_switch: {
    name: "Slide Switch",
    category: "Controls",
    defaults: { closed: false },
    unit: "",
    propKey: "closed",
    propLabel: "On",
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    getSvg(comp) {
      const knobX = comp.props.closed ? 8 : -8;
      const knobFill = comp.props.closed ? "#111" : "#777";
      return `
        <line x1="-40" y1="0" x2="-18" y2="0" stroke="#111" stroke-width="2" />
        <rect x="-18" y="-9" width="36" height="18" rx="9" fill="#eee" stroke="#111" stroke-width="2" />
        <circle cx="${knobX}" cy="0" r="6" fill="${knobFill}" />
        <line x1="18" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
      `;
    },
    svg: `
      <line x1="-40" y1="0" x2="-18" y2="0" stroke="#111" stroke-width="2" />
      <rect x="-18" y="-9" width="36" height="18" rx="9" fill="#eee" stroke="#111" stroke-width="2" />
      <circle cx="-8" cy="0" r="6" fill="#777" />
      <line x1="18" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  diode: {
    name: "Diode",
    category: "Semiconductors",
    defaults: { vf: 0.7 },
    unit: "V",
    propKey: "vf",
    propLabel: "Forward Voltage (V)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "A" },
      { id: "p2", x: 40, y: 0, label: "K" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-10" y2="0" stroke="#111" stroke-width="2" />
      <polygon points="-10,-12 -10,12 10,0" fill="#fff" stroke="#111" stroke-width="2" />
      <line x1="10" y1="-12" x2="10" y2="12" stroke="#111" stroke-width="2.5" />
      <line x1="10" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  schottky: {
    name: "Schottky Diode",
    category: "Semiconductors",
    defaults: { vf: 0.3 },
    unit: "V",
    propKey: "vf",
    propLabel: "Forward Voltage (V)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "A" },
      { id: "p2", x: 40, y: 0, label: "K" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-10" y2="0" stroke="#111" stroke-width="2" />
      <polygon points="-10,-12 -10,12 10,0" fill="#fff" stroke="#111" stroke-width="2" />
      <path d="M 6,-12 L 10,-12 L 10,12 L 14,12" fill="none" stroke="#111" stroke-width="2.2" />
      <line x1="10" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  zener: {
    name: "Zener Diode",
    category: "Semiconductors",
    defaults: { vf: 0.7 },
    unit: "V",
    propKey: "vf",
    propLabel: "Forward Voltage (V)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "A" },
      { id: "p2", x: 40, y: 0, label: "K" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-10" y2="0" stroke="#111" stroke-width="2" />
      <polygon points="-10,-12 -10,12 10,0" fill="#fff" stroke="#111" stroke-width="2" />
      <path d="M 14,-12 L 10,-10 L 10,10 L 6,12" fill="none" stroke="#111" stroke-width="2.2" />
      <line x1="10" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  led: {
    name: "LED",
    category: "Semiconductors",
    defaults: { vf: 2.0, color: "#ff3333" },
    unit: "V",
    propKey: "vf",
    propLabel: "Forward Voltage (V)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "A" },
      { id: "p2", x: 40, y: 0, label: "K" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-10" y2="0" stroke="#111" stroke-width="2" />
      <polygon class="led-glow" points="-10,-12 -10,12 10,0" fill="#fff" stroke="#111" stroke-width="2" />
      <line x1="10" y1="-12" x2="10" y2="12" stroke="#111" stroke-width="2.5" />
      <line x1="10" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
      <line x1="-2" y1="-14" x2="6" y2="-22" stroke="#111" stroke-width="1.4" />
      <line x1="6" y1="-12" x2="14" y2="-20" stroke="#111" stroke-width="1.4" />
    `,
  },

  power_led: {
    name: "High-Power LED",
    category: "Semiconductors",
    defaults: { vf: 3.2, color: "#00cc66" },
    unit: "V",
    propKey: "vf",
    propLabel: "Forward Voltage (V)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "A" },
      { id: "p2", x: 40, y: 0, label: "K" },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-12" y2="0" stroke="#111" stroke-width="2" />
      <circle class="led-glow" cx="0" cy="0" r="12" fill="#fff" stroke="#111" stroke-width="2" />
      <polygon points="-5,-6 -5,6 6,0" fill="#111" />
      <line x1="12" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
      <line x1="6" y1="-13" x2="14" y2="-21" stroke="#111" stroke-width="1.4" />
      <line x1="-2" y1="-15" x2="6" y2="-23" stroke="#111" stroke-width="1.4" />
    `,
  },

  npn: {
    name: "NPN Transistor",
    category: "Transistors",
    defaults: { beta: 100 },
    unit: "β",
    propKey: "beta",
    propLabel: "Gain (β)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "B" },
      { id: "p2", x: 20, y: -40, label: "C" },
      { id: "p3", x: 20, y: 40, label: "E" },
    ],
    svg: `
      <circle cx="0" cy="0" r="18" fill="#fff" stroke="#111" stroke-width="1.5" />
      <line x1="-40" y1="0" x2="-8" y2="0" stroke="#111" stroke-width="2" />
      <line x1="-8" y1="-12" x2="-8" y2="12" stroke="#111" stroke-width="2.5" />
      <line x1="-8" y1="-6" x2="20" y2="-20" stroke="#111" stroke-width="2" />
      <line x1="20" y1="-20" x2="20" y2="-40" stroke="#111" stroke-width="2" />
      <line x1="-8" y1="6" x2="20" y2="20" stroke="#111" stroke-width="2" />
      <line x1="20" y1="20" x2="20" y2="40" stroke="#111" stroke-width="2" />
      <polygon points="10,15 3,8 0,14" fill="#111" />
    `,
  },

  pnp: {
    name: "PNP Transistor",
    category: "Transistors",
    defaults: { beta: 100 },
    unit: "β",
    propKey: "beta",
    propLabel: "Gain (β)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "B" },
      { id: "p2", x: 20, y: -40, label: "E" },
      { id: "p3", x: 20, y: 40, label: "C" },
    ],
    svg: `
      <circle cx="0" cy="0" r="18" fill="#fff" stroke="#111" stroke-width="1.5" />
      <line x1="-40" y1="0" x2="-8" y2="0" stroke="#111" stroke-width="2" />
      <line x1="-8" y1="-12" x2="-8" y2="12" stroke="#111" stroke-width="2.5" />
      <line x1="-8" y1="-6" x2="20" y2="-20" stroke="#111" stroke-width="2" />
      <line x1="20" y1="-20" x2="20" y2="-40" stroke="#111" stroke-width="2" />
      <line x1="-8" y1="6" x2="20" y2="20" stroke="#111" stroke-width="2" />
      <line x1="20" y1="20" x2="20" y2="40" stroke="#111" stroke-width="2" />
      <polygon points="-4,-8 3,-14 6,-8" fill="#111" />
    `,
  },

  nmos: {
    name: "N-Channel MOSFET",
    category: "Transistors",
    defaults: { vth: 2.0 },
    unit: "V",
    propKey: "vth",
    propLabel: "Threshold Vth (V)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "G" },
      { id: "p2", x: 20, y: -40, label: "D" },
      { id: "p3", x: 20, y: 40, label: "S" },
    ],
    svg: `
      <circle cx="0" cy="0" r="18" fill="#fff" stroke="#111" stroke-width="1.5" />
      <line x1="-40" y1="0" x2="-10" y2="0" stroke="#111" stroke-width="2" />
      <line x1="-10" y1="-12" x2="-10" y2="12" stroke="#111" stroke-width="2.2" />
      <line x1="-4" y1="-13" x2="-4" y2="-5" stroke="#111" stroke-width="2.2" />
      <line x1="-4" y1="-3" x2="-4" y2="3" stroke="#111" stroke-width="2.2" />
      <line x1="-4" y1="5" x2="-4" y2="13" stroke="#111" stroke-width="2.2" />
      <line x1="-4" y1="-9" x2="20" y2="-9" stroke="#111" stroke-width="2" />
      <line x1="20" y1="-9" x2="20" y2="-40" stroke="#111" stroke-width="2" />
      <line x1="-4" y1="9" x2="20" y2="9" stroke="#111" stroke-width="2" />
      <line x1="20" y1="9" x2="20" y2="40" stroke="#111" stroke-width="2" />
      <line x1="-4" y1="0" x2="20" y2="0" stroke="#111" stroke-width="1.6" />
      <line x1="20" y1="0" x2="20" y2="9" stroke="#111" stroke-width="1.6" />
      <polygon points="-3,0 4,-3.5 4,3.5" fill="#111" />
    `,
  },

  pmos: {
    name: "P-Channel MOSFET",
    category: "Transistors",
    defaults: { vth: 2.0 },
    unit: "V",
    propKey: "vth",
    propLabel: "Threshold Vth (V)",
    pins: [
      { id: "p1", x: -40, y: 0, label: "G" },
      { id: "p2", x: 20, y: -40, label: "S" },
      { id: "p3", x: 20, y: 40, label: "D" },
    ],
    svg: `
      <circle cx="0" cy="0" r="18" fill="#fff" stroke="#111" stroke-width="1.5" />
      <line x1="-40" y1="0" x2="-14" y2="0" stroke="#111" stroke-width="2" />
      <circle cx="-12" cy="0" r="2.2" fill="#fff" stroke="#111" stroke-width="1.5" />
      <line x1="-10" y1="-12" x2="-10" y2="12" stroke="#111" stroke-width="2.2" />
      <line x1="-4" y1="-13" x2="-4" y2="-5" stroke="#111" stroke-width="2.2" />
      <line x1="-4" y1="-3" x2="-4" y2="3" stroke="#111" stroke-width="2.2" />
      <line x1="-4" y1="5" x2="-4" y2="13" stroke="#111" stroke-width="2.2" />
      <line x1="-4" y1="-9" x2="20" y2="-9" stroke="#111" stroke-width="2" />
      <line x1="20" y1="-9" x2="20" y2="-40" stroke="#111" stroke-width="2" />
      <line x1="-4" y1="9" x2="20" y2="9" stroke="#111" stroke-width="2" />
      <line x1="20" y1="9" x2="20" y2="40" stroke="#111" stroke-width="2" />
      <line x1="-4" y1="0" x2="20" y2="0" stroke="#111" stroke-width="1.6" />
      <line x1="20" y1="0" x2="20" y2="-9" stroke="#111" stroke-width="1.6" />
      <polygon points="10,0 3,-3.5 3,3.5" fill="#111" />
    `,
  },

  ammeter: {
    name: "Ammeter (A)",
    category: "Meters",
    defaults: {},
    unit: "A",
    propKey: null,
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-16" y2="0" stroke="#111" stroke-width="2" />
      <circle cx="0" cy="0" r="16" fill="#fff" stroke="#111" stroke-width="2" />
      <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="bold" font-family="sans-serif" fill="#111">A</text>
      <line x1="16" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },

  voltmeter: {
    name: "Voltmeter (V)",
    category: "Meters",
    defaults: {},
    unit: "V",
    propKey: null,
    pins: [
      { id: "p1", x: -40, y: 0 },
      { id: "p2", x: 40, y: 0 },
    ],
    svg: `
      <line x1="-40" y1="0" x2="-16" y2="0" stroke="#111" stroke-width="2" />
      <circle cx="0" cy="0" r="16" fill="#fff" stroke="#111" stroke-width="2" />
      <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="bold" font-family="sans-serif" fill="#111">V</text>
      <line x1="16" y1="0" x2="40" y2="0" stroke="#111" stroke-width="2" />
    `,
  },
};

function getPinWorldPos(comp, pin) {
  const rad = ((comp.rotation || 0) * Math.PI) / 180;
  const cos = Math.round(Math.cos(rad));
  const sin = Math.round(Math.sin(rad));
  return {
    x: comp.x + pin.x * cos - pin.y * sin,
    y: comp.y + pin.x * sin + pin.y * cos,
  };
}