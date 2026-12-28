// Formatting and date helpers. TODAY is fixed so the demo always looks the same.

export const TODAY = '2026-12-28';
export const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const num = (v) =>
  typeof v === 'number'
    ? v
    : parseFloat(
        String(v)
          .replace(/[^\d.,-]/g, '')
          .replace(',', '.'),
      ) || 0;
export const eur = (n) =>
  '€' + Number(n).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const eur0 = (n) => '€' + Math.round(n).toLocaleString('en-IE');
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dfmt = (s) => {
  if (!s) return 'Missing';
  const [y, m, d] = s.split('-');
  return +d + ' ' + MON[+m - 1] + ' ' + y;
};
export const dshort = (s) => {
  const [, m, d] = s.split('-');
  return +d + ' ' + MON[+m - 1];
};
export const addDays = (s, n) => {
  const d = new Date(s + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const inDays = (d) =>
  d < 0
    ? -d + (d === -1 ? ' day late' : ' days late')
    : d === 0
      ? 'today'
      : d === 1
        ? 'tomorrow'
        : 'in ' + d + ' days';
export const daysTo = (s) =>
  Math.round((new Date(s + 'T12:00:00Z') - new Date(TODAY + 'T12:00:00Z')) / 864e5);
