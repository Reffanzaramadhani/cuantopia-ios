export function formatRupiah(amount: number, withPrefix = true): string {
  const abs = Math.round(Math.abs(amount));
  const formatted = new Intl.NumberFormat('id-ID').format(abs);
  const sign = amount < 0 ? '-' : '';
  return withPrefix ? `${sign}Rp ${formatted}` : `${sign}${formatted}`;
}

export function formatShortRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const jt = (abs / 1_000_000).toFixed(2).replace('.', ',');
    return `${sign}Rp ${jt} jt`;
  }
  if (abs >= 1_000) {
    const rb = Math.round(abs / 1_000);
    return `${sign}Rp ${rb} rb`;
  }
  return `${sign}Rp ${abs}`;
}

export function parseDigits(value: string): number {
  const cleaned = value.replace(/\D/g, '');
  return cleaned ? Number(cleaned) : 0;
}

export function formatInputDigits(value: number): string {
  if (!value) return '';
  return new Intl.NumberFormat('id-ID').format(Math.round(value));
}
