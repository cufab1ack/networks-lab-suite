// Коды расширения: все Баркера (2..13), m-последовательность, Уолш, свой код

export const BARKER_11_BITS = [1, 0, 1, 1, 0, 1, 1, 1, 0, 0, 0];
export const BARKER_11 = BARKER_11_BITS.map(b => (b === 1 ? 1 : -1));

export function walsh(n) {
  let H = [[1]];
  while (H.length < n) {
    H = [
      ...H.map(row => [...row, ...row]),
      ...H.map(row => [...row, ...row.map(x => -x)])
    ];
  }
  return H;
}
export const WALSH_8 = walsh(8);

export function mSequence15() {
  const state = Array(15).fill(1);
  const out = [];
  for (let i = 0; i < 15; i++) {
    out.push(state[14] === 1 ? 1 : -1);
    const fb = state[13] ^ state[14];
    state.pop();
    state.unshift(fb);
  }
  return out;
}
export const PN_15 = mSequence15();

// Полный набор кодов Баркера (биполярно). Инверсия всего кода свойства не меняет.
export const CODES = {
  barker2a: { id: 'barker2a', label: 'Баркер-2a (N=2)',        chips: [1, -1] },
  barker2b: { id: 'barker2b', label: 'Баркер-2b (N=2)',        chips: [1, 1] },
  barker3:  { id: 'barker3',  label: 'Баркер-3 (N=3)',         chips: [1, 1, -1] },
  barker4a: { id: 'barker4a', label: 'Баркер-4a (N=4)',        chips: [1, 1, -1, 1] },
  barker4b: { id: 'barker4b', label: 'Баркер-4b (N=4)',        chips: [1, 1, 1, -1] },
  barker5:  { id: 'barker5',  label: 'Баркер-5 (N=5)',         chips: [1, 1, 1, -1, 1] },
  barker7:  { id: 'barker7',  label: 'Баркер-7 (N=7)',         chips: [1, 1, 1, -1, -1, 1, -1] },
  barker11: { id: 'barker11', label: 'Баркер-11 (Wi-Fi 802.11)', chips: BARKER_11 },
  barker13: { id: 'barker13', label: 'Баркер-13 (макс.)',      chips: [1, 1, 1, 1, 1, -1, -1, 1, 1, -1, 1, -1, 1] },
  pn15:     { id: 'pn15',     label: 'PN-15 (m-последовательность)', chips: PN_15 },
  walsh8:   { id: 'walsh8',   label: 'Уолш-8 (строка 3, CDMA)', chips: WALSH_8[3] },
  custom:   { id: 'custom',   label: 'Свой код (ввести вручную)', chips: BARKER_11 }
};

// Парсер своего кода: "++-+-" или "10101" (1/+ -> +1, 0/- -> -1)
export function parseCustomCode(str) {
  const out = [];
  for (const ch of String(str || '')) {
    if (ch === '+' || ch === '1') out.push(1);
    else if (ch === '-' || ch === '−' || ch === '0') out.push(-1);
    if (out.length >= 31) break;
  }
  return out;
}

export function resolveCode(codeId, customStr) {
  if (codeId === 'custom') {
    const chips = parseCustomCode(customStr);
    if (chips.length >= 2) return { id: 'custom', label: 'Свой код (N=' + chips.length + ')', chips };
    return CODES.barker11;
  }
  return CODES[codeId] || CODES.barker11;
}

export function shiftCode(code, shift) {
  const n = code.length;
  const s = ((shift % n) + n) % n;
  return [...code.slice(s), ...code.slice(0, s)];
}
export function invertCode(code) { return code.map(x => -x); }
export function correlate(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function gaussian(rand) {
  const u = 1 - rand(), v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
