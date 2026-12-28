import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah } from '../utils/format';

interface MonthPreset {
  id: string;
  label: string;
  income: number;
  expense: number;
}

const CHART_MONTHS = [
  { label: 'Jul', inVal: '8,9', inPct: 75, outPct: 55 },
  { label: 'Agu', inVal: '9,6', inPct: 82, outPct: 60 },
  { label: 'Sep', inVal: '9,2', inPct: 78, outPct: 52 },
  { label: 'Okt', inVal: '9,8', inPct: 86, outPct: 56 },
  { label: 'Nov', inVal: '9,5', inPct: 83, outPct: 62 },
  { label: 'Des', inVal: '11,5', inPct: 98, outPct: 60, current: true },
];

export function LaporanBulananPage() {
  const { monthlyTotalIncome, getAvatar } = useFinance();

  const months: MonthPreset[] = [
    { id: 'des', label: 'Desember 2026', income: monthlyTotalIncome, expense: 6_840_000 },
    { id: 'nov', label: 'November 2026', income: 9_500_000, expense: 7_120_000 },
    { id: 'okt', label: 'Oktober 2026', income: 9_800_000, expense: 6_450_000 },
  ];

  const [selectedId, setSelectedId] = useState('des');
  const active = months.find((m) => m.id === selectedId) ?? months[0];
  const surplus = active.income - active.expense;

  return (
    <>
      {/* Month Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Pilih bulan laporan">
        {months.map((m) => {
          const isSelected = m.id === active.id;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedId(m.id)}
              className={`shrink-0 px-3.5 py-2 rounded-full font-label text-xs font-medium transition-colors ${
                isSelected
                  ? 'bg-brand-primary text-brand-on-primary'
                  : 'bg-brand-surface-lowest border border-brand-outline-variant text-brand-on-surface-variant hover:bg-brand-surface-low'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Cashflow Summary Cards */}
      <section className="grid grid-cols-2 gap-3">
        <article className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col gap-1">
          <span className="font-label text-xs font-medium text-brand-on-surface-variant">Total Pemasukan</span>
          <p className="font-title text-lg font-bold text-brand-tertiary tabular-nums whitespace-nowrap">
            {formatRupiah(active.income)}
          </p>
          <span className="font-label text-xs text-brand-tertiary">Gaji + Harian</span>
        </article>

        <article className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col gap-1">
          <span className="font-label text-xs font-medium text-brand-on-surface-variant">Total Pengeluaran</span>
          <p className="font-title text-lg font-bold text-brand-error tabular-nums whitespace-nowrap">
            {formatRupiah(active.expense)}
          </p>
          <span className="font-label text-xs font-medium text-brand-primary tabular-nums whitespace-nowrap">
            Sisa {surplus >= 0 ? '+' : ''}
            {formatRupiah(surplus)}
          </span>
        </article>
      </section>

      {/* 6-Month Bar Chart */}
      <section className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col">
            <h2 className="font-title text-base font-bold text-brand-on-surface">Tren 6 Bulan Terakhir</h2>
            <span className="font-label text-xs text-brand-on-surface-variant">Pemasukan dalam juta Rupiah</span>
          </div>
          <div className="flex items-center gap-3 pt-0.5">
            <span className="inline-flex items-center gap-1 text-xs font-label text-brand-on-surface-variant">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" />
              Masuk
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-label text-brand-on-surface-variant">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-secondary-container" />
              Keluar
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-2 items-end h-44 pt-2 border-b border-brand-outline-variant pb-1.5">
          {CHART_MONTHS.map((m) => (
            <div key={m.label} className="flex flex-col items-center gap-1 h-full justify-end">
              <span
                className={`font-label text-[11px] tabular-nums ${
                  m.current ? 'font-semibold text-brand-primary' : 'text-brand-on-surface-variant'
                }`}
              >
                {m.inVal}
              </span>
              <div className="flex items-end gap-1 h-28 w-full justify-center">
                <div className="animate-bar-grow w-3 rounded-t-sm bg-brand-primary" style={{ height: `${m.inPct}%` }} />
                <div
                  className="animate-bar-grow w-3 rounded-t-sm bg-brand-secondary-container"
                  style={{ height: `${m.outPct}%`, animationDelay: '80ms' }}
                />
              </div>
              <span
                className={`font-label text-xs ${
                  m.current ? 'font-semibold text-brand-primary' : 'text-brand-on-surface-variant'
                }`}
              >
                {m.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Couple Spending Breakdown */}
      <section className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col gap-3">
        <h2 className="font-title text-base font-bold text-brand-on-surface">Porsi Pengeluaran Pasangan</h2>

        <div className="flex items-center gap-3">
          <img
            src={getAvatar('Suami')}
            alt="Suami"
            width={40}
            height={40}
            className="w-10 h-10 rounded-full object-cover object-top border border-brand-secondary shrink-0"
          />
          <div className="flex-1 flex flex-col gap-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-title text-sm font-semibold text-brand-on-surface">Suami</span>
              <span className="font-label text-xs font-medium text-brand-secondary tabular-nums whitespace-nowrap">
                Rp 3.920.000 (57%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-brand-surface-container overflow-hidden">
              <div className="h-full rounded-full bg-brand-secondary-container" style={{ width: '57%' }} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <img
            src={getAvatar('Istri')}
            alt="Istri"
            width={40}
            height={40}
            className="w-10 h-10 rounded-full object-cover object-top border border-brand-primary shrink-0"
          />
          <div className="flex-1 flex flex-col gap-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-title text-sm font-semibold text-brand-on-surface">Istri</span>
              <span className="font-label text-xs font-medium text-brand-primary tabular-nums whitespace-nowrap">
                Rp 2.920.000 (43%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-brand-surface-container overflow-hidden">
              <div className="h-full rounded-full bg-brand-primary" style={{ width: '43%' }} />
            </div>
          </div>
        </div>
      </section>

      {/* Top Categories */}
      <section className="flex flex-col gap-2.5">
        <h2 className="font-title text-base font-bold text-brand-on-surface">Kategori Pengeluaran Terbesar</h2>
        <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg divide-y divide-brand-outline-variant shadow-sm">
          {[
            { name: 'Cicilan & Tagihan Rumah', amount: 3_475_000 },
            { name: 'Belanja Dapur & Harian', amount: 2_150_000 },
            { name: 'Transportasi & Jajan', amount: 1_215_000 },
          ].map((cat) => (
            <div key={cat.name} className="p-4 flex items-center justify-between gap-3">
              <span className="font-title text-sm font-semibold text-brand-on-surface">{cat.name}</span>
              <span className="shrink-0 whitespace-nowrap font-title text-sm font-semibold text-brand-on-surface tabular-nums">
                {formatRupiah(cat.amount)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
