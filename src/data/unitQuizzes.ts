import { UnitId } from './units';

export interface UnitQuizQuestion {
  id: string;
  topicCovered: string;
  tag: 'Conceptual' | 'Analytical' | 'Exam Favorite';
  prompt: string;
  options: { id: 'a' | 'b' | 'c' | 'd'; label: string }[];
  correctId: 'a' | 'b' | 'c' | 'd';
  explanation: string;
}

export const UNIT_QUIZZES: Record<UnitId, UnitQuizQuestion[]> = {
  /* ========================================================================
   * UNIT 1: MULTISTAGE & DIFFERENTIAL AMPLIFIERS (15 MCQs)
   * Answer key pattern: c, a, d, b, a, c, b, d, a, c, d, b, c, d, b
   * (3 a, 4 b, 4 c, 4 d — balanced, no adjacent repeats)
   * ======================================================================*/
  'unit-1': [
    {
      id: 'u1-q1',
      topicCovered: '1.1 Introduction',
      tag: 'Analytical',
      prompt:
        'Three cascaded amplifier stages have individual voltage gains of `|Av1| = 10`, `|Av2| = 20`, and `|Av3| = 5`. What are the overall linear voltage gain and overall decibel gain?',
      options: [
        { id: 'a', label: '`35 V/V` and `30.9 dB`' },
        { id: 'b', label: '`1000 V/V` and `30 dB`' },
        { id: 'c', label: '`1000 V/V` and `60 dB`' },
        { id: 'd', label: '`200 V/V` and `46 dB`' },
      ],
      correctId: 'c',
      explanation:
        'Linear gains multiply (`10 × 20 × 5 = 1000 V/V`), and in decibels `Av(dB) = 20·log10(1000) = 60 dB` (equivalently `20 + 26 + 14 = 60 dB`).',
    },
    {
      id: 'u1-q2',
      topicCovered: '1.1 Impedance Matching',
      tag: 'Exam Favorite',
      prompt:
        'To maximize **voltage** transfer from a signal source (`Rsig`) into an amplifier (`Ri`) and from the amplifier (`Ro`) into a load (`RL`), the ideal conditions are:',
      options: [
        { id: 'a', label: '`Ri ≫ Rsig` and `Ro ≪ RL`' },
        { id: 'b', label: '`Ri ≪ Rsig` and `Ro ≫ RL`' },
        { id: 'c', label: '`Ri = Rsig` and `Ro ≫ RL`' },
        { id: 'd', label: '`Ri = 0` and `Ro = ∞`' },
      ],
      correctId: 'a',
      explanation:
        'By voltage division, `vi = vs · [Ri / (Rsig + Ri)]` approaches `vs` when `Ri ≫ Rsig`, and `vL = voc · [RL / (Ro + RL)]` approaches `voc` when `Ro ≪ RL`.',
    },
    {
      id: 'u1-q3',
      topicCovered: '1.2 Classification',
      tag: 'Conceptual',
      prompt:
        'Which single-BJT amplifier configuration provides **both** high voltage gain and high current gain along with a `180°` phase inversion?',
      options: [
        { id: 'a', label: 'Common-Base (CB)' },
        { id: 'b', label: 'Common-Collector (CC / Emitter Follower)' },
        { id: 'c', label: 'Common-Drain (CD)' },
        { id: 'd', label: 'Common-Emitter (CE)' },
      ],
      correctId: 'd',
      explanation:
        'The Common-Emitter (CE) amplifier is the only single-BJT configuration with large voltage gain, large current gain, and `180°` phase inversion.',
    },
    {
      id: 'u1-q4',
      topicCovered: '1.3 Distortion',
      tag: 'Analytical',
      prompt:
        'An amplifier output contains harmonic distortions `D2 = 6%`, `D3 = 8%`, and negligible higher harmonics. What is the Total Harmonic Distortion (`THD`)?',
      options: [
        { id: 'a', label: '`14%`' },
        { id: 'b', label: '`10%`' },
        { id: 'c', label: '`7%`' },
        { id: 'd', label: '`48%`' },
      ],
      correctId: 'b',
      explanation:
        'Harmonic power adds in root-sum-square form: `THD = √(D2² + D3²) = √(6² + 8²) = √100 = 10%` (not the arithmetic sum `14%`).',
    },
    {
      id: 'u1-q5',
      topicCovered: '1.4 Coupling Schemes',
      tag: 'Conceptual',
      prompt:
        'Which inter-stage coupling scheme is strictly required when an amplifier must amplify **DC or very slowly varying signals** (such as thermocouple or bridge outputs)?',
      options: [
        { id: 'a', label: 'Direct coupling (DC-coupled stages)' },
        { id: 'b', label: 'RC capacitive coupling' },
        { id: 'c', label: 'Transformer magnetic coupling' },
        { id: 'd', label: 'Double-tuned LC tank coupling' },
      ],
      correctId: 'a',
      explanation:
        'Coupling capacitors and transformers act as open circuits at `f = 0 Hz` and block DC; only direct coupling passes DC down to `0 Hz`.',
    },
    {
      id: 'u1-q6',
      topicCovered: '1.5 RC Coupled BJT',
      tag: 'Conceptual',
      prompt:
        'In a Common-Emitter RC-coupled BJT amplifier, what happens if the emitter bypass capacitor `CE` is accidentally disconnected (open circuit)?',
      options: [
        { id: 'a', label: 'The DC Q-point collector current `ICQ` drops to zero.' },
        { id: 'b', label: 'Midband voltage gain increases sharply.' },
        { id: 'c', label: 'Midband voltage gain drops substantially because `RE` causes AC negative feedback, while `Ri` increases.' },
        { id: 'd', label: 'Output phase shifts from `180°` to `0°`.' },
      ],
      correctId: 'c',
      explanation:
        'Without `CE` shorting `RE` at midband, emitter degeneration reduces voltage gain to `Av ≈ −RC / RE` while boosting input resistance by `(1 + β)·RE`. The DC Q-point is unaffected because `CE` is open at DC.',
    },
    {
      id: 'u1-q7',
      topicCovered: '1.5 Miller Effect',
      tag: 'Exam Favorite',
      prompt:
        'For an inverting CE amplifier with midband voltage gain `Av,mid = −100` and collector-base feedback capacitance `Cµ = 2 pF`, what is the equivalent Miller input capacitance `CM,in`?',
      options: [
        { id: 'a', label: '`2 pF`' },
        { id: 'b', label: '`202 pF`' },
        { id: 'c', label: '`100 pF`' },
        { id: 'd', label: '`2.02 pF`' },
      ],
      correctId: 'b',
      explanation:
        'By Miller’s theorem, `CM,in = Cµ · (1 − Av,mid) = Cµ · (1 + |Av,mid|) = 2 pF × (1 + 100) = 202 pF`, which lowers the upper cutoff frequency `fHi`.',
    },
    {
      id: 'u1-q8',
      topicCovered: '1.6 Cascaded RC Stages',
      tag: 'Analytical',
      prompt:
        'In a two-stage cascaded RC-coupled CE amplifier (`RC1 = 4 kΩ`, `gm1 = 50 mA/V`, and Stage 2 input resistance `Ri2 = 4 kΩ`), what is the loaded Stage 1 voltage gain `Av1(loaded)`?',
      options: [
        { id: 'a', label: '`−200 V/V`' },
        { id: 'b', label: '`−400 V/V`' },
        { id: 'c', label: '`−50 V/V`' },
        { id: 'd', label: '`−100 V/V`' },
      ],
      correctId: 'd',
      explanation:
        'Stage 2’s input resistance loads Stage 1 across the coupling capacitor: `R\'L1 = RC1 ∥ Ri2 = 4 kΩ ∥ 4 kΩ = 2 kΩ`, so `Av1(loaded) = −gm1 · R\'L1 = −50 mA/V × 2 kΩ = −100 V/V`.',
    },
    {
      id: 'u1-q9',
      topicCovered: '1.6 Bandwidth Shrinkage',
      tag: 'Analytical',
      prompt:
        'When `n = 2` identical non-interacting RC-coupled amplifier stages (each with `fH1 = 100 kHz`) are cascaded, what is the overall upper cutoff frequency `fH(2)`?',
      options: [
        { id: 'a', label: '`64.4 kHz`' },
        { id: 'b', label: '`100 kHz`' },
        { id: 'c', label: '`155.4 kHz`' },
        { id: 'd', label: '`50.0 kHz`' },
      ],
      correctId: 'a',
      explanation:
        'For `n` identical stages, `fH(n) = fH1 · √(2^(1/n) − 1)`. At `n = 2`, `√(√2 − 1) = 0.6436`, giving `fH(2) ≈ 64.4 kHz`.',
    },
    {
      id: 'u1-q10',
      topicCovered: '1.7 Cascode Amplifier',
      tag: 'Exam Favorite',
      prompt:
        'How does a **Cascode** amplifier (`CE + CB` or `CS + CG`) achieve a much wider high-frequency bandwidth than a single CE/CS stage?',
      options: [
        { id: 'a', label: 'It doubles the collector-base capacitance `Cµ` to resonate out inductors.' },
        { id: 'b', label: 'It eliminates the need for any bias resistors.' },
        { id: 'c', label: 'The CB/CG upper stage presents a low input resistance `re ≈ 1/gm` to Q1’s collector, keeping `|Av1| ≈ 1` and suppressing Miller multiplication of `Cµ1`.' },
        { id: 'd', label: 'It converts the amplifier into a non-inverting emitter follower.' },
      ],
      correctId: 'c',
      explanation:
        'Because `Av1 ≈ −gm1 · (1/gm2) ≈ −1`, `CM,in = Cµ1(1 + 1) = 2Cµ1` instead of `Cµ1(1 + 100)`, drastically increasing `fH` while still delivering full CE voltage gain at Q2’s output.',
    },
    {
      id: 'u1-q11',
      topicCovered: '1.8 Darlington Pair',
      tag: 'Conceptual',
      prompt:
        'A Darlington emitter follower uses two BJTs with `β1 = 100` and `β2 = 80`. Compared to a single-BJT emitter follower, the Darlington pair has:',
      options: [
        { id: 'a', label: 'Current gain `βeff ≈ 180` and cut-in voltage `0.35 V`' },
        { id: 'b', label: 'Current gain `βeff ≈ 8000`, ultra-high input resistance, and `2·VBE ≈ 1.4 V` DC base-emitter drop' },
        { id: 'c', label: 'Negative input resistance and `180°` phase inversion' },
        { id: 'd', label: 'Current gain `βeff ≈ 8000`, ultra-high input resistance, and `VBE = 0.7 V` total drop' },
      ],
      correctId: 'b',
      explanation:
        'Because Q1’s emitter feeds Q2’s base, `βeff = β1·β2 + β1 + β2 ≈ β1·β2 = 8000`, raising `Ri` dramatically, while the two base-emitter junctions in series require `2·VBE ≈ 1.4 V`.',
    },
    {
      id: 'u1-q12',
      topicCovered: '1.9 MOS Differential Pair',
      tag: 'Analytical',
      prompt:
        'In a MOS differential pair biased with tail current `ISS` and equilibrium overdrive voltage `VOV`, what differential input voltage `vid` is required to steer **100%** of `ISS` into one transistor?',
      options: [
        { id: 'a', label: '`|vid| ≥ VOV / 2`' },
        { id: 'b', label: '`|vid| ≥ 4 · VT`' },
        { id: 'c', label: '`vid = 0 V`' },
        { id: 'd', label: '`√2 · VOV`' },
      ],
      correctId: 'd',
      explanation:
        'Full current steering in a square-law MOS differential pair occurs when `iD1 = ISS` and `iD2 = 0`, which happens at `|vid| = √2 · VOV`.',
    },
    {
      id: 'u1-q13',
      topicCovered: '1.10 MOS Small-Signal',
      tag: 'Analytical',
      prompt:
        'A symmetrical MOS differential amplifier with drain resistors `RD = 10 kΩ` and `gm = 2.5 mA/V` takes a **single-ended** output (`vo1 = vD1`). What is the magnitude of the differential voltage gain `|Ad|`?',
      options: [
        { id: 'a', label: '`25 V/V`' },
        { id: 'b', label: '`50 V/V`' },
        { id: 'c', label: '`12.5 V/V`' },
        { id: 'd', label: '`5.0 V/V`' },
      ],
      correctId: 'c',
      explanation:
        'With a single-ended output, each transistor sees `±vid/2` at its gate, so `|Ad| = ½ · gm · RD = 0.5 × 2.5 mA/V × 10 kΩ = 12.5 V/V` (differential output gives `gm·RD = 25 V/V`).',
    },
    {
      id: 'u1-q14',
      topicCovered: '1.11 BJT Differential Pair',
      tag: 'Exam Favorite',
      prompt:
        'For a matched BJT differential pair (`gm = 40 mA/V`, `β = 100`, `rπ = 2.5 kΩ`), what is the small-signal **differential input resistance** `Rid` measured between Base 1 and Base 2?',
      options: [
        { id: 'a', label: '`1.25 kΩ` (`rπ / 2`)' },
        { id: 'b', label: '`2.5 kΩ` (`rπ`)' },
        { id: 'c', label: '`2·β·REE`' },
        { id: 'd', label: '`5.0 kΩ` (`2 · rπ`)' },
      ],
      correctId: 'd',
      explanation:
        'In the differential half-circuit, the common emitter node is a virtual AC ground, placing both base-emitter resistances `rπ` in series between `vb1` and `vb2`: `Rid = 2 · rπ = 5.0 kΩ`.',
    },
    {
      id: 'u1-q15',
      topicCovered: '1.12 Nonideal Diff Amp',
      tag: 'Conceptual',
      prompt:
        'In a practical BJT differential amplifier with equal collector resistors `RC`, how can the DC output offset caused by nonzero **input bias current** `IB` be minimized?',
      options: [
        { id: 'a', label: 'Remove the tail current source completely.' },
        { id: 'b', label: 'Ensure both base terminals see equal DC source resistances (`RS1 = RS2`).' },
        { id: 'c', label: 'Double one collector resistor (`RC1 = 2·RC2`).' },
        { id: 'd', label: 'Replace `VCC` with a capacitor.' },
      ],
      correctId: 'b',
      explanation:
        'Equalizing the DC resistance seen by both bases (`RS1 = RS2`) produces identical common-mode bias drops `IB·RS`, which cancel differentially and leave only the much smaller offset current term `IOS·RS`.',
    },
  ],

  /* ========================================================================
   * UNIT 2: FREQUENCY RESPONSE (15 MCQs)
   * Answer key pattern: b, d, a, c, d, b, c, a, b, d, a, c, b, a, d
   * (4 a, 4 b, 3 c, 4 d — balanced, no adjacent repeats)
   * ======================================================================*/
  'unit-2': [
    {
      id: 'u2-q1',
      topicCovered: 'Low vs High Frequency',
      tag: 'Conceptual',
      prompt:
        'Across the three frequency bands of a BJT/MOSFET amplifier, which capacitors determine the **lower** cutoff frequency `fL` and which determine the **upper** cutoff frequency `fH`?',
      options: [
        { id: 'a', label: 'Internal device capacitances set `fL`, and external coupling capacitors set `fH`.' },
        { id: 'b', label: 'External coupling/bypass capacitors (`CC, CE, CS`) set `fL`, while internal transistor capacitances (`Cπ, Cµ` or `Cgs, Cgd`) set `fH`.' },
        { id: 'c', label: 'Power-supply filter capacitors set both `fL` and `fH`.' },
        { id: 'd', label: 'Only collector-substrate capacitance sets `fL` and `fH`.' },
      ],
      correctId: 'b',
      explanation:
        'Large external `µF`-range coupling and bypass capacitors act as open/reactive elements at low frequencies (`fL`), whereas tiny `pF`-range internal junction/oxide capacitances shunt the signal at high frequencies (`fH`).',
    },
    {
      id: 'u2-q2',
      topicCovered: 'Low-Frequency SCTC',
      tag: 'Exam Favorite',
      prompt:
        'In the **Short-Circuit Time-Constant (SCTC)** method for estimating `fL` of a CS or CE amplifier, how are the other external capacitors treated when finding the Thévenin resistance `Ri,seen` for capacitor `Ci`?',
      options: [
        { id: 'a', label: 'They are all replaced with open circuits.' },
        { id: 'b', label: 'They are multiplied by the Miller gain.' },
        { id: 'c', label: 'Only `CE` is shorted while `CC1` and `CC2` are opened.' },
        { id: 'd', label: 'All other coupling and bypass capacitors are replaced with short circuits (and independent signal source `vs = 0`).' },
      ],
      correctId: 'd',
      explanation:
        'SCTC evaluates each low-frequency capacitor with all other large coupling/bypass capacitors acting as short circuits, yielding `fL ≈ (1 / 2π) · Σ [1 / (Ri,seen · Ci)]`.',
    },
    {
      id: 'u2-q3',
      topicCovered: 'Low-Frequency CS/CE',
      tag: 'Conceptual',
      prompt:
        'In a typical discrete CE (or CS) amplifier with similar capacitor values, which capacitor usually produces the **highest** low-frequency pole (`fP`) and therefore dominates `fL`?',
      options: [
        { id: 'a', label: 'The emitter/source bypass capacitor (`CE` or `CS`), because it sees a very small resistance (`re ≈ 1/gm`).' },
        { id: 'b', label: 'The input coupling capacitor (`CC1`), because `RB ∥ rπ` is very large.' },
        { id: 'c', label: 'The output coupling capacitor (`CC2`), because `RC + RL` is very large.' },
        { id: 'd', label: 'The feedback capacitance `Cµ`, because of Miller effect.' },
      ],
      correctId: 'a',
      explanation:
        'Because `fp = 1 / (2π · Rseen · C)` and the bypass capacitor sees `RE ∥ (re + RB\'/β) ≈ 1/gm` (tens of ohms instead of kilohms), `CE` (or `CS`) dominates `fL` unless made much larger than `CC1, CC2`.',
    },
    {
      id: 'u2-q4',
      topicCovered: 'High-Frequency Device Models',
      tag: 'Conceptual',
      prompt:
        'In the high-frequency Hybrid-π model of an **enhancement MOSFET**, which pair of internal capacitances connects gate-to-source and gate-to-drain?',
      options: [
        { id: 'a', label: '`Cπ` and `Cµ`' },
        { id: 'b', label: '`CC1` and `CC2`' },
        { id: 'c', label: '`Cgs` (gate-source) and `Cgd` (gate-drain overlap)' },
        { id: 'd', label: '`Cds` and `rx`' },
      ],
      correctId: 'c',
      explanation:
        'In the MOSFET high-frequency model, `Cgs` models gate-to-channel/source capacitance (analogous to BJT `Cπ`) and `Cgd` models gate-drain overlap capacitance (analogous to BJT `Cµ`).',
    },
    {
      id: 'u2-q5',
      topicCovered: 'Transition Frequency fT',
      tag: 'Exam Favorite',
      prompt:
        'The unity-current-gain transition frequency `fT` of a BJT in its high-frequency Hybrid-π model is given by:',
      options: [
        { id: 'a', label: '`fT = β0 / [2π(Cπ + Cµ)]`' },
        { id: 'b', label: '`fT = 2π · gm · (Cπ + Cµ)`' },
        { id: 'c', label: '`fT = gm / (2π · Cµ · β0)`' },
        { id: 'd', label: '`fT = gm / [2π · (Cπ + Cµ)]`' },
      ],
      correctId: 'd',
      explanation:
        'At `f = fT`, the short-circuit current gain `|hfe(jf)| = |β(jf)|` drops to `1`, yielding `fT = gm / [2π(Cπ + Cµ)]`.',
    },
    {
      id: 'u2-q6',
      topicCovered: 'fβ and fT Relation',
      tag: 'Analytical',
      prompt:
        'How is the `-3 dB` beta-cutoff frequency `fβ` related to the transition frequency `fT` and the low-frequency current gain `β0`?',
      options: [
        { id: 'a', label: '`fβ = β0 · fT`' },
        { id: 'b', label: '`fβ = fT / β0`' },
        { id: 'c', label: '`fβ = fT / √β0`' },
        { id: 'd', label: '`fβ = 2π · fT`' },
      ],
      correctId: 'b',
      explanation:
        'Since `|β(jf)| = β0 / √(1 + (f/fβ)²)`, setting `|β(jfT)| = 1` gives `fT ≈ β0 · fβ`, so `fβ = fT / β0`.',
    },
    {
      id: 'u2-q7',
      topicCovered: 'Miller Input Capacitance',
      tag: 'Analytical',
      prompt:
        'In a Common-Source (CS) MOSFET amplifier with `gm = 4 mA/V`, effective drain load `R\'L = RD ∥ RL = 5 kΩ`, and `Cgd = 0.5 pF`, what is the Miller input capacitance `CM,in`?',
      options: [
        { id: 'a', label: '`0.5 pF`' },
        { id: 'b', label: '`20 pF`' },
        { id: 'c', label: '`10.5 pF`' },
        { id: 'd', label: '`1.0 pF`' },
      ],
      correctId: 'c',
      explanation:
        'The CS midband gain magnitude is `|Av| = gm · R\'L = 4 mA/V × 5 kΩ = 20`. Therefore `CM,in = Cgd · (1 + |Av|) = 0.5 pF × (1 + 20) = 10.5 pF`.',
    },
    {
      id: 'u2-q8',
      topicCovered: 'Miller Output Capacitance',
      tag: 'Conceptual',
      prompt:
        'When applying Miller’s theorem to a high-gain (`|Av,mid| ≫ 1`) CE or CS amplifier, the Miller **output** capacitance `CM,out = Cµ · (1 + 1/|Av,mid|)` simplifies approximately to:',
      options: [
        { id: 'a', label: '`CM,out ≈ Cµ` (or `Cgd`)' },
        { id: 'b', label: '`CM,out ≈ Cµ · |Av,mid|`' },
        { id: 'c', label: '`CM,out ≈ 0`' },
        { id: 'd', label: '`CM,out ≈ Cπ + Cµ`' },
      ],
      correctId: 'a',
      explanation:
        'Because `|Av,mid| ≫ 1`, `1 / |Av,mid| ≈ 0`, so `CM,out = Cµ(1 + 1/|Av,mid|) ≈ Cµ`, meaning the output node does not suffer Miller multiplication.',
    },
    {
      id: 'u2-q9',
      topicCovered: 'High-Frequency OCTC',
      tag: 'Conceptual',
      prompt:
        'In the **Open-Circuit Time-Constant (OCTC)** method used to estimate the upper `-3 dB` frequency `fH`, how are the other internal device capacitances treated while finding `Ri0` across capacitor `Ci`?',
      options: [
        { id: 'a', label: 'All other internal capacitances are shorted to ground.' },
        { id: 'b', label: 'All other internal capacitances are open-circuited (with `vs = 0`), and `fH ≈ 1 / (2π · Σ Ri0·Ci)`.' },
        { id: 'c', label: 'Only `Cπ` is opened while `Cµ` is shorted.' },
        { id: 'd', label: 'External coupling capacitors are opened.' },
      ],
      correctId: 'b',
      explanation:
        'OCTC finds the zero-value (open-circuit) resistance `Ri0` seen by each high-frequency capacitor with all other internal capacitances open-circuited, then sums time constants: `τH = Σ Ri0 · Ci` and `fH ≈ 1 / (2π · τH)`.',
    },
    {
      id: 'u2-q10',
      topicCovered: 'Emitter / Source Follower fH',
      tag: 'Exam Favorite',
      prompt:
        'Why do the **Emitter Follower (CC)** and **Source Follower (CD)** achieve a substantially higher upper cutoff frequency `fH` than CE or CS amplifiers using the same transistor?',
      options: [
        { id: 'a', label: 'They have no internal capacitances at all.' },
        { id: 'b', label: 'Their output resistance is infinite.' },
        { id: 'c', label: 'Their emitter/source bypass capacitor cancels `Cπ`.' },
        { id: 'd', label: 'Their voltage gain is non-inverting (`Av ≈ +1`), so Miller effect is eliminated (`(1 − Av) ≈ 0`) and `Cπ`/`Cgs` bootstraps rather than multiplying.' },
      ],
      correctId: 'd',
      explanation:
        'In CC/CD stages, `Av ≈ +1` makes the Miller factor `(1 − Av) ≈ 0`, preventing capacitive multiplication across `Cπ`/`Cgs` while keeping `Cµ`/`Cgd` unmultiplied.',
    },
    {
      id: 'u2-q11',
      topicCovered: 'Source Resistance Effect',
      tag: 'Conceptual',
      prompt:
        'If the signal source resistance `Rsig` driving a Common-Emitter amplifier is **increased**, what happens to the upper cutoff frequency `fH`?',
      options: [
        { id: 'a', label: '`fH` decreases because the input Thévenin resistance `RTh,in = (Rsig + rx) ∥ RB ∥ rπ` increases.' },
        { id: 'b', label: '`fH` increases proportionally with `Rsig`.' },
        { id: 'c', label: '`fH` stays completely constant.' },
        { id: 'd', label: 'Only `fL` changes while `fH` is unaffected.' },
      ],
      correctId: 'a',
      explanation:
        'Larger `Rsig` increases the input node RC time constant `RTh,in · (Cπ + CM,in)`, directly lowering the input pole `fHi = 1 / (2π · RTh,in · Cin)`.',
    },
    {
      id: 'u2-q12',
      topicCovered: 'Gain-Bandwidth Tradeoff',
      tag: 'Conceptual',
      prompt:
        'Adding an unbypassed emitter resistor `Re` (emitter degeneration) to a CE amplifier lowers midband voltage gain `|Av|` and:',
      options: [
        { id: 'a', label: 'Decreases `fH` at the same time.' },
        { id: 'b', label: 'Reduces `fT` of the BJT.' },
        { id: 'c', label: 'Increases `fH` because smaller `|Av|` reduces the Miller input capacitance `CM,in` and increases effective input impedance.' },
        { id: 'd', label: 'Short-circuits `Cµ` to ground.' },
      ],
      correctId: 'c',
      explanation:
        'Series negative feedback via `Re` reduces gain `|Av|` (shrinking Miller capacitance) and trades gain directly for wider high-frequency bandwidth `fH`.',
    },
    {
      id: 'u2-q13',
      topicCovered: 'Gain-Bandwidth Product',
      tag: 'Analytical',
      prompt:
        'A single-pole CE amplifier has a midband voltage gain magnitude of `|Av0| = 50 V/V` and an upper `-3 dB` frequency of `fH = 1.6 MHz`. What is its Gain-Bandwidth Product (`GBW`)?',
      options: [
        { id: 'a', label: '`32 kHz`' },
        { id: 'b', label: '`80 MHz`' },
        { id: 'c', label: '`50 MHz`' },
        { id: 'd', label: '`1.6 MHz`' },
      ],
      correctId: 'b',
      explanation:
        'The Gain-Bandwidth Product is `GBW = |Av0| · fH = 50 × 1.6 MHz = 80 MHz`.',
    },
    {
      id: 'u2-q14',
      topicCovered: 'fT & fβ Numerical',
      tag: 'Analytical',
      prompt:
        'A BJT is biased with `gm = 62.8 mA/V`, `β0 = 100`, `Cπ = 18 pF`, and `Cµ = 2 pF`. Calculate its transition frequency `fT` and beta-cutoff frequency `fβ`.',
      options: [
        { id: 'a', label: '`fT = 500 MHz` and `fβ = 5 MHz`' },
        { id: 'b', label: '`fT = 50 MHz` and `fβ = 500 kHz`' },
        { id: 'c', label: '`fT = 5 GHz` and `fβ = 50 MHz`' },
        { id: 'd', label: '`fT = 500 MHz` and `fβ = 50 GHz`' },
      ],
      correctId: 'a',
      explanation:
        '`fT = gm / [2π(Cπ + Cµ)] = 0.0628 / (2π × 20 × 10⁻¹²) = 500 MHz`, and `fβ = fT / β0 = 500 MHz / 100 = 5 MHz`.',
    },
    {
      id: 'u2-q15',
      topicCovered: 'High-Frequency Pole Numerical',
      tag: 'Analytical',
      prompt:
        'An inverting amplifier stage has total input node capacitance `Cin = 200 pF` and input Thévenin resistance `RTh,in = 796 Ω`. What is the upper `-3 dB` corner frequency `fHi`?',
      options: [
        { id: 'a', label: '`100 kHz`' },
        { id: 'b', label: '`10 MHz`' },
        { id: 'c', label: '`628 kHz`' },
        { id: 'd', label: '`1.0 MHz`' },
      ],
      correctId: 'd',
      explanation:
        '`fHi = 1 / (2π · RTh,in · Cin) = 1 / (2π × 796 Ω × 200 pF) ≈ 1.0 MHz`.',
    },
  ],

  /* ========================================================================
   * UNIT 3: FEEDBACK AMPLIFIERS & OSCILLATORS (15 MCQs)
   * Answer key pattern: d, b, c, a, b, d, a, c, d, a, b, c, a, d, c
   * (4 a, 3 b, 4 c, 4 d — balanced, no adjacent repeats)
   * ======================================================================*/
  'unit-3': [
    {
      id: 'u3-q1',
      topicCovered: 'General Feedback Structure',
      tag: 'Analytical',
      prompt:
        'An amplifier has open-loop gain `A = 1000` and negative feedback factor `β = 0.019`. What are the desensitivity factor `D` and the closed-loop gain `Af`?',
      options: [
        { id: 'a', label: '`D = 19` and `Af = 52.6`' },
        { id: 'b', label: '`D = 1000` and `Af = 19`' },
        { id: 'c', label: '`D = 20` and `Af = 100`' },
        { id: 'd', label: '`D = 20` and `Af = 50`' },
      ],
      correctId: 'd',
      explanation:
        '`D = 1 + Aβ = 1 + (1000 × 0.019) = 20`, so `Af = A / D = 1000 / 20 = 50`.',
    },
    {
      id: 'u3-q2',
      topicCovered: 'Properties of Negative Feedback',
      tag: 'Exam Favorite',
      prompt:
        'Applying negative feedback with loop gain `Aβ = 9` (`D = 10`) to an amplifier causes which combination of effects?',
      options: [
        { id: 'a', label: 'Gain increases by `10×` and bandwidth shrinks by `10×`.' },
        { id: 'b', label: 'Gain decreases by `10×`, bandwidth extends (`fHf = 10·fH`), and nonlinear distortion decreases by `10×`.' },
        { id: 'c', label: 'Both gain and distortion increase by `10×`.' },
        { id: 'd', label: 'Gain-bandwidth product drops to zero.' },
      ],
      correctId: 'b',
      explanation:
        'Negative feedback trades excess gain (`Af = A/D`) for `D`-fold wider upper bandwidth (`fHf = fH·D`), `D`-fold lower distortion, and improved gain stability.',
    },
    {
      id: 'u3-q3',
      topicCovered: 'Series-Shunt Topology',
      tag: 'Exam Favorite',
      prompt:
        'How does **Series-Shunt** (voltage-mixing, voltage-sampling) negative feedback modify the input resistance `Rif` and output resistance `Rof`?',
      options: [
        { id: 'a', label: 'Decreases `Rif` and increases `Rof`.' },
        { id: 'b', label: 'Increases both `Rif` and `Rof`.' },
        { id: 'c', label: 'Increases `Rif = Ri(1 + Aβ)` and decreases `Rof = Ro / (1 + Aβ)` (ideal voltage amplifier).' },
        { id: 'd', label: 'Decreases both `Rif` and `Rof`.' },
      ],
      correctId: 'c',
      explanation:
        'Series mixing at the input multiplies `Ri` by `(1 + Aβ)` while shunt sampling at the output divides `Ro` by `(1 + Aβ)`, producing an ideal voltage amplifier.',
    },
    {
      id: 'u3-q4',
      topicCovered: 'Series-Series Topology',
      tag: 'Conceptual',
      prompt:
        'Which feedback topology increases **both** input resistance (`Rif`) and output resistance (`Rof`), making it ideal for a **transconductance** amplifier (`io / vs`)?',
      options: [
        { id: 'a', label: 'Series-Series feedback' },
        { id: 'b', label: 'Shunt-Shunt feedback' },
        { id: 'c', label: 'Series-Shunt feedback' },
        { id: 'd', label: 'Shunt-Series feedback' },
      ],
      correctId: 'a',
      explanation:
        'Series input mixing raises `Rif`, and series (current) output sampling raises `Rof`, yielding high input and high output impedances (`io = Gm · vs`).',
    },
    {
      id: 'u3-q5',
      topicCovered: 'Shunt-Shunt Topology',
      tag: 'Conceptual',
      prompt:
        'An inverting op-amp configuration (with feedback resistor `Rf` from output node back to the inverting input node) is a classic example of:',
      options: [
        { id: 'a', label: 'Series-Series feedback' },
        { id: 'b', label: 'Shunt-Shunt feedback (transresistance amplifier, lowering both `Rif` and `Rof`)' },
        { id: 'c', label: 'Series-Shunt feedback' },
        { id: 'd', label: 'Shunt-Series feedback' },
      ],
      correctId: 'b',
      explanation:
        'Current summing at the inverting input node is shunt mixing, and sensing the output voltage node is shunt sampling—hence Shunt-Shunt feedback.',
    },
    {
      id: 'u3-q6',
      topicCovered: 'Shunt-Series Topology',
      tag: 'Conceptual',
      prompt:
        'A **current amplifier** (`io / is`) requires very low input resistance (`Rif ↓`) and very high output resistance (`Rof ↑`). Which topology provides this?',
      options: [
        { id: 'a', label: 'Series-Shunt' },
        { id: 'b', label: 'Series-Series' },
        { id: 'c', label: 'Shunt-Shunt' },
        { id: 'd', label: 'Shunt-Series' },
      ],
      correctId: 'd',
      explanation:
        'Shunt mixing at the input lowers `Rif = Ri / (1 + Aβ)` while series current sampling at the output raises `Rof = Ro(1 + Aβ)`.',
    },
    {
      id: 'u3-q7',
      topicCovered: 'Identifying Circuit Topology',
      tag: 'Conceptual',
      prompt:
        'A Common-Emitter BJT stage with an unbypassed emitter resistor `RE` (output taken from the collector) exhibits which feedback topology?',
      options: [
        { id: 'a', label: 'Series-Series feedback (since `RE` samples emitter/collector current and mixes voltage in series with the base-emitter loop)' },
        { id: 'b', label: 'Shunt-Shunt feedback' },
        { id: 'c', label: 'Series-Shunt feedback' },
        { id: 'd', label: 'Positive regenerative feedback' },
      ],
      correctId: 'a',
      explanation:
        'The feedback voltage `ie · RE` sits in series with `vbe` (series mixing) and is proportional to output current `ic ≈ ie` (series sampling), making it Series-Series.',
    },
    {
      id: 'u3-q8',
      topicCovered: 'Barkhausen Criterion',
      tag: 'Exam Favorite',
      prompt:
        'To sustain steady sinusoidal oscillations at frequency `ω0`, the loop gain `L(jω) = A(jω)·β(jω)` must satisfy the **Barkhausen criterion**:',
      options: [
        { id: 'a', label: '`|Aβ| = 0` and `∠(Aβ) = 180°`' },
        { id: 'b', label: '`|Aβ| < 1` and `∠(Aβ) = 90°`' },
        { id: 'c', label: '`|Aβ| = 1` and `∠(Aβ) = 0°` (or integer multiple of `360°`)' },
        { id: 'd', label: '`|Aβ| = ∞` and `∠(Aβ) = 180°`' },
      ],
      correctId: 'c',
      explanation:
        'At `ω0`, the loop gain must have unity magnitude (`|Aβ| = 1`) and zero net phase shift (`0°` or `360°`) so the fed-back signal reinforces itself without growing or decaying.',
    },
    {
      id: 'u3-q9',
      topicCovered: 'RC Phase-Shift Oscillator',
      tag: 'Exam Favorite',
      prompt:
        'A 3-section RC Phase-Shift oscillator uses an inverting amplifier (`180°` phase shift). At the oscillation frequency `fo = 1 / (2πRC√6)`, what is the **minimum** required amplifier gain magnitude `|Av|`?',
      options: [
        { id: 'a', label: '`3`' },
        { id: 'b', label: '`10`' },
        { id: 'c', label: '`2π`' },
        { id: 'd', label: '`29`' },
      ],
      correctId: 'd',
      explanation:
        'At `ω0 = 1 / (RC√6)`, the 3-stage RC ladder introduces `180°` phase shift with attenuation `β = 1/29`, so Barkhausen requires `|Av| ≥ 29`.',
    },
    {
      id: 'u3-q10',
      topicCovered: 'Wien-Bridge Oscillator',
      tag: 'Analytical',
      prompt:
        'A Wien-Bridge oscillator uses equal `R = 10 kΩ` and `C = 15.9 nF` in its lead-lag network (`fo = 1 / (2πRC)`). What are the oscillation frequency `fo` and required non-inverting amplifier gain `Av`?',
      options: [
        { id: 'a', label: '`fo ≈ 1.0 kHz` and `Av = 3`' },
        { id: 'b', label: '`fo ≈ 1.0 kHz` and `Av = 29`' },
        { id: 'c', label: '`fo ≈ 408 Hz` and `Av = 3`' },
        { id: 'd', label: '`fo ≈ 6.28 kHz` and `Av = 1`' },
      ],
      correctId: 'a',
      explanation:
        'At `fo = 1 / (2π × 10 kΩ × 15.9 nF) ≈ 1.0 kHz`, the Wien bridge has `0°` phase shift and attenuation `β = 1/3`, requiring non-inverting gain `Av = 1 + Rf/R1 = 3`.',
    },
    {
      id: 'u3-q11',
      topicCovered: 'Hartley vs Colpitts LC',
      tag: 'Conceptual',
      prompt:
        'How do you distinguish a **Colpitts** oscillator from a **Hartley** oscillator by inspecting the LC tank circuit?',
      options: [
        { id: 'a', label: 'Colpitts uses a tapped inductor (`L1, L2`) and one capacitor; Hartley uses split capacitors (`C1, C2`).' },
        { id: 'b', label: 'Colpitts uses two split capacitors (`C1, C2`) with one inductor `L`; Hartley uses a tapped inductor (`L1, L2`) with one capacitor `C`.' },
        { id: 'c', label: 'Colpitts uses only resistors and capacitors without inductors.' },
        { id: 'd', label: 'Hartley produces square waves while Colpitts produces sawtooth waves.' },
      ],
      correctId: 'b',
      explanation:
        'Memory aid: **C**olpitts has the **C**apacitive divider (`C1, C2` in series with `L`), whereas **H**artley has the inductive divider (`L1, L2` with `C`).',
    },
    {
      id: 'u3-q12',
      topicCovered: 'LC Oscillator Frequency',
      tag: 'Analytical',
      prompt:
        'A Colpitts oscillator tank has `L = 100 µH`, `C1 = 200 pF`, and `C2 = 200 pF` (`Ceq = C1·C2 / (C1 + C2)`). What is its approximate oscillation frequency `fo`?',
      options: [
        { id: 'a', label: '`796 kHz`' },
        { id: 'b', label: '`1.13 MHz`' },
        { id: 'c', label: '`1.59 MHz`' },
        { id: 'd', label: '`3.18 MHz`' },
      ],
      correctId: 'c',
      explanation:
        '`Ceq = (200 × 200) / (200 + 200) = 100 pF`. Then `fo = 1 / (2π√(100 µH × 100 pF)) = 1 / (2π × 10⁻⁷) ≈ 1.59 MHz`.',
    },
    {
      id: 'u3-q13',
      topicCovered: 'Relaxation Oscillator',
      tag: 'Conceptual',
      prompt:
        'What type of output waveform does a **relaxation oscillator** (e.g., Schmitt trigger with RC feedback) generate, and how does it operate?',
      options: [
        { id: 'a', label: 'Non-sinusoidal (square/triangular) waveforms produced by repeatedly charging and discharging a capacitor between two voltage thresholds.' },
        { id: 'b', label: 'Pure ultra-low-distortion sine wave from a crystal tank.' },
        { id: 'c', label: 'A constant DC voltage equal to `VCC / 2`.' },
        { id: 'd', label: 'Only RF carrier frequencies above `1 GHz`.' },
      ],
      correctId: 'a',
      explanation:
        'Relaxation oscillators switch abruptly between two states as an RC capacitor charges and discharges across hysteresis thresholds, generating square and exponential/triangular waveforms.',
    },
    {
      id: 'u3-q14',
      topicCovered: 'Crystal Oscillators',
      tag: 'Conceptual',
      prompt:
        'Why do **piezoelectric quartz crystal oscillators** exhibit far superior frequency stability compared to LC or RC oscillators?',
      options: [
        { id: 'a', label: 'Their quality factor `Q` is very low (`Q < 10`), widening the passband.' },
        { id: 'b', label: 'They eliminate all active transistors.' },
        { id: 'c', label: 'Their oscillation frequency varies linearly with supply voltage.' },
        { id: 'd', label: 'Quartz crystals have an exceptionally high mechanical `Q` (`10⁴` to `10⁶`) and an extremely steep phase-frequency slope between `fs` and `fp`.' },
      ],
      correctId: 'd',
      explanation:
        'Because `Q` is orders of magnitude higher than LC tanks (`10⁴–10⁶`) and `fs` and `fp` lie tightly together, even large phase shifts in the active circuit produce negligible frequency drift.',
    },
    {
      id: 'u3-q15',
      topicCovered: 'Oscillator Startup',
      tag: 'Conceptual',
      prompt:
        'In practice, why is an oscillator initially designed with loop gain slightly **greater** than unity (`|Aβ| ≈ 1.05` to `1.2`) rather than exactly `1.00`?',
      options: [
        { id: 'a', label: 'To convert the sine wave into a square wave intentionally.' },
        { id: 'b', label: 'To eliminate the need for `0°` loop phase.' },
        { id: 'c', label: 'So oscillations can build up reliably from thermal noise at power-on before an amplitude limiter reduces `|Aβ|` back to `1`.' },
        { id: 'd', label: 'Because Barkhausen requires `|Aβ| = 29` for all oscillators.' },
      ],
      correctId: 'c',
      explanation:
        'With `|Aβ| > 1` initially, noise poles lie slightly in the right-half s-plane so amplitude grows from zero; nonlinear gain compression or an AGC loop then stabilizes `|Aβ| = 1` at the desired amplitude.',
    },
  ],

  /* ========================================================================
   * UNIT 4: POWER AMPLIFIERS (15 MCQs)
   * Answer key pattern: a, c, b, d, c, a, d, b, c, d, a, b, d, c, a
   * (4 a, 4 b, 4 c, 3 d — balanced, no adjacent repeats)
   * ======================================================================*/
  'unit-4': [
    {
      id: 'u4-q1',
      topicCovered: 'Amplifier Classes',
      tag: 'Conceptual',
      prompt:
        'Which list correctly matches each power amplifier class with the collector/drain conduction angle of a single output transistor over one full `360°` input cycle?',
      options: [
        { id: 'a', label: 'Class A: `360°`, Class AB: `180°–360°`, Class B: `180°`, Class C: `< 180°`' },
        { id: 'b', label: 'Class A: `180°`, Class AB: `90°`, Class B: `360°`, Class C: `180°–360°`' },
        { id: 'c', label: 'Class A: `< 180°`, Class B: `360°`, Class C: `180°`' },
        { id: 'd', label: 'All four classes conduct for `360°`.' },
      ],
      correctId: 'a',
      explanation:
        'Class A conducts for the full `360°` cycle, Class B for half (`180°`), Class AB slightly more than half (`180°–360°`), and Class C for less than `180°`.',
    },
    {
      id: 'u4-q2',
      topicCovered: 'Class A Efficiency',
      tag: 'Exam Favorite',
      prompt:
        'What are the maximum theoretical power conversion efficiencies `ηmax` of a **series-fed** Class A amplifier and a **transformer-coupled** Class A amplifier?',
      options: [
        { id: 'a', label: '`50%` series-fed and `78.5%` transformer-coupled' },
        { id: 'b', label: '`78.5%` series-fed and `90%` transformer-coupled' },
        { id: 'c', label: '`25%` series-fed and `50%` transformer-coupled' },
        { id: 'd', label: '`12.5%` series-fed and `25%` transformer-coupled' },
      ],
      correctId: 'c',
      explanation:
        'In a series-fed Class A stage, DC power flows through `RL`, capping `ηmax` at `25%`; transformer coupling keeps DC current out of the load and doubles peak swing to `±VCC`, raising `ηmax` to `50%`.',
    },
    {
      id: 'u4-q3',
      topicCovered: 'Class A Dissipation',
      tag: 'Conceptual',
      prompt:
        'When does the output transistor in a **Class A** power amplifier dissipate the **greatest** amount of heat (`PD`)?',
      options: [
        { id: 'a', label: 'At maximum undistorted AC output power.' },
        { id: 'b', label: 'Under zero-signal (idle / quiescent) conditions, because `PD = PDC − PAC` and `PAC = 0`.' },
        { id: 'c', label: 'Only when the load `RL` is open-circuited.' },
        { id: 'd', label: 'At `50%` of full output swing.' },
      ],
      correctId: 'b',
      explanation:
        'Class A draws constant DC power `PDC = VCC · ICQ` regardless of signal level. Since `PD = PDC − PAC`, transistor dissipation is highest (`PD = PDC`) when `PAC = 0`.',
    },
    {
      id: 'u4-q4',
      topicCovered: 'Second Harmonic Distortion',
      tag: 'Exam Favorite',
      prompt:
        'Using the three-point waveform method (`Imax, Imin, IQ`), the percentage **second harmonic distortion** `D2` is given by:',
      options: [
        { id: 'a', label: '`D2 = [(Imax + Imin) / (Imax − Imin)] × 100%`' },
        { id: 'b', label: '`D2 = [IQ / (Imax − Imin)] × 100%`' },
        { id: 'c', label: '`D2 = [(Imax − Imin) / (2 · IQ)] × 100%`' },
        { id: 'd', label: '`D2 = [½(Imax + Imin) − IQ] / (Imax − Imin) × 100%`' },
      ],
      correctId: 'd',
      explanation:
        'Evaluating `iC(ωt) = IQ + I0 + I1·cos(ωt) + I2·cos(2ωt)` at `0`, `π/2`, and `π` yields `I2/I1 = [½(Imax + Imin) − IQ] / (Imax − Imin)`.',
    },
    {
      id: 'u4-q5',
      topicCovered: 'D2 Numerical',
      tag: 'Analytical',
      prompt:
        'A Class A power stage has `IQ = 100 mA`, and under large-signal drive its collector current swings from `Imin = 20 mA` to `Imax = 220 mA`. Calculate the second harmonic distortion `D2`.',
      options: [
        { id: 'a', label: '`20%`' },
        { id: 'b', label: '`5%`' },
        { id: 'c', label: '`10%`' },
        { id: 'd', label: '`2.5%`' },
      ],
      correctId: 'c',
      explanation:
        '`D2 = [½(220 + 20) − 100] / (220 − 20) = (120 − 100) / 200 = 20 / 200 = 10%`.',
    },
    {
      id: 'u4-q6',
      topicCovered: 'Push-Pull Cancellation',
      tag: 'Conceptual',
      prompt:
        'A key advantage of a balanced **Push-Pull** output stage (Class A, B, or AB) over a single-ended power amplifier is that:',
      options: [
        { id: 'a', label: 'All even-order harmonics (`2f, 4f, …`) cancel out in the load.' },
        { id: 'b', label: 'All odd-order harmonics (`3f, 5f, …`) cancel out in the load.' },
        { id: 'c', label: 'Each transistor carries twice the DC current of a single-ended stage.' },
        { id: 'd', label: 'It eliminates the need for any power supply.' },
      ],
      correctId: 'a',
      explanation:
        'Because the two matched halves operate `180°` out of phase, subtracting `i1(t) − i2(t)` reinforces odd harmonics (including the fundamental) while canceling all even-order distortion (`D2, D4, …`).',
    },
    {
      id: 'u4-q7',
      topicCovered: 'Class B Efficiency',
      tag: 'Exam Favorite',
      prompt:
        'What is the maximum theoretical efficiency of an ideal **Class B** complementary-symmetry push-pull amplifier (`Vo,peak = VCC`)?',
      options: [
        { id: 'a', label: '`25%`' },
        { id: 'b', label: '`50%`' },
        { id: 'c', label: '`100%`' },
        { id: 'd', label: '`π / 4 ≈ 78.5%`' },
      ],
      correctId: 'd',
      explanation:
        'At full swing (`Vo,peak = VCC`), `PAC = VCC²/(2RL)` and `PDC = 2VCC²/(πRL)`, giving `ηmax = PAC / PDC = π / 4 ≈ 78.5%`.',
    },
    {
      id: 'u4-q8',
      topicCovered: 'Class B Power Dissipation',
      tag: 'Analytical',
      prompt:
        'In a Class B complementary push-pull stage powered by `±VCC`, at what peak output voltage `Vo,peak` does transistor power dissipation `PD` reach its **maximum**?',
      options: [
        { id: 'a', label: '`Vo,peak = 0` (idle)' },
        { id: 'b', label: '`Vo,peak = (2 / π) · VCC ≈ 0.637 · VCC`' },
        { id: 'c', label: '`Vo,peak = VCC` (maximum output)' },
        { id: 'd', label: '`Vo,peak = VCC / 2`' },
      ],
      correctId: 'b',
      explanation:
        'Differentiating `PD(Vo,peak) = (2VCC·Vo,peak)/(πRL) − Vo,peak²/(2RL)` with respect to `Vo,peak` sets maximum dissipation at `Vo,peak = (2/π)·VCC ≈ 0.637·VCC`.',
    },
    {
      id: 'u4-q9',
      topicCovered: 'Crossover Distortion',
      tag: 'Conceptual',
      prompt:
        'What causes **crossover distortion** around `vi = 0 V` in a simple complementary NPN/PNP Class B emitter follower?',
      options: [
        { id: 'a', label: 'Both transistors saturate simultaneously.' },
        { id: 'b', label: 'Transformer core hysteresis at high power.' },
        { id: 'c', label: 'Neither transistor conducts while `|vi| < VBE(on) ≈ 0.7 V`, creating a dead zone at every zero crossing.' },
        { id: 'd', label: 'Excessive Miller capacitance at `10 Hz`.' },
      ],
      correctId: 'c',
      explanation:
        'Because silicon BJTs require `|VBE| ≈ 0.7 V` to turn on, both QN and QP remain cut off inside `−0.7 V < vi < +0.7 V`, flattening the output waveform at zero crossings.',
    },
    {
      id: 'u4-q10',
      topicCovered: 'Class AB Operation',
      tag: 'Conceptual',
      prompt:
        'How does a **Class AB** complementary stage eliminate crossover distortion while retaining high efficiency?',
      options: [
        { id: 'a', label: 'By adding a large series resistor at the load.' },
        { id: 'b', label: 'By running both transistors at `ICQ = VCC / RL`.' },
        { id: 'c', label: 'By replacing the NPN/PNP pair with a single Class C stage.' },
        { id: 'd', label: 'By applying a small quiescent DC bias (`≈ 1.4 V` using two diodes or a `VBE` multiplier) so both transistors conduct slightly at `vi = 0`.' },
      ],
      correctId: 'd',
      explanation:
        'Pre-biasing QN and QP right at the edge of conduction with a matched diode string or `VBE` multiplier bridges the `±0.7 V` dead band cleanly without sacrificing Class B’s high efficiency.',
    },
    {
      id: 'u4-q11',
      topicCovered: 'Class C Amplifiers',
      tag: 'Conceptual',
      prompt:
        'Because a **Class C** amplifier conducts in narrow current pulses (`< 180°`), why can it still deliver a clean sinusoidal RF signal to the load?',
      options: [
        { id: 'a', label: 'A high-`Q` parallel LC tuned tank at the output acts as a flywheel filter, passing the fundamental `fo` and rejecting harmonics.' },
        { id: 'b', label: 'It uses complementary NPN and PNP power transistors in push-pull.' },
        { id: 'c', label: 'Its conduction angle automatically expands to `360°`.' },
        { id: 'd', label: 'Class C amplifies only DC signals.' },
      ],
      correctId: 'a',
      explanation:
        'The tuned LC tank resonates at the carrier frequency `fo`, storing energy during the brief conduction pulse and ringing smoothly into a pure sinusoid while shorting out `2fo, 3fo, …`.',
    },
    {
      id: 'u4-q12',
      topicCovered: 'Class C Efficiency',
      tag: 'Conceptual',
      prompt:
        'Which application best suits a **Class C** power amplifier (`η > 85%`)?',
      options: [
        { id: 'a', label: 'High-fidelity wideband audio loudspeaker driver (`20 Hz – 20 kHz`).' },
        { id: 'b', label: 'Narrowband radio-frequency (RF) carrier transmitter stages.' },
        { id: 'c', label: 'DC precision instrumentation preamplifier.' },
        { id: 'd', label: 'Low-level differential microphone preamplifier.' },
      ],
      correctId: 'b',
      explanation:
        'Class C cannot amplify wideband audio without severe distortion, so it is used in tuned RF transmitters where the LC tank selects a narrow carrier band at very high efficiency.',
    },
    {
      id: 'u4-q13',
      topicCovered: 'Power BJT vs Power MOSFET',
      tag: 'Exam Favorite',
      prompt:
        'Why are **Power MOSFETs** (VMOS/DMOS) immune to the **thermal runaway** and current hogging that affect **Power BJTs**?',
      options: [
        { id: 'a', label: 'Power MOSFETs have negative temperature coefficient of `RDS(on)`.' },
        { id: 'b', label: 'Power MOSFETs cannot conduct more than `10 mA`.' },
        { id: 'c', label: 'Power MOSFETs have zero junction-to-case thermal resistance `θJC`.' },
        { id: 'd', label: 'Power MOSFETs have a **positive** temperature coefficient of `RDS(on)` (carrier mobility drops as temperature rises, limiting current automatically).' },
      ],
      correctId: 'd',
      explanation:
        'In a Power BJT, `VBE` drops `~2 mV/°C`, causing hotter regions to draw more current (thermal runaway / secondary breakdown). In a Power MOSFET, higher temperature increases `RDS(on)`, forcing current to balance across parallel cells.',
    },
    {
      id: 'u4-q14',
      topicCovered: 'Thermal Resistance',
      tag: 'Analytical',
      prompt:
        'A power transistor dissipates `PD = 20 W` at ambient temperature `TA = 25 °C`. If `θJC = 1.5 °C/W`, `θCS = 0.5 °C/W`, and heatsink `θSA = 3.0 °C/W`, what is the junction temperature `TJ`?',
      options: [
        { id: 'a', label: '`85 °C`' },
        { id: 'b', label: '`100 °C`' },
        { id: 'c', label: '`125 °C`' },
        { id: 'd', label: '`150 °C`' },
      ],
      correctId: 'c',
      explanation:
        '`TJ = TA + PD · (θJC + θCS + θSA) = 25 + 20 × (1.5 + 0.5 + 3.0) = 25 + 100 = 125 °C`.',
    },
    {
      id: 'u4-q15',
      topicCovered: 'Transformer Impedance Matching',
      tag: 'Analytical',
      prompt:
        'A transformer-coupled Class A stage drives an `8 Ω` loudspeaker through a step-down transformer with turns ratio `N1 : N2 = 10 : 1`. What effective AC load resistance `R\'L` does the collector see?',
      options: [
        { id: 'a', label: '`800 Ω`' },
        { id: 'b', label: '`80 Ω`' },
        { id: 'c', label: '`0.08 Ω`' },
        { id: 'd', label: '`8 Ω`' },
      ],
      correctId: 'a',
      explanation:
        'Impedance reflects by the square of the turns ratio: `R\'L = (N1 / N2)² · RL = 10² × 8 Ω = 800 Ω`.',
    },
  ],

  /* ========================================================================
   * UNIT 5: TUNED AMPLIFIERS & MULTIVIBRATORS (15 MCQs)
   * Answer key pattern: c, d, a, b, d, c, b, a, d, b, c, a, b, d, c
   * (3 a, 4 b, 4 c, 4 d — balanced, no adjacent repeats)
   * ======================================================================*/
  'unit-5': [
    {
      id: 'u5-q1',
      topicCovered: 'Single-Tuned Resonance',
      tag: 'Conceptual',
      prompt:
        'At the resonant frequency `fr = 1 / (2π√(L·C))` of a single-tuned parallel RLC amplifier load, how do the tank impedance and voltage gain behave?',
      options: [
        { id: 'a', label: 'Tank impedance drops to zero, giving minimum gain.' },
        { id: 'b', label: 'The tank acts purely inductive with `90°` phase lead.' },
        { id: 'c', label: 'Reactive susceptances cancel, tank impedance peaks at `Rp(eff)`, and voltage gain reaches its maximum.' },
        { id: 'd', label: 'Voltage gain becomes independent of `gm` and `Rp`.' },
      ],
      correctId: 'c',
      explanation:
        'At `fr`, inductive and capacitive currents cancel (`ωL = 1/(ωC)`), leaving a purely resistive maximum tank impedance `Rp(eff)` and peak midband gain `|Av,max| = gm · Rp(eff)`.',
    },
    {
      id: 'u5-q2',
      topicCovered: 'Single-Tuned Q & Bandwidth',
      tag: 'Exam Favorite',
      prompt:
        'For a single-tuned amplifier with center frequency `fr` and effective loaded quality factor `Qeff`, what is its `-3 dB` bandwidth `BW`?',
      options: [
        { id: 'a', label: '`BW = fr · Qeff`' },
        { id: 'b', label: '`BW = Qeff / fr`' },
        { id: 'c', label: '`BW = 2π · fr / Qeff`' },
        { id: 'd', label: '`BW = fr / Qeff`' },
      ],
      correctId: 'd',
      explanation:
        'Higher effective `Qeff` sharpens selectivity and narrows the `-3 dB` passband according to `BW = fr / Qeff`.',
    },
    {
      id: 'u5-q3',
      topicCovered: 'Single-Tuned Numerical',
      tag: 'Analytical',
      prompt:
        'A single-tuned IF amplifier is centered at `fr = 455 kHz` with loaded quality factor `Qeff = 45.5`. What is its `-3 dB` bandwidth `BW`?',
      options: [
        { id: 'a', label: '`10 kHz`' },
        { id: 'b', label: '`20.7 kHz`' },
        { id: 'c', label: '`45.5 kHz`' },
        { id: 'd', label: '`100 Hz`' },
      ],
      correctId: 'a',
      explanation:
        '`BW = fr / Qeff = 455 kHz / 45.5 = 10 kHz` (covering `450 kHz` to `460 kHz`).',
    },
    {
      id: 'u5-q4',
      topicCovered: 'Synchronous Tuning',
      tag: 'Analytical',
      prompt:
        'When `n = 3` identical single-tuned stages (each with `BW1 = 20 kHz`) are **synchronously tuned** to the exact same `fr`, what is the overall cascaded bandwidth `BW3`?',
      options: [
        { id: 'a', label: '`20.0 kHz`' },
        { id: 'b', label: '`10.2 kHz`' },
        { id: 'c', label: '`12.9 kHz`' },
        { id: 'd', label: '`60.0 kHz`' },
      ],
      correctId: 'b',
      explanation:
        'Synchronous tuning shrinks bandwidth by `√(2^(1/n) − 1)`. For `n = 3`, `√(2^(1/3) − 1) ≈ 0.510`, giving `BW3 = 20 kHz × 0.510 ≈ 10.2 kHz`.',
    },
    {
      id: 'u5-q5',
      topicCovered: 'Double-Tuned Amplifiers',
      tag: 'Exam Favorite',
      prompt:
        'In a **double-tuned** magnetically coupled RF amplifier (`Q1 = Q2 = Q`), what occurs when the coupling coefficient `k` exceeds the critical value (`k > kc = 1/Q`, over-coupled)?',
      options: [
        { id: 'a', label: 'Gain drops to zero at all frequencies.' },
        { id: 'b', label: 'The response becomes narrower than a single-tuned stage.' },
        { id: 'c', label: 'The secondary coil short-circuits the primary supply.' },
        { id: 'd', label: 'The frequency response exhibits two symmetric peaks separated by a small dip at `fr`, widening the passband.' },
      ],
      correctId: 'd',
      explanation:
        'At critical coupling (`k·Q = 1`), the passband is maximally flat; when over-coupled (`k·Q > 1`), mutual inductance splits the resonance into a wider double-humped bandpass curve.',
    },
    {
      id: 'u5-q6',
      topicCovered: 'Stagger Tuning',
      tag: 'Conceptual',
      prompt:
        'What is the main purpose of **stagger tuning** in a multistage tuned amplifier?',
      options: [
        { id: 'a', label: 'To make every stage resonate at the exact same frequency `fr`.' },
        { id: 'b', label: 'To convert the tuned amplifier into a DC amplifier.' },
        { id: 'c', label: 'To offset individual stage center frequencies (`fr1, fr2, …`) slightly around `f0`, achieving a flat, wideband passband with steep skirts and no synchronous shrinkage.' },
        { id: 'd', label: 'To increase crossover distortion.' },
      ],
      correctId: 'c',
      explanation:
        'By staggering adjacent stages slightly below and above the center frequency (e.g., Butterworth stagger pair), overall bandwidth stays wide with a flat passband and sharp out-of-band rolloff.',
    },
    {
      id: 'u5-q7',
      topicCovered: 'Multivibrator Families',
      tag: 'Conceptual',
      prompt:
        'How are **Bistable**, **Monostable**, and **Astable** transistor multivibrators classified by their number of **stable** operating states?',
      options: [
        { id: 'a', label: 'Bistable: `0`, Monostable: `1`, Astable: `2`' },
        { id: 'b', label: 'Bistable: `2`, Monostable: `1`, Astable: `0`' },
        { id: 'c', label: 'Bistable: `1`, Monostable: `2`, Astable: `0`' },
        { id: 'd', label: 'All three have `2` stable states.' },
      ],
      correctId: 'b',
      explanation:
        'Bistable has 2 stable states (memory flip-flop), Monostable has 1 stable + 1 quasi-stable state (one-shot pulse), and Astable has 0 stable states (free-running clock/square wave).',
    },
    {
      id: 'u5-q8',
      topicCovered: 'Bistable Multivibrator',
      tag: 'Conceptual',
      prompt:
        'In a cross-coupled BJT **Bistable** multivibrator, what is the role of the small **commutating (speed-up) capacitors** placed in parallel with the cross-coupling base resistors?',
      options: [
        { id: 'a', label: 'They improve switching speed by transferring sudden collector voltage steps rapidly to the opposite base and supplying excess base charge.' },
        { id: 'b', label: 'They convert the flip-flop into a free-running astable oscillator.' },
        { id: 'c', label: 'They block DC bias permanently so both transistors remain OFF.' },
        { id: 'd', label: 'They set the LC resonant frequency.' },
      ],
      correctId: 'a',
      explanation:
        'Speed-up capacitors bypass the cross-coupling resistors during fast edges, overriding input capacitance `Cbe`/`Cπ` and sweeping stored base charge out quickly for crisp transitions.',
    },
    {
      id: 'u5-q9',
      topicCovered: 'Monostable Multivibrator',
      tag: 'Conceptual',
      prompt:
        'Which coupling configuration creates a **Monostable** (one-shot) transistor multivibrator?',
      options: [
        { id: 'a', label: 'Both collector-to-base paths are purely resistive (DC-coupled).' },
        { id: 'b', label: 'Both collector-to-base paths are purely capacitive (AC-coupled).' },
        { id: 'c', label: 'An LC transformer replaces both collector resistors.' },
        { id: 'd', label: 'One cross-coupling path is resistive (DC-coupled) and the other is capacitive (`R-C` AC-coupled).' },
      ],
      correctId: 'd',
      explanation:
        'One DC-coupled path latches the stable state, while the single AC-coupled `RC` timing path holds the triggered quasi-stable state for a fixed pulse width `T ≈ 0.693·R·C` before returning.',
    },
    {
      id: 'u5-q10',
      topicCovered: 'Monostable Pulse Width',
      tag: 'Analytical',
      prompt:
        'A BJT Monostable multivibrator uses timing components `R = 20 kΩ` and `C = 10 nF` (with `VCC ≫ VBE`). What is the approximate output pulse width `T ≈ 0.693 · R · C`?',
      options: [
        { id: 'a', label: '`200 µs`' },
        { id: 'b', label: '`138.6 µs`' },
        { id: 'c', label: '`69.3 µs`' },
        { id: 'd', label: '`1.39 ms`' },
      ],
      correctId: 'b',
      explanation:
        '`T ≈ 0.693 × 20 kΩ × 10 nF = 0.693 × 200 µs = 138.6 µs`.',
    },
    {
      id: 'u5-q11',
      topicCovered: 'Astable Multivibrator',
      tag: 'Conceptual',
      prompt:
        'In a collector-coupled BJT **Astable** multivibrator, how are the two transistors coupled to each other, and what determines the output square-wave period `T`?',
      options: [
        { id: 'a', label: 'Both paths are DC-coupled; `T` is set only by `RE`.' },
        { id: 'b', label: 'One path is DC and one is AC; it oscillates only when triggered.' },
        { id: 'c', label: 'Both collector-to-base paths are AC-coupled via `R1·C1` and `R2·C2`, yielding `T ≈ 0.693·(R1·C1 + R2·C2)`.' },
        { id: 'd', label: 'Both bases are tied directly to ground.' },
      ],
      correctId: 'c',
      explanation:
        'Because neither side has a DC-holding path, `C1` and `C2` alternately charge through `R1` and `R2`, switching `Q1` and `Q2` continuously with period `T = T1 + T2 ≈ 0.693(R1C1 + R2C2)`.',
    },
    {
      id: 'u5-q12',
      topicCovered: 'Astable Frequency Numerical',
      tag: 'Analytical',
      prompt:
        'A symmetrical BJT Astable multivibrator uses `R1 = R2 = 10 kΩ` and `C1 = C2 = 0.05 µF`. Using `T ≈ 1.386 · R · C`, what is the approximate oscillation frequency `f = 1 / T`?',
      options: [
        { id: 'a', label: '`1.44 kHz`' },
        { id: 'b', label: '`721 Hz`' },
        { id: 'c', label: '`2.00 kHz`' },
        { id: 'd', label: '`500 Hz`' },
      ],
      correctId: 'a',
      explanation:
        '`T ≈ 1.386 × 10 kΩ × 0.05 µF = 0.693 ms`, so `f = 1 / 0.693 ms ≈ 1.44 kHz` with a `50%` duty cycle.',
    },
    {
      id: 'u5-q13',
      topicCovered: 'Schmitt Trigger Mechanism',
      tag: 'Exam Favorite',
      prompt:
        'In a two-transistor BJT **Schmitt Trigger**, how is positive regenerative feedback achieved to produce snap-action switching?',
      options: [
        { id: 'a', label: 'Through two cross-coupled timing capacitors.' },
        { id: 'b', label: 'Through a shared unbypassed emitter resistor `RE` (emitter-coupled positive feedback) plus collector-to-base voltage divider from `Q1` to `Q2`.' },
        { id: 'c', label: 'By connecting an LC tank between both collectors.' },
        { id: 'd', label: 'By removing the collector resistors completely.' },
      ],
      correctId: 'b',
      explanation:
        'In a BJT Schmitt Trigger, `Q1` and `Q2` share emitter resistor `RE`. As `Q1` turns ON, it pulls `Q2`’s base down while `Q2` turns OFF—reducing current in `RE` and lowering `VE`, which accelerates `Q1` turning ON.',
    },
    {
      id: 'u5-q14',
      topicCovered: 'Schmitt Trigger Hysteresis',
      tag: 'Analytical',
      prompt:
        'A Schmitt Trigger switches HIGH when the rising input crosses `VUTP = 4.2 V` and switches LOW when the falling input crosses `VLTP = 2.6 V`. What is its **hysteresis voltage** `VH`, and what benefit does it give?',
      options: [
        { id: 'a', label: '`VH = 6.8 V`; doubles the output frequency.' },
        { id: 'b', label: '`VH = 3.4 V`; eliminates DC power consumption.' },
        { id: 'c', label: '`VH = 1.6 V`; converts square waves into sine waves.' },
        { id: 'd', label: '`VH = 1.6 V`; prevents false chattering on noisy or slowly varying input signals.' },
      ],
      correctId: 'd',
      explanation:
        'Hysteresis is `VH = VUTP − VLTP = 4.2 V − 2.6 V = 1.6 V`. Any input noise smaller than `1.6 V` peak-to-peak around a threshold cannot cause spurious multiple transitions.',
    },
    {
      id: 'u5-q15',
      topicCovered: 'Multivibrator Square Edges',
      tag: 'Conceptual',
      prompt:
        'In a standard BJT Astable multivibrator, why are the rising edges of the collector output waveforms slightly **rounded** rather than perfectly vertical?',
      options: [
        { id: 'a', label: 'Because of thermal runaway in the collector.' },
        { id: 'b', label: 'Because `CE` shorts the collector to ground.' },
        { id: 'c', label: 'Because when a transistor turns OFF, its timing capacitor (`C1` or `C2`) must recharge through collector resistor `RC` with time constant `RC · C`.' },
        { id: 'd', label: 'Because `VUTP` equals `VLTP`.' },
      ],
      correctId: 'c',
      explanation:
        'When `Q1` cuts off, its collector rises toward `+VCC` as `C1` recharges through `RC1`, producing an exponential rise (`τ = RC1·C1`). Adding isolating diodes sharpens the collector edge.',
    },
  ],
};
