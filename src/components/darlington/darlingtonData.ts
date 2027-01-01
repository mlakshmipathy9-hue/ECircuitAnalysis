export type DarlingtonStageId = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type DarlingtonAnalysisMode = 'derivations' | 'lab';

export interface StageComponentRow {
  symbol: string;
  role: string;
  status: 'existing' | 'new' | 'modified';
}

export interface DarlingtonStageSpec {
  id: DarlingtonStageId;
  shortLabel: string;
  title: string;
  domain: 'DC' | 'DC + AC' | 'Midband AC' | 'Small-Signal AC';
  purpose: string;
  changesFromPrev: string;
  currentFlow: string[];
  components: StageComponentRow[];
  equations: string[];
  assumptions: string;
}

export const DARLINGTON_STAGES: DarlingtonStageSpec[] = [
  {
    id: 1,
    shortLabel: '1. Single CC',
    title: 'Single Common-Collector Transistor (Emitter Follower)',
    domain: 'DC',
    purpose:
      'Establish the starting building block: a single NPN transistor (`Q2`) wired with its collector tied directly to `+VCC` and output taken from its emitter across `RE`. It follows voltage (`Av ≈ +1`) and provides moderate current gain `β2`.',
    changesFromPrev:
      'Starting circuit — no previous stage. We label this transistor `Q2` so that when we add driver transistor `Q1` in front of it in Stage 2, every terminal name (`C2`, `B2`, `E2`, `IB2`, `IC2`, `IE2`) stays unchanged.',
    currentFlow: [
      'A small DC base current `IB2` enters terminal `B2`.',
      'Collector current `IC2 = β2·IB2` flows down from `+VCC` into `C2`.',
      'Both combine inside `Q2` and leave emitter `E2` as `IE2 = IB2 + IC2 = (β2 + 1)·IB2` through `RE` to ground.',
    ],
    components: [
      { symbol: 'Q2', role: 'Single NPN emitter-follower transistor (output stage).', status: 'new' },
      { symbol: 'RE', role: 'Emitter resistor converting `IE2` into voltage `VE2`.', status: 'new' },
      { symbol: '+VCC', role: 'DC supply rail tied directly to collector `C2`.', status: 'new' },
    ],
    equations: [
      'IC2 = β2 · IB2',
      'IE2 = (β2 + 1) · IB2',
      'VE2 = VB2 − VBE2',
    ],
    assumptions: 'Active region (`VBE2 ≈ 0.7 V`, `VCE2 > VCE(sat)`). A single BJT offers only modest current gain `β2 ≈ 100` and moderate input resistance `(β2 + 1)·RE`.',
  },
  {
    id: 2,
    shortLabel: '2. Darlington Core',
    title: 'Two-Transistor Darlington Connection (Direct-Coupled Pair)',
    domain: 'DC',
    purpose:
      'Boost current gain and input resistance dramatically by placing a second transistor (`Q1`) directly in front of `Q2`. Instead of feeding `Q2` from the weak input source, `Q1` supplies `Q2`’s base current so the two gains multiply.',
    changesFromPrev:
      'Added driver transistor `Q1` before `B2`, tied `Q1`’s emitter directly to `Q2`’s base (`E1 = B2`), and joined both collectors (`C1 = C2`) to `+VCC`. `Q2` and `RE` remain unchanged.',
    currentFlow: [
      'A tiny DC input base current `IB1` enters `B1` of `Q1`.',
      '`Q1` pulls `IC1 = β1·IB1` from `+VCC` and sends `IE1 = (β1 + 1)·IB1` directly into `Q2`’s base (`IE1 = IB2`).',
      '`Q2` amplifies `IB2` again, drawing `IC2 = β2·IB2` from `+VCC` so `IE2 = (β1 + 1)(β2 + 1)·IB1` flows through `RE`.',
    ],
    components: [
      { symbol: 'Q1', role: 'Input driver transistor amplifying `IB1` into `IB2`.', status: 'new' },
      { symbol: 'E1 = B2', role: 'Direct wire coupling `Q1`’s emitter to `Q2`’s base (`IE1 = IB2`).', status: 'new' },
      { symbol: 'C1 = C2', role: 'Shared collector bus connected to `+VCC`.', status: 'modified' },
      { symbol: 'Q2, RE', role: 'Output follower stage carried directly from Stage 1.', status: 'existing' },
    ],
    equations: [
      'IE1 = IB2 = (β1 + 1) · IB1',
      'βD = IC(total) / IB1 = β1·β2 + β1 + β2 ≈ β1·β2',
      'VBE(total) = VBE1 + VBE2 ≈ 1.4 V',
    ],
    assumptions: 'Both transistors operate in the forward active region (`VBE1 ≈ VBE2 ≈ 0.7 V`), and negligible leakage current flows compared to signal current.',
  },
  {
    id: 3,
    shortLabel: '3. Practical Circuit',
    title: 'Complete Practical Darlington Emitter-Follower Circuit',
    domain: 'DC + AC',
    purpose:
      'Turn the bare Darlington core into a working amplifier stage by adding DC biasing (`R1`, `R2`), AC coupling capacitors (`CC1`, `CC2`) that isolate DC from the signal source and load, the source (`vi`, `Rsig`), and the external load (`RL`).',
    changesFromPrev:
      'Added voltage-divider bias resistors `R1` and `R2` at `B1`, input coupling capacitor `CC1` with source (`vi`, `Rsig`), and output coupling capacitor `CC2` feeding load resistor `RL`. The `Q1–Q2–RE` core is unchanged.',
    currentFlow: [
      'DC bias flows from `+VCC` through `R1` and `R2` to ground, setting a steady voltage `VB1` while `CC1` and `CC2` block DC from `Rsig` and `RL`.',
      'AC signal enters through `CC1` into `B1`, travels through `E1 = B2` to `E2`, and passes out through `CC2` to `RL` as `vo`.',
      'The shared collectors `C1 = C2` stay connected to `+VCC` (steady DC, zero AC signal).',
    ],
    components: [
      { symbol: 'R1, R2', role: 'Voltage-divider resistors establishing the DC bias voltage `VB1`.', status: 'new' },
      { symbol: 'CC1', role: 'Input coupling capacitor: blocks DC, passes midband AC.', status: 'new' },
      { symbol: 'CC2', role: 'Output coupling capacitor: blocks DC from reaching `RL`, passes `vo`.', status: 'new' },
      { symbol: 'Rsig, RL', role: 'Source internal resistance and external AC load resistor.', status: 'new' },
      { symbol: 'Q1, Q2, RE', role: 'Darlington emitter-follower core from Stage 2.', status: 'existing' },
    ],
    equations: [
      'VTh = VCC · R2 / (R1 + R2)',
      'RB = R1 ∥ R2',
      'R\'E = RE ∥ RL',
    ],
    assumptions: 'Coupling capacitors `CC1` and `CC2` are chosen large enough to behave as short circuits across the midband frequency range and open circuits at DC (`0 Hz`).',
  },
  {
    id: 4,
    shortLabel: '4. DC Equivalent',
    title: 'DC Equivalent Circuit (f = 0 Hz)',
    domain: 'DC',
    purpose:
      'Find the DC quiescent operating point (`IB1`, `IC1`, `IE1`, `IB2`, `IC2`, `IE2`, `VB1`, `VE2`) that keeps both `Q1` and `Q2` in the active region and determines `re1`, `re2`, `rπ1`, and `rπ2`.',
    changesFromPrev:
      'Opened `CC1` and `CC2` (since capacitive reactance `XC = 1/(2πfC) → ∞` at `f = 0 Hz`). This completely disconnects the AC source (`vi`, `Rsig`) and the external load (`RL`). Only DC sources and currents remain.',
    currentFlow: [
      'All currents shown are strictly DC (uppercase symbols): `IB1`, `IC1`, `IE1`, `IB2`, `IC2`, `IE2`.',
      'The Thévenin bias (`VTh`, `RB`) pushes `IB1` through `VBE1` and `VBE2` in series to `RE`, setting `VE2 = VB1 − VBE1 − VBE2`.',
      'Zero DC current flows into the disconnected source or load branches.',
    ],
    components: [
      { symbol: 'CC1, CC2', role: 'Replaced by open circuits (infinite reactance at DC).', status: 'modified' },
      { symbol: 'vi, Rsig, RL', role: 'Isolated from the DC bias circuit (zero DC current).', status: 'modified' },
      { symbol: 'R1, R2 (VTh, RB)', role: 'Bias divider holding `VB1` steady above `1.4 V`.', status: 'existing' },
      { symbol: 'Q1, Q2, RE', role: 'Active pair with two junction drops `VBE1 + VBE2 ≈ 1.4 V`.', status: 'existing' },
    ],
    equations: [
      'VB1 = VTh − IB1 · RB',
      'VE2 = VB1 − (VBE1 + VBE2) ≈ VB1 − 1.4 V',
      'IE2 = VE2 / RE',
      'IE1 = IB2 = IE2 / (β2 + 1)',
    ],
    assumptions: 'Steady-state DC (`f = 0 Hz`), ideal blocking capacitors, silicon BJTs with `VBE1 ≈ VBE2 ≈ 0.7 V`. Both transistors stay active (`VCE1 = VCC − VE1 > 0.2 V`, `VCE2 = VCC − VE2 > 0.2 V`).',
  },
  {
    id: 5,
    shortLabel: '5. Midband AC',
    title: 'Midband AC Equivalent Circuit',
    domain: 'Midband AC',
    purpose:
      'Isolate how the circuit responds to small midband AC signals before substituting transistor internal models. This clearly confirms that both `Q1` and `Q2` operate as Common-Collector (CC) stages.',
    changesFromPrev:
      'From Stage 3 (practical circuit): shorted `CC1` and `CC2` (`XC ≈ 0 Ω` at midband), turned DC supply `+VCC` into AC ground (`0 V`), grouped `R1` and `R2` into `RB = R1 ∥ R2`, and placed `RE` in parallel with `RL` as `R\'E = RE ∥ RL`.',
    currentFlow: [
      'All currents shown are strictly AC small-signal (lowercase symbols): `ib1`, `ic1`, `ie1`, `ib2`, `ic2`, `ie2`.',
      'Because both `C1` and `C2` connect directly to AC ground (`0 V`), `ic1` and `ic2` enter straight from the top AC ground rail.',
      'Output current `ie2` splits between `RE` and `RL` (which sit in parallel between `E2` and AC ground), generating `vo = ie2 · R\'E`.',
    ],
    components: [
      { symbol: 'CC1, CC2', role: 'Shorted to plain wires at midband AC frequencies.', status: 'modified' },
      { symbol: '+VCC → AC GND', role: 'DC supply becomes `0 V` AC reference (`C1 = C2 = AC GND`).', status: 'modified' },
      { symbol: 'RB = R1 ∥ R2', role: 'Both bias resistors share AC ground, so they act in parallel at `B1`.', status: 'modified' },
      { symbol: 'R\'E = RE ∥ RL', role: '`RE` and `RL` both connect `E2` to AC ground, so they act in parallel.', status: 'modified' },
    ],
    equations: [
      'RB = R1 ∥ R2',
      'R\'E = RE ∥ RL',
      'ie1 = ib2',
      'vo = ie2 · R\'E',
    ],
    assumptions: 'Midband frequencies where coupling capacitor reactances are negligible (`XC ≪ Rsig, RL`) and internal parasitic junction capacitances remain open circuits.',
  },
  {
    id: 6,
    shortLabel: '6. Small-Signal Model',
    title: 'Small-Signal Equivalent Circuit (Unfolded Two-Stage T-Model)',
    domain: 'Small-Signal AC',
    purpose:
      'Replace each BJT circle (`Q1` and `Q2`) with its linear small-signal model so we can apply Ohm’s law, KCL, and KVL directly to derive `Rib2`, `Rib1`, `Ri`, `Ro`, and `Av`.',
    changesFromPrev:
      'From Stage 5: swapped each BJT circle for its small-signal T-model — controlled source `β·ib` from collector (`AC GND`) into the base node, and emitter resistor `re` carrying `ie = (β + 1)·ib` — then unfolded `B1 → E1=B2 → E2 → R\'E` horizontally left-to-right.',
    currentFlow: [
      'At `Q1`’s base node: `ib1` (left) + `β1·ib1` (from `C1 = 0 V`) combine into `ie1 = (β1 + 1)·ib1` flowing through `re1`.',
      'At the center node `E1 = B2`: all of `ie1` becomes `Q2`’s base current `ib2` (`ie1 = ib2`).',
      'At `Q2`’s base node: `ib2` (left) + `β2·ib2` (from `C2 = 0 V`) combine into `ie2 = (β2 + 1)·ib2` flowing through `re2` and into `R\'E`.',
    ],
    components: [
      { symbol: 'β1·ib1, re1', role: '`Q1` T-model (`re1 = VT / IE1`, equivalent `rπ1 = (β1 + 1)·re1`).', status: 'new' },
      { symbol: 'β2·ib2, re2', role: '`Q2` T-model (`re2 = VT / IE2`, equivalent `rπ2 = (β2 + 1)·re2`).', status: 'new' },
      { symbol: 'Rib2, Rib1', role: 'Reflected base resistances looking into `B2` and `B1` (`×(β+1)` per stage).', status: 'modified' },
      { symbol: 'RB (set aside)', role: 'Kept dashed outside `Rib1`; re-attached in parallel in Stage 7 (`Ri = RB ∥ Rib1`).', status: 'modified' },
    ],
    equations: [
      'Rib2 = (β2 + 1)(re2 + R\'E) = rπ2 + (β2 + 1)·R\'E',
      'Rib1 = (β1 + 1)(re1 + Rib2) = rπ1 + (β1 + 1)·Rib2',
      'ie1 = (β1 + 1)·ib1 = ib2',
      'ie2 = (β2 + 1)·ib2',
    ],
    assumptions: 'Small-signal linear operation (`vbe ≪ VT`), Early effect neglected (`ro1, ro2 → ∞`) because emitter resistances `R\'E` and `re` are much smaller than `ro`.',
  },
  {
    id: 7,
    shortLabel: '7. Final Simplified',
    title: 'Final Simplified Equivalent Circuit (Composite Super-BJT)',
    domain: 'Small-Signal AC',
    purpose:
      'Collapse the two-transistor T-model back into a single, easy-to-use 3-terminal equivalent Super-BJT (`B1`, `C = AC GND`, `E2`) so the entire Darlington stage can be analyzed at a glance.',
    changesFromPrev:
      'From Stage 6: merged both controlled sources (`β1·ib1 + β2·ib2 = βD·ib1`) attached from `C = 0 V` to `E2`, combined the reflected internal resistance (`rπD ≈ 2β1β2re2` for `R\'E = 0`) between `B1` and `E2` (hybrid-π view carrying `ib1`), and re-attached `RB = R1 ∥ R2` at `B1`.',
    currentFlow: [
      'Tiny input current `ib1` flows through `rπD` from `B1` to `E2`, while total collector current `ic(total) = βD·ib1` flows from `C (AC GND)` to `E2`.',
      'Total emitter current `ie2 = (βD + 1)·ib1 ≈ β1·β2·ib1` drives `R\'E = RE ∥ RL` to produce `vo ≈ vi` (`0°` in-phase).',
      'Bias resistor `RB` sits directly in parallel with `Rib1` at the input port, setting overall `Ri = RB ∥ Rib1`.',
    ],
    components: [
      { symbol: 'βD·ib1', role: 'Combined controlled collector source (`βD = β1·β2 + β1 + β2 ≈ β1·β2`).', status: 'modified' },
      { symbol: 'rπD', role: 'Composite base–emitter resistance `(β1+1)[re1 + (β2+1)re2] ≈ 2β1β2re2`.', status: 'modified' },
      { symbol: 'RB', role: 'Re-attached at `B1` in parallel with `Rib1` (`Ri = RB ∥ Rib1`).', status: 'modified' },
      { symbol: 'R\'E, Ro', role: 'Output load `RE ∥ RL` and low output resistance `Ro` looking into `E2`.', status: 'existing' },
    ],
    equations: [
      'βD = β1·β2 + β1 + β2 ≈ β1·β2',
      'Ri = RB ∥ Rib1',
      'Ro = RE ∥ [re2 + (re1 + (Rsig ∥ RB)/(β1+1))/(β2+1)]',
      'Av = vo / vi = R\'E / (2·re2 + R\'E) ≈ +1  (0°)',
    ],
    assumptions: 'High current gains (`β1, β2 ≫ 1`), matched junction behavior (`re1 = (β2 + 1)·re2`), and `ro1, ro2 → ∞`. Exact two-stage product `Av1 · Av2` agrees with `R\'E / (2·re2 + R\'E)`.',
  },
];

/**
 * Shared consistent worked numerical design used across ALL 9 derivations
 * and matching course standard constant VT = 26 mV (300 K, Silicon BJT).
 */
export const DARLINGTON_EXAMPLE = {
  vcc: 12, // V
  r1Kohm: 220, // kΩ
  r2Kohm: 110, // kΩ
  vTh: 4.0, // V exact (12 * 110 / 330)
  rbKohm: 73.33, // kΩ (220 || 110)
  rsigKohm: 10, // kΩ
  reOhm: 250, // Ω (RE)
  rlOhm: 250, // Ω (RL)
  rEPrimeOhm: 125, // Ω (R'E = RE || RL)
  beta1: 100,
  beta2: 100,
  betaD: 10200, // β1·β2 + β1 + β2
  vbe1: 0.7, // V
  vbe2: 0.7, // V
  vbeTotal: 1.4, // V
  vtMv: 26, // mV (course standard)
  // Exact DC operating point including IB1 * RB loading:
  // IB1 = (4.00 - 1.40) / (73333 + 10201 * 250) = 0.991 µA
  ib1Ua: 0.991,
  ic1Ua: 99.1,
  ie1Ua: 100.1,
  ib2Ua: 100.1,
  ic2Ma: 10.01,
  ie2Ma: 10.11,
  vb1: 3.93, // V (4.00 - 0.991u * 73.33k)
  ve1: 3.23, // V (3.93 - 0.70)
  ve2: 2.53, // V (3.93 - 1.40)
  // Small-signal parameters (VT = 26 mV)
  re2Ohm: 2.57, // 26 / 10.11
  rpi2Ohm: 260, // 101 * 2.57
  re1Ohm: 260, // 26 / 0.1001 = (β2+1)*re2
  rpi1Kohm: 26.2, // 101 * 260 Ω
  // Reflected resistances
  rib2Kohm: 12.9, // 101 * (2.57 + 125) = 12,885 Ω
  rib1Mohm: 1.33, // 101 * (260 + 12,885) = 1.328 MΩ
  rib1ApproxMohm: 1.25, // β1 * β2 * R'E
  riKohm: 69.5, // 73.33k || 1.328M
  // Output resistance
  rBPrimeKohm: 8.8, // Rsig || RB = 10k || 73.33k
  ro1Ohm: 347.1, // re1 + R'B / 101
  roQ2Ohm: 6.01, // re2 + Ro1 / 101
  roOhm: 5.87, // RE || Ro(Q2) = 250 || 6.01
  roApproxOhm: 6.14, // 2*re2 + Rsig/(β1*β2)
  // Voltage gain
  av: 0.961, // 125 / (2*2.57 + 125)
  avSourceLoaded: 0.84, // (69.5 / 79.5) * 0.961
};
