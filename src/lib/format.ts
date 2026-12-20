export const money = (n: number | string | null | undefined, opts: { sign?: boolean } = {}) => {
  const v = Number(n ?? 0);
  const s = Math.abs(v).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  return v < 0 ? `-${s}` : opts.sign && v > 0 ? `+${s}` : s;
};
export const dateFmt = (d: string | Date | null | undefined) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '—';
export const pct = (n: number) => `${Math.round(n * 100)}%`;
export const monthKey = (d = new Date()) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
