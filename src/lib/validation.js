// Arithmetic checks run on every invoice.
import { r2, num, eur } from '../lib/format.js';

let TOL = 0.05;
export const setTolerance = (v) => {
  TOL = v;
};
export const mathChecks = (v) => {
  const sum = r2(v.lines.reduce((a, l) => a + r2(num(l.qty) * num(l.unit)), 0)),
    net = num(v.f.net),
    tax = num(v.f.tax),
    tot = num(v.f.total),
    et = r2((net * num(v.f.rate)) / 100);
  return [
    {
      k: 'Line items add up to net',
      ok: Math.abs(sum - net) <= TOL + 0.001,
      d: eur(sum) + ' vs ' + eur(net),
    },
    { k: 'VAT matches the rate', ok: Math.abs(et - tax) <= TOL + 0.001, d: eur(et) + ' vs ' + eur(tax) },
    {
      k: 'Net plus VAT equals total',
      ok: Math.abs(r2(net + tax) - tot) <= TOL + 0.001,
      d: eur(net + tax) + ' vs ' + eur(tot),
    },
  ];
};
