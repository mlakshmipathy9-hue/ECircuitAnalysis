import React from 'react';

type NotationNode =
  | { kind: 'text'; value: string }
  | { kind: 'var'; base: string; prime?: boolean; sub?: string; italicBase?: boolean }
  | { kind: 'sup'; children: NotationNode[] }
  | { kind: 'sqrt'; children: NotationNode[] };

/**
 * Curated IEEE / Sedra & Smith electrical engineering symbol table.
 * Ordered longest-first so multi-character subscripts (e.g. Av(total, dB), CM,in, ICBO)
 * always match before shorter prefixes (e.g. Av, CM, IC).
 */
interface SymbolSpec {
  pattern: string;
  base: string;
  sub: string;
  prime?: boolean;
  italicBase?: boolean;
  prefix?: string;
}

const SYMBOL_SPECS: SymbolSpec[] = [
  // Logarithm
  { pattern: 'log10', base: 'log', sub: '10', italicBase: false },

  // Bandwidth & CMRR
  { pattern: 'CMRR\\(dB\\)', base: 'CMRR', sub: 'dB', italicBase: false },
  { pattern: 'CMRR\\(SE\\)', base: 'CMRR', sub: 'SE', italicBase: false },
  { pattern: 'BWn', base: 'BW', sub: 'n', italicBase: false },
  { pattern: 'BW1', base: 'BW', sub: '1', italicBase: false },
  { pattern: 'BWf', base: 'BW', sub: 'f', italicBase: false },

  // Differentials & derivatives
  { pattern: 'ΔVOS', prefix: 'Δ', base: 'V', sub: 'OS', italicBase: true },
  { pattern: 'ΔVBE1', prefix: 'Δ', base: 'V', sub: 'BE1', italicBase: true },
  { pattern: 'ΔVBE2', prefix: 'Δ', base: 'V', sub: 'BE2', italicBase: true },
  { pattern: 'ΔVBE', prefix: 'Δ', base: 'V', sub: 'BE', italicBase: true },
  { pattern: 'ΔVCE', prefix: 'Δ', base: 'V', sub: 'CE', italicBase: true },
  { pattern: 'ΔVCC', prefix: 'Δ', base: 'V', sub: 'CC', italicBase: true },
  { pattern: 'ΔVo', prefix: 'Δ', base: 'V', sub: 'o', italicBase: true },
  { pattern: 'ΔVt', prefix: 'Δ', base: 'V', sub: 't', italicBase: true },
  { pattern: 'ΔIS', prefix: 'Δ', base: 'I', sub: 'S', italicBase: true },
  { pattern: 'ΔIC', prefix: 'Δ', base: 'I', sub: 'C', italicBase: true },
  { pattern: 'ΔIB', prefix: 'Δ', base: 'I', sub: 'B', italicBase: true },
  { pattern: 'ΔRD', prefix: 'Δ', base: 'R', sub: 'D', italicBase: true },
  { pattern: 'ΔRC', prefix: 'Δ', base: 'R', sub: 'C', italicBase: true },
  { pattern: 'dVOS', prefix: 'd', base: 'V', sub: 'OS', italicBase: true },
  { pattern: 'dVBE', prefix: 'd', base: 'V', sub: 'BE', italicBase: true },
  { pattern: 'dT', prefix: 'd', base: 'T', sub: '', italicBase: true },

  // Prime effective resistances & voltages (R'L1, R'L, R'C1, R'sig, R's, v'o)
  { pattern: "R'sig", base: 'R', prime: true, sub: 'sig', italicBase: true },
  { pattern: "R'L1", base: 'R', prime: true, sub: 'L1', italicBase: true },
  { pattern: "R'L2", base: 'R', prime: true, sub: 'L2', italicBase: true },
  { pattern: "R'L", base: 'R', prime: true, sub: 'L', italicBase: true },
  { pattern: "R'C1", base: 'R', prime: true, sub: 'C1', italicBase: true },
  { pattern: "R'C", base: 'R', prime: true, sub: 'C', italicBase: true },
  { pattern: "R'E", base: 'R', prime: true, sub: 'E', italicBase: true },
  { pattern: "R'B", base: 'R', prime: true, sub: 'B', italicBase: true },
  { pattern: "R's", base: 'R', prime: true, sub: 's', italicBase: true },
  { pattern: "v'o", base: 'v', prime: true, sub: 'o', italicBase: true },

  // Voltage & current gains
  { pattern: 'Av\\(total, dB\\)', base: 'A', sub: 'v(total, dB)', italicBase: true },
  { pattern: 'Av\\(total\\)', base: 'A', sub: 'v(total)', italicBase: true },
  { pattern: 'Av1\\(loaded\\)', base: 'A', sub: 'v1(loaded)', italicBase: true },
  { pattern: 'Av1\\(open\\)', base: 'A', sub: 'v1(open)', italicBase: true },
  { pattern: 'Av\\(open\\)', base: 'A', sub: 'v(open)', italicBase: true },
  { pattern: 'Av1\\(Cascode\\)', base: 'A', sub: 'v1(Cascode)', italicBase: true },
  { pattern: 'Av\\(Cascode\\)', base: 'A', sub: 'v(Cascode)', italicBase: true },
  { pattern: 'Av\\(Darlington\\)', base: 'A', sub: 'v(Darlington)', italicBase: true },
  { pattern: 'Ai\\(Darlington\\)', base: 'A', sub: 'i(Darlington)', italicBase: true },
  { pattern: 'Av\\(CE\\)', base: 'A', sub: 'v(CE)', italicBase: true },
  { pattern: 'Av1\\(dB\\)', base: 'A', sub: 'v1(dB)', italicBase: true },
  { pattern: 'Av2\\(dB\\)', base: 'A', sub: 'v2(dB)', italicBase: true },
  { pattern: 'Avk\\(dB\\)', base: 'A', sub: 'vk(dB)', italicBase: true },
  { pattern: 'Av\\(dB\\)', base: 'A', sub: 'v(dB)', italicBase: true },
  { pattern: 'Ai\\(dB\\)', base: 'A', sub: 'i(dB)', italicBase: true },
  { pattern: 'Ap\\(dB\\)', base: 'A', sub: 'p(dB)', italicBase: true },
  { pattern: 'Avmid', base: 'A', sub: 'vmid', italicBase: true },
  { pattern: 'Av0', base: 'A', sub: 'v0', italicBase: true },
  { pattern: 'Av1', base: 'A', sub: 'v1', italicBase: true },
  { pattern: 'Av2', base: 'A', sub: 'v2', italicBase: true },
  { pattern: 'Av3', base: 'A', sub: 'v3', italicBase: true },
  { pattern: 'Avk', base: 'A', sub: 'vk', italicBase: true },
  { pattern: 'Avn', base: 'A', sub: 'vn', italicBase: true },
  { pattern: 'Avf', base: 'A', sub: 'vf', italicBase: true },
  { pattern: 'Avo', base: 'A', sub: 'vo', italicBase: true },
  { pattern: 'Avs', base: 'A', sub: 'vs', italicBase: true },
  { pattern: 'Ais', base: 'A', sub: 'is', italicBase: true },
  { pattern: 'Av', base: 'A', sub: 'v', italicBase: true },
  { pattern: 'Acm→d', base: 'A', sub: 'cm→d', italicBase: true },
  { pattern: 'Acm\\(SE\\)', base: 'A', sub: 'cm(SE)', italicBase: true },
  { pattern: 'Ad\\(SE\\)', base: 'A', sub: 'd(SE)', italicBase: true },
  { pattern: 'Acm', base: 'A', sub: 'cm', italicBase: true },
  { pattern: 'Aol', base: 'A', sub: 'ol', italicBase: true },
  { pattern: 'Aif', base: 'A', sub: 'if', italicBase: true },
  { pattern: 'Ai', base: 'A', sub: 'i', italicBase: true },
  { pattern: 'Ap', base: 'A', sub: 'p', italicBase: true },
  { pattern: 'Af', base: 'A', sub: 'f', italicBase: true },
  { pattern: 'Ad', base: 'A', sub: 'd', italicBase: true },

  // Small-signal AC voltages
  { pattern: 'vout', base: 'v', sub: 'out', italicBase: true },
  { pattern: 'vin', base: 'v', sub: 'in', italicBase: true },
  { pattern: 'vicm', base: 'v', sub: 'icm', italicBase: true },
  { pattern: 'vcm', base: 'v', sub: 'cm', italicBase: true },
  { pattern: 'vCM', base: 'v', sub: 'CM', italicBase: true },
  { pattern: 'vid\\(max\\)', base: 'v', sub: 'id(max)', italicBase: true },
  { pattern: 'vid', base: 'v', sub: 'id', italicBase: true },
  { pattern: 'vod', base: 'v', sub: 'od', italicBase: true },
  { pattern: 'Vid', base: 'V', sub: 'id', italicBase: true },
  { pattern: 'Vod', base: 'V', sub: 'od', italicBase: true },
  { pattern: 'vG1', base: 'v', sub: 'G1', italicBase: true },
  { pattern: 'vG2', base: 'v', sub: 'G2', italicBase: true },
  { pattern: 'vD1', base: 'v', sub: 'D1', italicBase: true },
  { pattern: 'vD2', base: 'v', sub: 'D2', italicBase: true },
  { pattern: 'vS', base: 'v', sub: 'S', italicBase: true },
  { pattern: 'vRon', base: 'v', sub: 'Ron', italicBase: true },
  { pattern: 'vRo1', base: 'v', sub: 'Ro1', italicBase: true },
  { pattern: 'vRo2', base: 'v', sub: 'Ro2', italicBase: true },
  { pattern: 'vRo3', base: 'v', sub: 'Ro3', italicBase: true },
  { pattern: 'vRo', base: 'v', sub: 'Ro', italicBase: true },
  { pattern: 'vRs', base: 'v', sub: 'Rs', italicBase: true },
  { pattern: 'voc', base: 'v', sub: 'oc', italicBase: true },
  { pattern: 'vi1', base: 'v', sub: 'i1', italicBase: true },
  { pattern: 'vi2', base: 'v', sub: 'i2', italicBase: true },
  { pattern: 'vi3', base: 'v', sub: 'i3', italicBase: true },
  { pattern: 'vo1', base: 'v', sub: 'o1', italicBase: true },
  { pattern: 'vo2', base: 'v', sub: 'o2', italicBase: true },
  { pattern: 'vo3', base: 'v', sub: 'o3', italicBase: true },
  { pattern: 'von', base: 'v', sub: 'on', italicBase: true },
  { pattern: 'vc1', base: 'v', sub: 'c1', italicBase: true },
  { pattern: 'vc2', base: 'v', sub: 'c2', italicBase: true },
  { pattern: 'vd1', base: 'v', sub: 'd1', italicBase: true },
  { pattern: 'vd2', base: 'v', sub: 'd2', italicBase: true },
  { pattern: 'vg1', base: 'v', sub: 'g1', italicBase: true },
  { pattern: 'vg2', base: 'v', sub: 'g2', italicBase: true },
  { pattern: 'vb1', base: 'v', sub: 'b1', italicBase: true },
  { pattern: 'vb2', base: 'v', sub: 'b2', italicBase: true },
  { pattern: 'vπ1', base: 'v', sub: 'π1', italicBase: true },
  { pattern: 'vπ2', base: 'v', sub: 'π2', italicBase: true },
  { pattern: 'vπ', base: 'v', sub: 'π', italicBase: true },
  { pattern: 'vBE1', base: 'v', sub: 'BE1', italicBase: true },
  { pattern: 'vBE2', base: 'v', sub: 'BE2', italicBase: true },
  { pattern: 'vBE', base: 'v', sub: 'BE', italicBase: true },
  { pattern: 'vCE', base: 'v', sub: 'CE', italicBase: true },
  { pattern: 'vGS', base: 'v', sub: 'GS', italicBase: true },
  { pattern: 'vDS', base: 'v', sub: 'DS', italicBase: true },
  { pattern: 'vbe', base: 'v', sub: 'be', italicBase: true },
  { pattern: 'vce', base: 'v', sub: 'ce', italicBase: true },
  { pattern: 'vgs1', base: 'v', sub: 'gs1', italicBase: true },
  { pattern: 'vgs2', base: 'v', sub: 'gs2', italicBase: true },
  { pattern: 'vgs', base: 'v', sub: 'gs', italicBase: true },
  { pattern: 'vds', base: 'v', sub: 'ds', italicBase: true },
  { pattern: 'v1', base: 'v', sub: '1', italicBase: true },
  { pattern: 'v2', base: 'v', sub: '2', italicBase: true },
  { pattern: 'vs', base: 'v', sub: 's', italicBase: true },
  { pattern: 'vL', base: 'v', sub: 'L', italicBase: true },
  { pattern: 'vO', base: 'v', sub: 'O', italicBase: true },
  { pattern: 'vI', base: 'v', sub: 'I', italicBase: true },
  { pattern: 'vB', base: 'v', sub: 'B', italicBase: true },
  { pattern: 'vC', base: 'v', sub: 'C', italicBase: true },
  { pattern: 'vE', base: 'v', sub: 'E', italicBase: true },
  { pattern: 'vi', base: 'v', sub: 'i', italicBase: true },
  { pattern: 'vo', base: 'v', sub: 'o', italicBase: true },
  { pattern: 'vb', base: 'v', sub: 'b', italicBase: true },
  { pattern: 'vc', base: 'v', sub: 'c', italicBase: true },
  { pattern: 've', base: 'v', sub: 'e', italicBase: true },

  // DC & threshold voltages
  { pattern: 'VBE\\(total\\)', base: 'V', sub: 'BE(total)', italicBase: true },
  { pattern: 'VBE\\(on\\)', base: 'V', sub: 'BE(on)', italicBase: true },
  { pattern: 'VCE\\(sat\\)', base: 'V', sub: 'CE(sat)', italicBase: true },
  { pattern: 'VOS\\(MOS, RD\\)', base: 'V', sub: 'OS(MOS, RD)', italicBase: true },
  { pattern: 'VOS\\(BJT, RC\\)', base: 'V', sub: 'OS(BJT, RC)', italicBase: true },
  { pattern: 'VOS\\(total\\)', base: 'V', sub: 'OS(total)', italicBase: true },
  { pattern: 'VOS\\(rms\\)', base: 'V', sub: 'OS(rms)', italicBase: true },
  { pattern: 'VOS\\(MOS\\)', base: 'V', sub: 'OS(MOS)', italicBase: true },
  { pattern: 'VOS\\(BJT\\)', base: 'V', sub: 'OS(BJT)', italicBase: true },
  { pattern: 'VOS\\(RD\\)', base: 'V', sub: 'OS(RD)', italicBase: true },
  { pattern: 'VOS\\(RC\\)', base: 'V', sub: 'OS(RC)', italicBase: true },
  { pattern: 'VOS,eff', base: 'V', sub: 'OS,eff', italicBase: true },
  { pattern: 'VOS1', base: 'V', sub: 'OS1', italicBase: true },
  { pattern: 'VOS2', base: 'V', sub: 'OS2', italicBase: true },
  { pattern: 'VOS3', base: 'V', sub: 'OS3', italicBase: true },
  { pattern: 'VOS', base: 'V', sub: 'OS', italicBase: true },
  { pattern: 'VOD', base: 'V', sub: 'OD', italicBase: true },
  { pattern: 'VBIAS', base: 'V', sub: 'BIAS', italicBase: true },
  { pattern: 'VUTP', base: 'V', sub: 'UTP', italicBase: true },
  { pattern: 'VLTP', base: 'V', sub: 'LTP', italicBase: true },
  { pattern: 'VRC', base: 'V', sub: 'RC', italicBase: true },
  { pattern: 'VRE', base: 'V', sub: 'RE', italicBase: true },
  { pattern: 'Vrms', base: 'V', sub: 'rms', italicBase: true },
  { pattern: 'Vout', base: 'V', sub: 'out', italicBase: true },
  { pattern: 'Vin', base: 'V', sub: 'in', italicBase: true },
  { pattern: 'Vpp', base: 'V', sub: 'pp', italicBase: true },
  { pattern: 'Vtn', base: 'V', sub: 'tn', italicBase: true },
  { pattern: 'VBE\\(total\\)', base: 'V', sub: 'BE(total)', italicBase: true },
  { pattern: 'VBE1', base: 'V', sub: 'BE1', italicBase: true },
  { pattern: 'VBE2', base: 'V', sub: 'BE2', italicBase: true },
  { pattern: 'VBEQ', base: 'V', sub: 'BEQ', italicBase: true },
  { pattern: 'VCEQ1', base: 'V', sub: 'CEQ1', italicBase: true },
  { pattern: 'VCEQ2', base: 'V', sub: 'CEQ2', italicBase: true },
  { pattern: 'VCEQ', base: 'V', sub: 'CEQ', italicBase: true },
  { pattern: 'VCE1', base: 'V', sub: 'CE1', italicBase: true },
  { pattern: 'VCE2', base: 'V', sub: 'CE2', italicBase: true },
  { pattern: 'VBE', base: 'V', sub: 'BE', italicBase: true },
  { pattern: 'VCE', base: 'V', sub: 'CE', italicBase: true },
  { pattern: 'VEB', base: 'V', sub: 'EB', italicBase: true },
  { pattern: 'VCB', base: 'V', sub: 'CB', italicBase: true },
  { pattern: 'VBC', base: 'V', sub: 'BC', italicBase: true },
  { pattern: 'VEC', base: 'V', sub: 'EC', italicBase: true },
  { pattern: 'VCC', base: 'V', sub: 'CC', italicBase: true },
  { pattern: 'VEE', base: 'V', sub: 'EE', italicBase: true },
  { pattern: 'VDD', base: 'V', sub: 'DD', italicBase: true },
  { pattern: 'VSS', base: 'V', sub: 'SS', italicBase: true },
  { pattern: 'VBB', base: 'V', sub: 'BB', italicBase: true },
  { pattern: 'VCM\\(max\\)', base: 'V', sub: 'CM(max)', italicBase: true },
  { pattern: 'VCM\\(min\\)', base: 'V', sub: 'CM(min)', italicBase: true },
  { pattern: 'VCM', base: 'V', sub: 'CM', italicBase: true },
  { pattern: 'VCS', base: 'V', sub: 'CS', italicBase: true },
  { pattern: 'VGS1', base: 'V', sub: 'GS1', italicBase: true },
  { pattern: 'VGS2', base: 'V', sub: 'GS2', italicBase: true },
  { pattern: 'VDS1', base: 'V', sub: 'DS1', italicBase: true },
  { pattern: 'VDS2', base: 'V', sub: 'DS2', italicBase: true },
  { pattern: 'VG1', base: 'V', sub: 'G1', italicBase: true },
  { pattern: 'VG2', base: 'V', sub: 'G2', italicBase: true },
  { pattern: 'VD1', base: 'V', sub: 'D1', italicBase: true },
  { pattern: 'VD2', base: 'V', sub: 'D2', italicBase: true },
  { pattern: 'VS', base: 'V', sub: 'S', italicBase: true },
  { pattern: 'VGS', base: 'V', sub: 'GS', italicBase: true },
  { pattern: 'VDS', base: 'V', sub: 'DS', italicBase: true },
  { pattern: 'VOV', base: 'V', sub: 'OV', italicBase: true },
  { pattern: 'VTH', base: 'V', sub: 'TH', italicBase: true },
  { pattern: 'Vth', base: 'V', sub: 'th', italicBase: true },
  { pattern: 'VTh', base: 'V', sub: 'Th', italicBase: true },
  { pattern: 'VDB', base: 'V', sub: 'DB', italicBase: true },
  { pattern: 'VSB', base: 'V', sub: 'SB', italicBase: true },
  { pattern: 'V0', base: 'V', sub: '0', italicBase: true },
  { pattern: 'VA', base: 'V', sub: 'A', italicBase: true },
  { pattern: 'VT', base: 'V', sub: 'T', italicBase: true },
  { pattern: 'Vt', base: 'V', sub: 't', italicBase: true },
  { pattern: 'VB', base: 'V', sub: 'B', italicBase: true },
  { pattern: 'VC', base: 'V', sub: 'C', italicBase: true },
  { pattern: 'VD', base: 'V', sub: 'D', italicBase: true },
  { pattern: 'VE', base: 'V', sub: 'E', italicBase: true },
  { pattern: 'Vm', base: 'V', sub: 'm', italicBase: true },
  { pattern: 'VH', base: 'V', sub: 'H', italicBase: true },
  { pattern: 'Vo', base: 'V', sub: 'o', italicBase: true },
  { pattern: 'Vi', base: 'V', sub: 'i', italicBase: true },
  { pattern: 'Vs', base: 'V', sub: 's', italicBase: true },
  { pattern: 'VL', base: 'V', sub: 'L', italicBase: true },
  { pattern: 'VC1', base: 'V', sub: 'C1', italicBase: true },
  { pattern: 'VC2', base: 'V', sub: 'C2', italicBase: true },
  { pattern: 'VB1', base: 'V', sub: 'B1', italicBase: true },
  { pattern: 'VB2', base: 'V', sub: 'B2', italicBase: true },
  { pattern: 'VE1', base: 'V', sub: 'E1', italicBase: true },
  { pattern: 'VE2', base: 'V', sub: 'E2', italicBase: true },
  { pattern: 'V1', base: 'V', sub: '1', italicBase: true },
  { pattern: 'V2', base: 'V', sub: '2', italicBase: true },
  { pattern: 'V3', base: 'V', sub: '3', italicBase: true },
  { pattern: 'V4', base: 'V', sub: '4', italicBase: true },
  { pattern: 'vx', base: 'v', sub: 'x', italicBase: true },

  // Currents
  { pattern: 'ICBO1', base: 'I', sub: 'CBO1', italicBase: true },
  { pattern: 'ICBO2', base: 'I', sub: 'CBO2', italicBase: true },
  { pattern: 'ICBO', base: 'I', sub: 'CBO', italicBase: true },
  { pattern: 'Idiv', base: 'I', sub: 'div', italicBase: true },
  { pattern: 'Imax', base: 'I', sub: 'max', italicBase: true },
  { pattern: 'Imin', base: 'I', sub: 'min', italicBase: true },
  { pattern: 'IEE', base: 'I', sub: 'EE', italicBase: true },
  { pattern: 'IOS', base: 'I', sub: 'OS', italicBase: true },
  { pattern: 'I0', base: 'I', sub: '0', italicBase: true },
  { pattern: 'I1', base: 'I', sub: '1', italicBase: true },
  { pattern: 'I2', base: 'I', sub: '2', italicBase: true },
  { pattern: 'I3', base: 'I', sub: '3', italicBase: true },
  { pattern: 'I4', base: 'I', sub: '4', italicBase: true },
  { pattern: 'I5', base: 'I', sub: '5', italicBase: true },
  { pattern: 'ICQ1', base: 'I', sub: 'CQ1', italicBase: true },
  { pattern: 'ICQ2', base: 'I', sub: 'CQ2', italicBase: true },
  { pattern: 'ICQ', base: 'I', sub: 'CQ', italicBase: true },
  { pattern: 'IBQ', base: 'I', sub: 'BQ', italicBase: true },
  { pattern: 'IEQ', base: 'I', sub: 'EQ', italicBase: true },
  { pattern: 'IDQ', base: 'I', sub: 'DQ', italicBase: true },
  { pattern: 'IQ', base: 'I', sub: 'Q', italicBase: true },
  { pattern: 'IC\\(total\\)', base: 'I', sub: 'C(total)', italicBase: true },
  { pattern: 'IC1', base: 'I', sub: 'C1', italicBase: true },
  { pattern: 'IC2', base: 'I', sub: 'C2', italicBase: true },
  { pattern: 'IB1', base: 'I', sub: 'B1', italicBase: true },
  { pattern: 'IB2', base: 'I', sub: 'B2', italicBase: true },
  { pattern: 'IE1', base: 'I', sub: 'E1', italicBase: true },
  { pattern: 'IE2', base: 'I', sub: 'E2', italicBase: true },
  { pattern: 'IC', base: 'I', sub: 'C', italicBase: true },
  { pattern: 'IB', base: 'I', sub: 'B', italicBase: true },
  { pattern: 'IE', base: 'I', sub: 'E', italicBase: true },
  { pattern: 'IL', base: 'I', sub: 'L', italicBase: true },
  { pattern: 'IT', base: 'I', sub: 'T', italicBase: true },
  { pattern: 'ISS', base: 'I', sub: 'SS', italicBase: true },
  { pattern: 'ID1', base: 'I', sub: 'D1', italicBase: true },
  { pattern: 'ID2', base: 'I', sub: 'D2', italicBase: true },
  { pattern: 'ID', base: 'I', sub: 'D', italicBase: true },
  { pattern: 'IES', base: 'I', sub: 'ES', italicBase: true },
  { pattern: 'ICS', base: 'I', sub: 'CS', italicBase: true },
  { pattern: 'Iin', base: 'I', sub: 'in', italicBase: true },
  { pattern: 'Iout', base: 'I', sub: 'out', italicBase: true },
  { pattern: 'IF', base: 'I', sub: 'F', italicBase: true },
  { pattern: 'IR', base: 'I', sub: 'R', italicBase: true },
  { pattern: 'IS', base: 'I', sub: 'S', italicBase: true },
  { pattern: 'Ic', base: 'I', sub: 'c', italicBase: true },
  { pattern: 'Ib', base: 'I', sub: 'b', italicBase: true },
  { pattern: 'Ie', base: 'I', sub: 'e', italicBase: true },
  { pattern: 'isig', base: 'i', sub: 'sig', italicBase: true },
  { pattern: 'iRC', base: 'i', sub: 'RC', italicBase: true },
  { pattern: 'iR1', base: 'i', sub: 'R1', italicBase: true },
  { pattern: 'iR2', base: 'i', sub: 'R2', italicBase: true },
  { pattern: 'iR3', base: 'i', sub: 'R3', italicBase: true },
  { pattern: 'iC1', base: 'i', sub: 'C1', italicBase: true },
  { pattern: 'iC2', base: 'i', sub: 'C2', italicBase: true },
  { pattern: 'iE1', base: 'i', sub: 'E1', italicBase: true },
  { pattern: 'iE2', base: 'i', sub: 'E2', italicBase: true },
  { pattern: 'iC', base: 'i', sub: 'C', italicBase: true },
  { pattern: 'iB', base: 'i', sub: 'B', italicBase: true },
  { pattern: 'iE', base: 'i', sub: 'E', italicBase: true },
  { pattern: 'iD1', base: 'i', sub: 'D1', italicBase: true },
  { pattern: 'iD2', base: 'i', sub: 'D2', italicBase: true },
  { pattern: 'iD', base: 'i', sub: 'D', italicBase: true },
  { pattern: 'ic\\(total\\)', base: 'i', sub: 'c(total)', italicBase: true },
  { pattern: 'ic1', base: 'i', sub: 'c1', italicBase: true },
  { pattern: 'ic2', base: 'i', sub: 'c2', italicBase: true },
  { pattern: 'ib1', base: 'i', sub: 'b1', italicBase: true },
  { pattern: 'ib2', base: 'i', sub: 'b2', italicBase: true },
  { pattern: 'ie1', base: 'i', sub: 'e1', italicBase: true },
  { pattern: 'ie2', base: 'i', sub: 'e2', italicBase: true },
  { pattern: 'id1', base: 'i', sub: 'd1', italicBase: true },
  { pattern: 'id2', base: 'i', sub: 'd2', italicBase: true },
  { pattern: 'ic', base: 'i', sub: 'c', italicBase: true },
  { pattern: 'ib', base: 'i', sub: 'b', italicBase: true },
  { pattern: 'ie', base: 'i', sub: 'e', italicBase: true },
  { pattern: 'ig', base: 'i', sub: 'g', italicBase: true },
  { pattern: 'id', base: 'i', sub: 'd', italicBase: true },
  { pattern: 'io', base: 'i', sub: 'o', italicBase: true },
  { pattern: 'ii', base: 'i', sub: 'i', italicBase: true },
  { pattern: 'iµ', base: 'i', sub: 'µ', italicBase: true },
  { pattern: 'iμ', base: 'i', sub: 'μ', italicBase: true },
  { pattern: 'iL', base: 'i', sub: 'L', italicBase: true },
  { pattern: 'i1', base: 'i', sub: '1', italicBase: true },
  { pattern: 'i2', base: 'i', sub: '2', italicBase: true },
  { pattern: 'ix', base: 'i', sub: 'x', italicBase: true },

  // Resistances, impedances & reactances
  { pattern: 'RDS\\(on\\)', base: 'R', sub: 'DS(on)', italicBase: true },
  { pattern: 'Ri\\(Darlington\\)', base: 'R', sub: 'i(Darlington)', italicBase: true },
  { pattern: 'Ro\\(Darlington\\)', base: 'R', sub: 'o(Darlington)', italicBase: true },
  { pattern: 'Ri\\(k\\+1\\)', base: 'R', sub: 'i(k+1)', italicBase: true },
  { pattern: 'Ri,seen', base: 'R', sub: 'i,seen', italicBase: true },
  { pattern: 'Re,eq', base: 'R', sub: 'e,eq', italicBase: true },
  { pattern: 'Rin\\(Darlington\\)', base: 'R', sub: 'in(Darlington)', italicBase: true },
  { pattern: 'Rout\\(Darlington\\)', base: 'R', sub: 'out(Darlington)', italicBase: true },
  { pattern: 'Rin\\(Cascode\\)', base: 'R', sub: 'in(Cascode)', italicBase: true },
  { pattern: 'Rout\\(Cascode\\)', base: 'R', sub: 'out(Cascode)', italicBase: true },
  { pattern: 'Rin\\(min\\)', base: 'R', sub: 'in(min)', italicBase: true },
  { pattern: 'Rout\\(max\\)', base: 'R', sub: 'out(max)', italicBase: true },
  { pattern: 'Ri\\(min\\)', base: 'R', sub: 'i(min)', italicBase: true },
  { pattern: 'Ro\\(max\\)', base: 'R', sub: 'o(max)', italicBase: true },
  { pattern: 'Ri2\\(CB\\)', base: 'R', sub: 'i2(CB)', italicBase: true },
  { pattern: 'Rsig', base: 'R', sub: 'sig', italicBase: true },
  { pattern: 'Rout', base: 'R', sub: 'out', italicBase: true },
  { pattern: 'Ricm', base: 'R', sub: 'icm', italicBase: true },
  { pattern: 'Rib1', base: 'R', sub: 'ib1', italicBase: true },
  { pattern: 'Rib2', base: 'R', sub: 'ib2', italicBase: true },
  { pattern: 'Rin', base: 'R', sub: 'in', italicBase: true },
  { pattern: 'Rib', base: 'R', sub: 'ib', italicBase: true },
  { pattern: 'Rid', base: 'R', sub: 'id', italicBase: true },
  { pattern: 'Rod', base: 'R', sub: 'od', italicBase: true },
  { pattern: 'Req', base: 'R', sub: 'eq', italicBase: true },
  { pattern: 'RAC', base: 'R', sub: 'AC', italicBase: true },
  { pattern: 'RDC', base: 'R', sub: 'DC', italicBase: true },
  { pattern: 'REE', base: 'R', sub: 'EE', italicBase: true },
  { pattern: 'RS1', base: 'R', sub: 'S1', italicBase: true },
  { pattern: 'RS2', base: 'R', sub: 'S2', italicBase: true },
  { pattern: 'Rif', base: 'R', sub: 'if', italicBase: true },
  { pattern: 'Rof', base: 'R', sub: 'of', italicBase: true },
  { pattern: 'Ri1', base: 'R', sub: 'i1', italicBase: true },
  { pattern: 'Ri2', base: 'R', sub: 'i2', italicBase: true },
  { pattern: 'Ri3', base: 'R', sub: 'i3', italicBase: true },
  { pattern: 'Ro\\(Q2\\)', base: 'R', sub: 'o(Q2)', italicBase: true },
  { pattern: 'Ro1', base: 'R', sub: 'o1', italicBase: true },
  { pattern: 'Ro2', base: 'R', sub: 'o2', italicBase: true },
  { pattern: 'Ro3', base: 'R', sub: 'o3', italicBase: true },
  { pattern: 'Ron', base: 'R', sub: 'on', italicBase: true },
  { pattern: 'RCE', base: 'R', sub: 'CE', italicBase: true },
  { pattern: 'RC1', base: 'R', sub: 'C1', italicBase: true },
  { pattern: 'RC2', base: 'R', sub: 'C2', italicBase: true },
  { pattern: 'RE1', base: 'R', sub: 'E1', italicBase: true },
  { pattern: 'RE2', base: 'R', sub: 'E2', italicBase: true },
  { pattern: 'Ro\\(Cascode\\)', base: 'R', sub: 'o(Cascode)', italicBase: true },
  { pattern: 'Ri\\(Cascode\\)', base: 'R', sub: 'i(Cascode)', italicBase: true },
  { pattern: 'RB1', base: 'R', sub: 'B1', italicBase: true },
  { pattern: 'RB2', base: 'R', sub: 'B2', italicBase: true },
  { pattern: 'RB3', base: 'R', sub: 'B3', italicBase: true },
  { pattern: 'RL1', base: 'R', sub: 'L1', italicBase: true },
  { pattern: 'RL2', base: 'R', sub: 'L2', italicBase: true },
  { pattern: 'R11', base: 'R', sub: '11', italicBase: true },
  { pattern: 'R12', base: 'R', sub: '12', italicBase: true },
  { pattern: 'R21', base: 'R', sub: '21', italicBase: true },
  { pattern: 'R22', base: 'R', sub: '22', italicBase: true },
  { pattern: 'Rth', base: 'R', sub: 'th', italicBase: true },
  { pattern: 'RThi', base: 'R', sub: 'Thi', italicBase: true },
  { pattern: 'RTh1', base: 'R', sub: 'Th1', italicBase: true },
  { pattern: 'RTh2', base: 'R', sub: 'Th2', italicBase: true },
  { pattern: 'RTh3', base: 'R', sub: 'Th3', italicBase: true },
  { pattern: 'RTh', base: 'R', sub: 'Th', italicBase: true },
  { pattern: 'Ri', base: 'R', sub: 'i', italicBase: true },
  { pattern: 'Ro', base: 'R', sub: 'o', italicBase: true },
  { pattern: 'RC(?!\\s+Coupling|-)', base: 'R', sub: 'C', italicBase: true },
  { pattern: 'RE', base: 'R', sub: 'E', italicBase: true },
  { pattern: 'Re', base: 'R', sub: 'e', italicBase: true },
  { pattern: 'RB', base: 'R', sub: 'B', italicBase: true },
  { pattern: 'RL', base: 'R', sub: 'L', italicBase: true },
  { pattern: 'RD1', base: 'R', sub: 'D1', italicBase: true },
  { pattern: 'RD2', base: 'R', sub: 'D2', italicBase: true },
  { pattern: 'RSS', base: 'R', sub: 'SS', italicBase: true },
  { pattern: 'RD', base: 'R', sub: 'D', italicBase: true },
  { pattern: 'RG', base: 'R', sub: 'G', italicBase: true },
  { pattern: 'RS', base: 'R', sub: 'S', italicBase: true },
  { pattern: 'Rs', base: 'R', sub: 's', italicBase: true },
  { pattern: 'R1', base: 'R', sub: '1', italicBase: true },
  { pattern: 'R2', base: 'R', sub: '2', italicBase: true },
  { pattern: 'R3', base: 'R', sub: '3', italicBase: true },
  { pattern: 'R4', base: 'R', sub: '4', italicBase: true },

  // Small-signal internal resistances
  { pattern: 'rπD', base: 'r', sub: 'πD', italicBase: true },
  { pattern: 'rπ1', base: 'r', sub: 'π1', italicBase: true },
  { pattern: 'rπ2', base: 'r', sub: 'π2', italicBase: true },
  { pattern: 'rπ', base: 'r', sub: 'π', italicBase: true },
  { pattern: 're,equivalent', base: 'r', sub: 'e,equivalent', italicBase: true },
  { pattern: 're,eq', base: 'r', sub: 'e,eq', italicBase: true },
  { pattern: 're1', base: 'r', sub: 'e1', italicBase: true },
  { pattern: 're2', base: 'r', sub: 'e2', italicBase: true },
  { pattern: 're', base: 'r', sub: 'e', italicBase: true },
  { pattern: 'ro1', base: 'r', sub: 'o1', italicBase: true },
  { pattern: 'ro2', base: 'r', sub: 'o2', italicBase: true },
  { pattern: 'ro', base: 'r', sub: 'o', italicBase: true },
  { pattern: 'rD', base: 'r', sub: 'D', italicBase: true },
  { pattern: 'rd', base: 'r', sub: 'd', italicBase: true },
  { pattern: 'rx', base: 'r', sub: 'x', italicBase: true },

  // Transconductance & Transresistance
  { pattern: 'gm1', base: 'g', sub: 'm1', italicBase: true },
  { pattern: 'gm2', base: 'g', sub: 'm2', italicBase: true },
  { pattern: 'gm3', base: 'g', sub: 'm3', italicBase: true },
  { pattern: 'gmb', base: 'g', sub: 'mb', italicBase: true },
  { pattern: 'gm', base: 'g', sub: 'm', italicBase: true },
  { pattern: 'Gm', base: 'G', sub: 'm', italicBase: true },
  { pattern: 'Rm', base: 'R', sub: 'm', italicBase: true },

  // Capacitances, inductances, reactances, impedances
  { pattern: 'CM,in\\(Cascode\\)', base: 'C', sub: 'M,in(Cascode)', italicBase: true },
  { pattern: 'CM,in\\(CE\\)', base: 'C', sub: 'M,in(CE)', italicBase: true },
  { pattern: 'CM,out', base: 'C', sub: 'M,out', italicBase: true },
  { pattern: 'CM,in', base: 'C', sub: 'M,in', italicBase: true },
  { pattern: 'CM', base: 'C', sub: 'M', italicBase: true },
  { pattern: 'CC1', base: 'C', sub: 'C1', italicBase: true },
  { pattern: 'CC2', base: 'C', sub: 'C2', italicBase: true },
  { pattern: 'CC3', base: 'C', sub: 'C3', italicBase: true },
  { pattern: 'CE1', base: 'C', sub: 'E1', italicBase: true },
  { pattern: 'CE2', base: 'C', sub: 'E2', italicBase: true },
  { pattern: 'Cπ1', base: 'C', sub: 'π1', italicBase: true },
  { pattern: 'Cπ2', base: 'C', sub: 'π2', italicBase: true },
  { pattern: 'Cµ1', base: 'C', sub: 'µ1', italicBase: true },
  { pattern: 'Cµ2', base: 'C', sub: 'µ2', italicBase: true },
  { pattern: 'Cμ1', base: 'C', sub: 'μ1', italicBase: true },
  { pattern: 'Cμ2', base: 'C', sub: 'μ2', italicBase: true },
  { pattern: 'Cgs', base: 'C', sub: 'gs', italicBase: true },
  { pattern: 'Cgd', base: 'C', sub: 'gd', italicBase: true },
  { pattern: 'Cds', base: 'C', sub: 'ds', italicBase: true },
  { pattern: 'Cdb0', base: 'C', sub: 'db0', italicBase: true },
  { pattern: 'Cdb', base: 'C', sub: 'db', italicBase: true },
  { pattern: 'Csb', base: 'C', sub: 'sb', italicBase: true },
  { pattern: 'CT,out', base: 'C', sub: 'T,out', italicBase: true },
  { pattern: 'CT,in', base: 'C', sub: 'T,in', italicBase: true },
  { pattern: 'Cstray', base: 'C', sub: 'stray', italicBase: true },
  { pattern: 'Cin', base: 'C', sub: 'in', italicBase: true },
  { pattern: 'Cout', base: 'C', sub: 'out', italicBase: true },
  { pattern: 'Ceq', base: 'C', sub: 'eq', italicBase: true },
  { pattern: 'CC', base: 'C', sub: 'C', italicBase: true },
  { pattern: 'CE', base: 'C', sub: 'E', italicBase: true },
  { pattern: 'CB', base: 'C', sub: 'B', italicBase: true },
  { pattern: 'CS', base: 'C', sub: 'S', italicBase: true },
  { pattern: 'CL', base: 'C', sub: 'L', italicBase: true },
  { pattern: 'Cπ', base: 'C', sub: 'π', italicBase: true },
  { pattern: 'Cµ', base: 'C', sub: 'µ', italicBase: true },
  { pattern: 'Cμ', base: 'C', sub: 'μ', italicBase: true },
  { pattern: 'Ci', base: 'C', sub: 'i', italicBase: true },
  { pattern: 'C1', base: 'C', sub: '1', italicBase: true },
  { pattern: 'C2', base: 'C', sub: '2', italicBase: true },
  { pattern: 'Leq', base: 'L', sub: 'eq', italicBase: true },
  { pattern: 'Lm', base: 'L', sub: 'm', italicBase: true },
  { pattern: 'L1', base: 'L', sub: '1', italicBase: true },
  { pattern: 'L2', base: 'L', sub: '2', italicBase: true },
  { pattern: 'XCC1', base: 'X', sub: 'CC1', italicBase: true },
  { pattern: 'XCC2', base: 'X', sub: 'CC2', italicBase: true },
  { pattern: 'XCE', base: 'X', sub: 'CE', italicBase: true },
  { pattern: 'XCT', base: 'X', sub: 'CT', italicBase: true },
  { pattern: 'XC', base: 'X', sub: 'C', italicBase: true },
  { pattern: 'XL', base: 'X', sub: 'L', italicBase: true },
  { pattern: 'Zin', base: 'Z', sub: 'in', italicBase: true },
  { pattern: 'Zout', base: 'Z', sub: 'out', italicBase: true },
  { pattern: 'Zif', base: 'Z', sub: 'if', italicBase: true },
  { pattern: 'Zof', base: 'Z', sub: 'of', italicBase: true },
  { pattern: 'Zi', base: 'Z', sub: 'i', italicBase: true },
  { pattern: 'Zo', base: 'Z', sub: 'o', italicBase: true },
  { pattern: 'ZL', base: 'Z', sub: 'L', italicBase: true },
  { pattern: 'Zs', base: 'Z', sub: 's', italicBase: true },

  // Cutoff & oscillation frequencies
  { pattern: 'fo\\(Wien\\)', base: 'f', sub: 'o(Wien)', italicBase: true },
  { pattern: 'fo\\(RC-3\\)', base: 'f', sub: 'o(RC-3)', italicBase: true },
  { pattern: 'fo\\(LC\\)', base: 'f', sub: 'o(LC)', italicBase: true },
  { pattern: 'f3dB', base: 'f', sub: '3dB', italicBase: true },
  { pattern: 'fHf', base: 'f', sub: 'Hf', italicBase: true },
  { pattern: 'fLf', base: 'f', sub: 'Lf', italicBase: true },
  { pattern: 'fH\\(Cascode\\)', base: 'f', sub: 'H(Cascode)', italicBase: true },
  { pattern: 'fH\\(CE\\)', base: 'f', sub: 'H(CE)', italicBase: true },
  { pattern: 'fH\\(n\\)', base: 'f', sub: 'H(n)', italicBase: true },
  { pattern: 'fL\\(n\\)', base: 'f', sub: 'L(n)', italicBase: true },
  { pattern: 'fH1', base: 'f', sub: 'H1', italicBase: true },
  { pattern: 'fH2', base: 'f', sub: 'H2', italicBase: true },
  { pattern: 'fHi', base: 'f', sub: 'Hi', italicBase: true },
  { pattern: 'fHo', base: 'f', sub: 'Ho', italicBase: true },
  { pattern: 'fL1', base: 'f', sub: 'L1', italicBase: true },
  { pattern: 'fL2', base: 'f', sub: 'L2', italicBase: true },
  { pattern: 'fLi', base: 'f', sub: 'Li', italicBase: true },
  { pattern: 'fLo', base: 'f', sub: 'Lo', italicBase: true },
  { pattern: 'fLE', base: 'f', sub: 'LE', italicBase: true },
  { pattern: 'fHn', base: 'f', sub: 'Hn', italicBase: true },
  { pattern: 'fLn', base: 'f', sub: 'Ln', italicBase: true },
  { pattern: 'fP1', base: 'f', sub: 'P1', italicBase: true },
  { pattern: 'fP2', base: 'f', sub: 'P2', italicBase: true },
  { pattern: 'fP3', base: 'f', sub: 'P3', italicBase: true },
  { pattern: 'fZ', base: 'f', sub: 'Z', italicBase: true },
  { pattern: 'fH', base: 'f', sub: 'H', italicBase: true },
  { pattern: 'fL', base: 'f', sub: 'L', italicBase: true },
  { pattern: 'fT', base: 'f', sub: 'T', italicBase: true },
  { pattern: 'fβ', base: 'f', sub: 'β', italicBase: true },
  { pattern: 'fo', base: 'f', sub: 'o', italicBase: true },
  { pattern: 'fr', base: 'f', sub: 'r', italicBase: true },
  { pattern: 'fc', base: 'f', sub: 'c', italicBase: true },
  { pattern: 'f0', base: 'f', sub: '0', italicBase: true },
  { pattern: 'f1', base: 'f', sub: '1', italicBase: true },
  { pattern: 'f2', base: 'f', sub: '2', italicBase: true },
  { pattern: 'f3', base: 'f', sub: '3', italicBase: true },
  { pattern: 'f4', base: 'f', sub: '4', italicBase: true },
  { pattern: 'f5', base: 'f', sub: '5', italicBase: true },

  // Greek parameters (β, α, η, θ)
  { pattern: 'β\\(Darlington\\)', base: 'β', sub: 'Darlington', italicBase: true },
  { pattern: 'βD', base: 'β', sub: 'D', italicBase: true },
  { pattern: 'βeff', base: 'β', sub: 'eff', italicBase: true },
  { pattern: 'βac', base: 'β', sub: 'ac', italicBase: true },
  { pattern: 'βdc', base: 'β', sub: 'dc', italicBase: true },
  { pattern: 'β0', base: 'β', sub: '0', italicBase: true },
  { pattern: 'β1', base: 'β', sub: '1', italicBase: true },
  { pattern: 'β2', base: 'β', sub: '2', italicBase: true },
  { pattern: 'βF', base: 'β', sub: 'F', italicBase: true },
  { pattern: 'α0', base: 'α', sub: '0', italicBase: true },
  { pattern: 'α1', base: 'α', sub: '1', italicBase: true },
  { pattern: 'α2', base: 'α', sub: '2', italicBase: true },
  { pattern: 'αF', base: 'α', sub: 'F', italicBase: true },
  { pattern: 'αR', base: 'α', sub: 'R', italicBase: true },
  { pattern: 'ηmax\\(A, Series\\)', base: 'η', sub: 'max(A, Series)', italicBase: true },
  { pattern: 'ηmax\\(A, Transformer\\)', base: 'η', sub: 'max(A, Transformer)', italicBase: true },
  { pattern: 'ηmax\\(B\\)', base: 'η', sub: 'max(B)', italicBase: true },
  { pattern: 'ηmax', base: 'η', sub: 'max', italicBase: true },
  { pattern: 'ηout', base: 'η', sub: 'out', italicBase: true },
  { pattern: 'ηin', base: 'η', sub: 'in', italicBase: true },
  { pattern: 'θJC', base: 'θ', sub: 'JC', italicBase: true },
  { pattern: 'θCS', base: 'θ', sub: 'CS', italicBase: true },
  { pattern: 'θSA', base: 'θ', sub: 'SA', italicBase: true },
  { pattern: 'θJA', base: 'θ', sub: 'JA', italicBase: true },

  // Transistors, turns, power, thermal, timing, distortion, coupling
  { pattern: 'Qeff', base: 'Q', sub: 'eff', italicBase: true },
  { pattern: 'QL', base: 'Q', sub: 'L', italicBase: true },
  { pattern: 'Qu', base: 'Q', sub: 'u', italicBase: true },
  { pattern: 'Q1', base: 'Q', sub: '1', italicBase: true },
  { pattern: 'Q2', base: 'Q', sub: '2', italicBase: true },
  { pattern: 'Q3', base: 'Q', sub: '3', italicBase: true },
  { pattern: 'M1', base: 'M', sub: '1', italicBase: true },
  { pattern: 'M2', base: 'M', sub: '2', italicBase: true },
  { pattern: 'M3', base: 'M', sub: '3', italicBase: true },
  { pattern: 'N1', base: 'N', sub: '1', italicBase: true },
  { pattern: 'N2', base: 'N', sub: '2', italicBase: true },
  { pattern: 'PAC', base: 'P', sub: 'AC', italicBase: true },
  { pattern: 'PDC', base: 'P', sub: 'DC', italicBase: true },
  { pattern: 'Pmax', base: 'P', sub: 'max', italicBase: true },
  { pattern: 'PD', base: 'P', sub: 'D', italicBase: true },
  { pattern: 'Po', base: 'P', sub: 'o', italicBase: true },
  { pattern: 'Pi', base: 'P', sub: 'i', italicBase: true },
  { pattern: 'P1', base: 'P', sub: '1', italicBase: true },
  { pattern: 'PL', base: 'P', sub: 'L', italicBase: true },
  { pattern: 'PT', base: 'P', sub: 'T', italicBase: true },
  { pattern: 'T\\(astable\\)', base: 'T', sub: 'astable', italicBase: true },
  { pattern: 'T\\(mono\\)', base: 'T', sub: 'mono', italicBase: true },
  { pattern: 'TJ', base: 'T', sub: 'J', italicBase: true },
  { pattern: 'TA', base: 'T', sub: 'A', italicBase: true },
  { pattern: 'TC', base: 'T', sub: 'C', italicBase: true },
  { pattern: 'T1', base: 'T', sub: '1', italicBase: true },
  { pattern: 'T2', base: 'T', sub: '2', italicBase: true },
  { pattern: 'Tp', base: 'T', sub: 'p', italicBase: true },
  { pattern: 'Ts', base: 'T', sub: 's', italicBase: true },
  { pattern: 'D1', base: 'D', sub: '1', italicBase: true },
  { pattern: 'D2', base: 'D', sub: '2', italicBase: true },
  { pattern: 'D3', base: 'D', sub: '3', italicBase: true },
  { pattern: 'D4', base: 'D', sub: '4', italicBase: true },
  { pattern: 'D5', base: 'D', sub: '5', italicBase: true },
  { pattern: 'Dn', base: 'D', sub: 'n', italicBase: true },
  { pattern: 'kc', base: 'k', sub: 'c', italicBase: true },
  { pattern: 'kn', base: 'k', sub: 'n', italicBase: true },
  { pattern: 'hfe', base: 'h', sub: 'fe', italicBase: true },
  { pattern: 'hie', base: 'h', sub: 'ie', italicBase: true },
  { pattern: 'hoe', base: 'h', sub: 'oe', italicBase: true },
  { pattern: 'hre', base: 'h', sub: 're', italicBase: true },
];

// Build one compiled regex: boundary before (not preceded by ASCII letter or degree sign)
// and boundary after (not followed by ASCII letter or digit).
const SYMBOL_ALTERNATION = SYMBOL_SPECS.map((s) => s.pattern).join('|');
const SYMBOL_REGEX = new RegExp(
  `(?<![A-Za-z°])(${SYMBOL_ALTERNATION})(?![A-Za-z0-9])`,
  'g'
);

// Prose-safe subset: excludes amplifier topology acronyms (CE, CB, CC, CS, CL, RC, IC, IF, IR, IS, ID)
// and short tokens that can collide with ordinary English words in free-running text.
const PROSE_EXCLUDED_PATTERNS = new Set<string>([
  'CE',
  'CB',
  'CC',
  'CS',
  'CL',
  'RC(?!\\s+Coupling|-)',
  'IC',
  'ID',
  'IF',
  'IR',
  'IS',
  'IT',
  'Re',
  'Pi',
  'Po',
  'PD',
  'PL',
  'PT',
  'TA',
  'TC',
  'TJ',
  'Qu',
  'vs',
  'vi',
  'vo',
  'vb',
  'vc',
  've',
  'vx',
  'id',
  'io',
  'ii',
  'ic',
  'ib',
  'ie',
  'ig',
  'ix',
  're',
  'ro',
  'rd',
  'rx',
  'fo',
  'fr',
  'fc',
  'kc',
  'kn',
]);

const PROSE_SYMBOL_SPECS = SYMBOL_SPECS.filter(
  (s) => !PROSE_EXCLUDED_PATTERNS.has(s.pattern)
);
const PROSE_SYMBOL_ALTERNATION = PROSE_SYMBOL_SPECS.map((s) => s.pattern).join('|');
const PROSE_SYMBOL_REGEX = new RegExp(
  `(?<![A-Za-z0-9°/])(${PROSE_SYMBOL_ALTERNATION})(?![A-Za-z0-9])`,
  'g'
);

// Standalone single-letter variables inside math expressions (e.g., n, a, f, Q, R, C, L, A, D, T, β, φ, ω, α, η)
// Guarded against units (like °C, V/V, mA, kHz) and prose words.
const SINGLE_VAR_REGEX =
  /(?<![A-Za-z0-9°/])([nfQRCLADTβφωαη]|a(?=²|\s*=)|A(?=β)|β)(?![A-Za-z0-9/])/g;

// Match explicit superscripts: ^(expr) or ^2 / ^n
const SUP_REGEX = /\^(\((?:[^()]|\([^()]*\))*\)|[0-9n]+)/g;

function matchSymbolSpec(token: string): SymbolSpec | undefined {
  for (const spec of SYMBOL_SPECS) {
    const exact = new RegExp(`^${spec.pattern}$`);
    if (exact.test(token)) return spec;
  }
  return undefined;
}

function parseInlineSymbols(text: string): NotationNode[] {
  const nodes: NotationNode[] = [];
  let lastIdx = 0;

  SYMBOL_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = SYMBOL_REGEX.exec(text)) !== null) {
    if (m.index > lastIdx) {
      nodes.push(...parseSingleVars(text.slice(lastIdx, m.index)));
    }
    const matched = m[1];
    const spec = matchSymbolSpec(matched);
    if (spec) {
      if (spec.prefix) {
        nodes.push({ kind: 'text', value: spec.prefix });
      }
      nodes.push({
        kind: 'var',
        base: spec.base,
        prime: spec.prime,
        sub: spec.sub || undefined,
        italicBase: spec.italicBase ?? true,
      });
    } else {
      nodes.push({ kind: 'text', value: matched });
    }
    lastIdx = m.index + m[0].length;
  }

  if (lastIdx < text.length) {
    nodes.push(...parseSingleVars(text.slice(lastIdx)));
  }

  return nodes;
}

function parseSingleVars(text: string): NotationNode[] {
  const nodes: NotationNode[] = [];
  let lastIdx = 0;

  SINGLE_VAR_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = SINGLE_VAR_REGEX.exec(text)) !== null) {
    // Avoid italicizing standalone English "a" or "A" in phrases like "a single"
    const sym = m[1];
    const before = text.slice(0, m.index);
    const after = text.slice(m.index + m[0].length);
    if (sym === 'A' && /^\s+[a-z]/.test(after) && !before.trim().endsWith('=')) {
      continue;
    }

    if (m.index > lastIdx) {
      nodes.push({ kind: 'text', value: text.slice(lastIdx, m.index) });
    }
    nodes.push({
      kind: 'var',
      base: sym,
      italicBase: true,
    });
    lastIdx = m.index + m[0].length;
  }

  if (lastIdx < text.length) {
    nodes.push({ kind: 'text', value: text.slice(lastIdx) });
  }

  return nodes;
}

function parseSupAndSymbols(segment: string): NotationNode[] {
  const nodes: NotationNode[] = [];
  let lastIdx = 0;

  SUP_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = SUP_REGEX.exec(segment)) !== null) {
    if (m.index > lastIdx) {
      nodes.push(...parseInlineSymbols(segment.slice(lastIdx, m.index)));
    }
    let supInner = m[1];
    if (supInner.startsWith('(') && supInner.endsWith(')')) {
      supInner = supInner.slice(1, -1);
    }
    nodes.push({
      kind: 'sup',
      children: parseInlineSymbols(supInner),
    });
    lastIdx = m.index + m[0].length;
  }

  if (lastIdx < segment.length) {
    nodes.push(...parseInlineSymbols(segment.slice(lastIdx)));
  }

  return nodes;
}

function parseNotation(expr: string): NotationNode[] {
  // Normalize double-bar || to proper parallel operator ∥ and clean spacing
  const normalized = expr.replace(/\|\|/g, '∥');
  const nodes: NotationNode[] = [];
  let cursor = 0;

  while (cursor < normalized.length) {
    const sqrtIdx = normalized.indexOf('√', cursor);
    if (sqrtIdx === -1) {
      nodes.push(...parseSupAndSymbols(normalized.slice(cursor)));
      break;
    }

    const openChar = normalized[sqrtIdx + 1];
    if (openChar !== '(' && openChar !== '[') {
      // Bare radical (e.g., √2, √6, √β0): keep plain and advance past '√'
      nodes.push(...parseSupAndSymbols(normalized.slice(cursor, sqrtIdx + 1)));
      cursor = sqrtIdx + 1;
      continue;
    }

    const closeChar = openChar === '(' ? ')' : ']';
    let depth = 1;
    let scan = sqrtIdx + 2;
    while (scan < normalized.length && depth > 0) {
      const ch = normalized[scan];
      if (ch === openChar) depth += 1;
      else if (ch === closeChar) depth -= 1;
      scan += 1;
    }

    if (depth !== 0) {
      // Unbalanced delimiter: leave text intact
      nodes.push(...parseSupAndSymbols(normalized.slice(cursor, sqrtIdx + 1)));
      cursor = sqrtIdx + 1;
      continue;
    }

    if (sqrtIdx > cursor) {
      nodes.push(...parseSupAndSymbols(normalized.slice(cursor, sqrtIdx)));
    }
    const inner = normalized.slice(sqrtIdx + 2, scan - 1);
    nodes.push({
      kind: 'sqrt',
      children: parseNotation(inner),
    });
    cursor = scan;
  }

  return nodes;
}

function renderHtmlNodes(nodes: NotationNode[], keyPrefix: string): React.ReactNode[] {
  return nodes.map((node, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (node.kind === 'text') {
      return <React.Fragment key={key}>{node.value}</React.Fragment>;
    }
    if (node.kind === 'sup') {
      return (
        <sup
          key={key}
          className="text-[0.72em] leading-none align-super not-italic font-normal ml-[0.5px]"
        >
          {renderHtmlNodes(node.children, `${key}-sup`)}
        </sup>
      );
    }
    if (node.kind === 'sqrt') {
      return (
        <span
          key={key}
          className="inline-flex items-stretch align-middle mx-[2px] whitespace-nowrap"
        >
          <svg
            viewBox="0 0 11 22"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="w-[0.65em] shrink-0 self-stretch text-current overflow-visible"
          >
            <path
              d="M 0.8 12.6 L 3 10.9 L 5.6 20.6 L 11 0.85"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="miter"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span className="border-t-[1.5px] border-current px-[3px] pt-[3px] pb-[1px] leading-[1.25] inline-flex items-baseline">
            {renderHtmlNodes(node.children, `${key}-sqrt`)}
          </span>
        </span>
      );
    }
    return (
      <span key={key} className="inline-flex items-baseline whitespace-nowrap">
        {node.italicBase !== false ? (
          <i className="italic">{node.base}</i>
        ) : (
          <span className="not-italic">{node.base}</span>
        )}
        {node.prime && <span className="not-italic">′</span>}
        {node.sub && (
          <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">
            {node.sub}
          </sub>
        )}
      </span>
    );
  });
}

/**
 * Formats an electrical engineering formula into native HTML with crisp
 * italicized variables, <sub> subscripts, and <sup> superscripts (zero LaTeX).
 */
export function formatEngineeringNotation(expr: string, keyPrefix = 'eng'): React.ReactNode[] {
  return renderHtmlNodes(parseNotation(expr), keyPrefix);
}

/**
 * Formats unambiguous electrical engineering symbols inside ordinary English prose
 * (headings, explanations, labels, quiz prompts) without altering English words
 * or topology acronyms such as CE, CB, CC, CS, RC, IC, or IF.
 */
export function formatProseNotation(text: string, keyPrefix = 'prose'): React.ReactNode[] {
  if (!text) return [];
  const nodes: NotationNode[] = [];
  let lastIdx = 0;

  PROSE_SYMBOL_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = PROSE_SYMBOL_REGEX.exec(text)) !== null) {
    if (m.index > lastIdx) {
      nodes.push({ kind: 'text', value: text.slice(lastIdx, m.index) });
    }
    const matched = m[1];
    const spec = matchSymbolSpec(matched);
    if (spec) {
      if (spec.prefix) {
        nodes.push({ kind: 'text', value: spec.prefix });
      }
      nodes.push({
        kind: 'var',
        base: spec.base,
        prime: spec.prime,
        sub: spec.sub || undefined,
        italicBase: spec.italicBase ?? true,
      });
    } else {
      nodes.push({ kind: 'text', value: matched });
    }
    lastIdx = m.index + m[0].length;
  }

  if (lastIdx < text.length) {
    nodes.push({ kind: 'text', value: text.slice(lastIdx) });
  }

  return renderHtmlNodes(nodes, keyPrefix);
}

export const ProseMath: React.FC<{ text: string; className?: string }> = ({
  text,
  className,
}) => <span className={className}>{formatProseNotation(text, 'pm')}</span>;

/**
 * Formats an electrical engineering expression into SVG <tspan> children
 * with properly positioned subscripts and italicized variable symbols.
 */
export function renderSvgNotation(
  expr: string,
  baseFontSize = 11
): React.ReactNode[] {
  const nodes = parseNotation(expr);
  const subSize = Math.max(7.2, Number((baseFontSize * 0.72).toFixed(1)));
  const subDy = Math.max(2.2, Number((baseFontSize * 0.24).toFixed(1)));
  const supDy = -Math.max(2.8, Number((baseFontSize * 0.3).toFixed(1)));

  const out: React.ReactNode[] = [];
  let pendingResetDy = 0;

  const consumeReset = (): number | undefined => {
    if (pendingResetDy !== 0) {
      const val = pendingResetDy;
      pendingResetDy = 0;
      return val;
    }
    return undefined;
  };

  nodes.forEach((node, idx) => {
    if (node.kind === 'text') {
      const dy = consumeReset();
      out.push(
        <tspan key={`t-${idx}`} dy={dy} fontStyle="normal">
          {node.value}
        </tspan>
      );
    } else if (node.kind === 'var') {
      const dy = consumeReset();
      out.push(
        <tspan
          key={`vb-${idx}`}
          dy={dy}
          fontStyle={node.italicBase !== false ? 'italic' : 'normal'}
        >
          {node.base}
        </tspan>
      );
      if (node.prime) {
        out.push(
          <tspan key={`vp-${idx}`} fontStyle="normal">
            ′
          </tspan>
        );
      }
      if (node.sub) {
        out.push(
          <tspan
            key={`vs-${idx}`}
            dy={subDy}
            fontSize={subSize}
            fontStyle="normal"
            fontWeight="500"
          >
            {node.sub}
          </tspan>
        );
        pendingResetDy = -subDy;
      }
    } else if (node.kind === 'sup') {
      const dy = consumeReset();
      const supText = node.children
        .map((c) => (c.kind === 'text' ? c.value : c.kind === 'var' ? `${c.base}${c.sub ?? ''}` : ''))
        .join('');
      out.push(
        <tspan
          key={`sp-${idx}`}
          dy={dy !== undefined ? dy + supDy : supDy}
          fontSize={subSize}
          fontStyle="normal"
        >
          {supText}
        </tspan>
      );
      pendingResetDy = -supDy;
    } else if (node.kind === 'sqrt') {
      const dy = consumeReset();
      const extract = (list: NotationNode[]): string =>
        list
          .map((c) => {
            if (c.kind === 'text') return c.value;
            if (c.kind === 'var') return `${c.base}${c.prime ? '′' : ''}${c.sub ?? ''}`;
            if (c.kind === 'sup') return `^(${extract(c.children)})`;
            return `√(${extract(c.children)})`;
          })
          .join('');
      out.push(
        <tspan key={`sq-${idx}`} dy={dy} fontStyle="normal">
          {`√(${extract(node.children)})`}
        </tspan>
      );
    }
  });

  return out;
}

interface MathFormulaProps {
  formula: string;
  display?: boolean;
  className?: string;
}

/**
 * Renders engineering equations in textbook HTML typography (subscripts,
 * superscripts, italicized variables, upright units) without LaTeX or KaTeX.
 */
export const MathFormula: React.FC<MathFormulaProps> = ({
  formula,
  display = false,
  className = '',
}) => {
  const hasExplicitTextColor = /\btext-/.test(className);

  if (display) {
    return (
      <div
        className={`my-1.5 px-3.5 py-2.5 rounded-lg bg-white/85 border border-indigo-200/70 font-mono text-[13px] sm:text-sm font-medium ${
          hasExplicitTextColor ? '' : 'text-slate-900'
        } tracking-tight overflow-x-auto whitespace-pre-wrap leading-relaxed ${className}`}
      >
        {formatEngineeringNotation(formula, 'disp')}
      </div>
    );
  }

  return (
    <span
      className={`font-mono font-medium ${
        hasExplicitTextColor ? '' : 'text-slate-900'
      } tracking-tight ${className}`}
    >
      {formatEngineeringNotation(formula, 'inl')}
    </span>
  );
};

/**
 * Defensive normalizer in case an external tutor stream ever emits stray
 * math delimiters or command tokens — converts them into clean plain Unicode.
 */
function sanitizePlainText(input: string): string {
  return input
    .replace(/\\\[([\s\S]*?)\\\]/g, (_m, inner: string) => `\n\`${inner.trim()}\`\n`)
    .replace(/\\\(([^)\n]*?(?:\([^)]*\)[^)\n]*?)*)\\\)/g, (_m, inner: string) => `\`${inner.trim()}\``)
    .replace(/\$\$([\s\S]*?)\$\$/g, (_m, inner: string) => `\n\`${inner.trim()}\`\n`)
    .replace(/\$([^$\n]+?)\$/g, (_m, inner: string) => `\`${inner.trim()}\``)
    .replace(/([A-Za-z])_\{([A-Za-z0-9,]+)\}/g, '$1$2')
    .replace(/\\parallel/g, '∥')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\approx/g, '≈')
    .replace(/\\ge\b|\\geq\b/g, '≥')
    .replace(/\\le\b|\\leq\b/g, '≤')
    .replace(/\\pm\b/g, '±')
    .replace(/\\Omega\b/g, 'Ω')
    .replace(/\\beta\b/g, 'β')
    .replace(/\\pi\b/g, 'π')
    .replace(/\\mu\b/g, 'µ')
    .replace(/\\eta\b/g, 'η')
    .replace(/\\theta\b/g, 'θ')
    .replace(/\\Delta\b/g, 'Δ')
    .replace(/\\implies\b/g, '⇒')
    .replace(/\\rightarrow\b|\\to\b/g, '→')
    .replace(/\\ll\b/g, '≪')
    .replace(/\\gg\b/g, '≫')
    .replace(/\\sqrt\b/g, '√')
    .replace(/\^\\circ/g, '°')
    .replace(/\\text\{([^}]*)\}/g, '$1');
}

interface RichMathTextProps {
  text: string;
  className?: string;
  inline?: boolean;
}

function renderInlineSegments(line: string, keyPrefix: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*\n]+?\*\*|`[^`\n]+?`)/g;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const inner = part.slice(2, -2);
      return (
        <strong key={key} className="font-semibold text-slate-900">
          {renderInlineSegments(inner, `${key}-b`)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      const inner = part.slice(1, -1);
      return (
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-indigo-800 font-mono text-[0.9em]"
        >
          {formatEngineeringNotation(inner, `${key}-c`)}
        </code>
      );
    }
    return <React.Fragment key={key}>{formatProseNotation(part, `${key}-p`)}</React.Fragment>;
  });
}

/**
 * Safely renders structured engineering prose with **bold**, `equation/code`,
 * headings, and bullet lists in native HTML with proper subscripts/superscripts.
 */
export const RichMathText: React.FC<RichMathTextProps> = ({
  text,
  className = '',
  inline = false,
}) => {
  const cleanText = sanitizePlainText(text);
  if (inline) {
    return (
      <span className={className}>
        {renderInlineSegments(cleanText.replace(/\s*\n\s*/g, ' '), 'inline')}
      </span>
    );
  }
  const lines = cleanText.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keySuffix: string) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`ul-${keySuffix}`} className="list-disc pl-5 space-y-1">
          {listItems.map((item, i) => (
            <li key={`li-${i}`}>{renderInlineSegments(item, `li-${keySuffix}-${i}`)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, lIdx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${lIdx}`);
      return;
    }

    if (/^[-*•]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*•]\s+/, ''));
    } else if (/^#{1,3}\s+/.test(line)) {
      flushList(`h-${lIdx}`);
      const headingText = line.replace(/^#{1,3}\s+/, '');
      elements.push(
        <p key={`h-${lIdx}`} className="font-semibold text-slate-900 pt-1">
          {renderInlineSegments(headingText, `h-${lIdx}`)}
        </p>
      );
    } else if (
      line.startsWith('`') &&
      line.endsWith('`') &&
      line.length > 2 &&
      !line.slice(1, -1).includes('`')
    ) {
      flushList(`eq-${lIdx}`);
      elements.push(
        <MathFormula key={`eq-${lIdx}`} formula={line.slice(1, -1)} display={true} />
      );
    } else {
      flushList(`p-${lIdx}`);
      elements.push(
        <p key={`p-${lIdx}`}>{renderInlineSegments(line, `p-${lIdx}`)}</p>
      );
    }
  });

  flushList('end');

  return <div className={`space-y-2.5 leading-relaxed ${className}`}>{elements}</div>;
};
