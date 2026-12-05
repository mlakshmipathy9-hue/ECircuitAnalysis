export type TabId = 'quiz' | 'notes' | 'lab' | 'coupling' | 'tutor';

export interface LabParameters {
  gm1: number;   // mA/V
  rc1: number;   // kOhm
  fL1: number;   // Hz
  fH1: number;   // kHz
  ri2: number;   // kOhm
  av2: number;   // V/V (magnitude)
  stages: number; // n = 1..5
}

export interface LabMetrics {
  rL1Eff: number;          // kOhm = RC1 || Ri2
  loadingFactor: number;   // percentage of RC1 retained
  av1Unloaded: number;     // magnitude V/V
  av1Loaded: number;       // magnitude V/V
  loadingLossDb: number;   // positive dB drop due to loading
  avTotalLinear: number;   // 2-stage overall |Av1(loaded) * Av2|
  avTotalDb: number;       // 20 log10(avTotalLinear)
  singleStageDb: number;   // 20 log10(av1Loaded)
  cascadedNDb: number;     // n * 20 log10(av1Loaded)
  shrinkFactor: number;    // sqrt(2^(1/n) - 1)
  fLn: number;             // Hz = fL1 / shrinkFactor
  fHn: number;             // kHz = fH1 * shrinkFactor
  bwSingleKhz: number;     // kHz
  bwCascadedKhz: number;   // kHz
  bwRetainedPct: number;   // percentage of bandwidth retained
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export function computeLabMetrics(params: LabParameters): LabMetrics {
  const { gm1, rc1, fL1, fH1, ri2, av2, stages } = params;
  const rL1Eff = (rc1 * ri2) / (rc1 + ri2);
  const loadingFactor = (rL1Eff / rc1) * 100;

  // gm1 is in mA/V (= mS) and resistors are in kOhm, so mS * kOhm = dimensionless V/V
  const av1Unloaded = gm1 * rc1;
  const av1Loaded = gm1 * rL1Eff;
  const loadingLossDb =
    av1Unloaded > 0 && av1Loaded > 0
      ? 20 * Math.log10(av1Unloaded / av1Loaded)
      : 0;

  const avTotalLinear = av1Loaded * av2;
  const avTotalDb = avTotalLinear > 0 ? 20 * Math.log10(avTotalLinear) : 0;
  const singleStageDb = av1Loaded > 0 ? 20 * Math.log10(av1Loaded) : 0;
  const cascadedNDb = stages * singleStageDb;

  const shrinkFactor = Math.sqrt(Math.pow(2, 1 / stages) - 1);
  const fLn = fL1 / shrinkFactor;
  const fHn = fH1 * shrinkFactor;

  const bwSingleKhz = Math.max(0, fH1 - fL1 / 1000);
  const bwCascadedKhz = Math.max(0, fHn - fLn / 1000);
  const bwRetainedPct =
    bwSingleKhz > 0 ? (bwCascadedKhz / bwSingleKhz) * 100 : 0;

  return {
    rL1Eff,
    loadingFactor,
    av1Unloaded,
    av1Loaded,
    loadingLossDb,
    avTotalLinear,
    avTotalDb,
    singleStageDb,
    cascadedNDb,
    shrinkFactor,
    fLn,
    fHn,
    bwSingleKhz,
    bwCascadedKhz,
    bwRetainedPct,
  };
}
