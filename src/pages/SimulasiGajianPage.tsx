import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import type { IncomeMode } from '../types';
import { formatInputDigits, formatRupiah, parseDigits } from '../utils/format';

const DAILY_PRESETS = [
  { id: 'd-normal', label: 'Harian Normal', primary: 250_000, extra: 0, days: 26 },
  { id: 'd-ramai', label: 'Hari Ramai', primary: 350_000, extra: 500_000, days: 26 },
  { id: 'd-weekend', label: 'Target Maksimal', primary: 500_000, extra: 1_000_000, days: 28 },
];

const MONTHLY_PRESETS = [
  { id: 'm-normal', label: 'Gaji Normal', primary: 8_500_000, extra: 0 },
  { id: 'm-bonus', label: 'Gaji + Bonus', primary: 8_500_000, extra: 2_500_000 },
  { id: 'm-thr', label: 'THR Lebaran', primary: 8_500_000, extra: 8_500_000 },
];

export function SimulasiGajianPage() {
  const { settings, applySimulationPlan, getAvatar } = useFinance();
  const [mode, setMode] = useState<IncomeMode>(settings.incomeMode);
  const [activePreset, setActivePreset] = useState(
    settings.incomeMode === 'daily' ? 'd-ramai' : 'm-bonus'
  );

  const [dailyStr, setDailyStr] = useState(formatInputDigits(settings.dailyIncomeTarget));
  const [workDays, setWorkDays] = useState(settings.workDaysPerMonth);
  const [salaryStr, setSalaryStr] = useState(formatInputDigits(settings.monthlySalary));
  const [bonusStr, setBonusStr] = useState(
    settings.incomeMode === 'daily' ? '500.000' : '2.500.000'
  );
  const [appliedToast, setAppliedToast] = useState(false);

  const dailyVal = parseDigits(dailyStr);
  const salaryVal = parseDigits(salaryStr);
  const bonusVal = parseDigits(bonusStr);

  const totalMonthly = mode === 'daily' ? dailyVal * workDays + bonusVal : salaryVal + bonusVal;
  const baseForPerDay = mode === 'daily' ? dailyVal : Math.round(totalMonthly / 30);

  const pokok = Math.round(totalMonthly * 0.45);
  const harian = Math.round(totalMonthly * 0.25);
  const tabungan = Math.round(totalMonthly * 0.2);
  const hiburan = Math.round(totalMonthly * 0.1);

  const switchMode = (next: IncomeMode) => {
    setMode(next);
    if (next === 'daily') {
      setActivePreset('d-ramai');
      setDailyStr(formatInputDigits(settings.dailyIncomeTarget));
      setWorkDays(settings.workDaysPerMonth);
      setBonusStr('500.000');
    } else {
      setActivePreset('m-bonus');
      setSalaryStr(formatInputDigits(settings.monthlySalary));
      setBonusStr('2.500.000');
    }
  };

  const handleApply = () => {
    if (mode === 'daily') {
      applySimulationPlan({ mode: 'daily', dailyAmount: dailyVal, workDays });
    } else {
      applySimulationPlan({ mode: 'monthly', monthlyAmount: totalMonthly });
    }
    setAppliedToast(true);
    window.setTimeout(() => setAppliedToast(false), 2600);
  };

  return (
    <>
      {/* Mode Switcher */}
      <div className="grid grid-cols-2 p-1 rounded-full bg-brand-surface-container">
        <button
          type="button"
          onClick={() => switchMode('daily')}
          className={`py-2.5 px-3 rounded-full font-label text-sm font-medium transition-all ${
            mode === 'daily'
              ? 'bg-brand-surface-lowest text-brand-primary shadow-sm'
              : 'text-brand-on-surface-variant'
          }`}
        >
          Simulasi Per Hari
        </button>
        <button
          type="button"
          onClick={() => switchMode('monthly')}
          className={`py-2.5 px-3 rounded-full font-label text-sm font-medium transition-all ${
            mode === 'monthly'
              ? 'bg-brand-surface-lowest text-brand-primary shadow-sm'
              : 'text-brand-on-surface-variant'
          }`}
        >
          Simulasi Bulanan
        </button>
      </div>

      {/* Preset Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Preset simulasi">
        {mode === 'daily'
          ? DAILY_PRESETS.map((p) => {
              const active = activePreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setActivePreset(p.id);
                    setDailyStr(formatInputDigits(p.primary));
                    setWorkDays(p.days);
                    setBonusStr(formatInputDigits(p.extra));
                  }}
                  className={`shrink-0 px-3.5 py-2 rounded-full font-label text-xs font-medium transition-colors ${
                    active
                      ? 'bg-brand-primary text-brand-on-primary'
                      : 'bg-brand-surface-lowest border border-brand-outline-variant text-brand-on-surface-variant hover:bg-brand-surface-low'
                  }`}
                >
                  {p.label}
                </button>
              );
            })
          : MONTHLY_PRESETS.map((p) => {
              const active = activePreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setActivePreset(p.id);
                    setSalaryStr(formatInputDigits(p.primary));
                    setBonusStr(formatInputDigits(p.extra));
                  }}
                  className={`shrink-0 px-3.5 py-2 rounded-full font-label text-xs font-medium transition-colors ${
                    active
                      ? 'bg-brand-primary text-brand-on-primary'
                      : 'bg-brand-surface-lowest border border-brand-outline-variant text-brand-on-surface-variant hover:bg-brand-surface-low'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
      </div>

      {/* Input Card */}
      <section className="animate-card-in bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-base font-semibold text-brand-on-surface">
            {mode === 'daily' ? 'Estimasi Pendapatan Harian' : 'Estimasi Gaji Bulanan'}
          </h2>
          <div className="flex -space-x-2">
            <img
              src={getAvatar('Suami')}
              alt="Suami"
              width={28}
              height={28}
              className="w-7 h-7 rounded-full object-cover object-top border border-brand-surface-lowest"
            />
            <img
              src={getAvatar('Istri')}
              alt="Istri"
              width={28}
              height={28}
              className="w-7 h-7 rounded-full object-cover object-top border border-brand-surface-lowest"
            />
          </div>
        </div>

        {mode === 'daily' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="sim-daily" className="font-label text-xs font-medium text-brand-on-surface-variant">
                Pendapatan Per Hari (Rp)
              </label>
              <input
                id="sim-daily"
                type="text"
                inputMode="numeric"
                value={dailyStr}
                onChange={(e) => {
                  setActivePreset('custom');
                  setDailyStr(formatInputDigits(parseDigits(e.target.value)));
                }}
                className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="sim-days" className="font-label text-xs font-medium text-brand-on-surface-variant">
                Hari Kerja / Bulan
              </label>
              <select
                id="sim-days"
                value={workDays}
                onChange={(e) => {
                  setActivePreset('custom');
                  setWorkDays(Number(e.target.value));
                }}
                className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
              >
                {[20, 22, 24, 26, 28, 30].map((d) => (
                  <option key={d} value={d}>
                    {d} hari
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <label htmlFor="sim-salary" className="font-label text-xs font-medium text-brand-on-surface-variant">
              Gaji Bulanan (Rp)
            </label>
            <input
              id="sim-salary"
              type="text"
              inputMode="numeric"
              value={salaryStr}
              onChange={(e) => {
                setActivePreset('custom');
                setSalaryStr(formatInputDigits(parseDigits(e.target.value)));
              }}
              className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
            />
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label htmlFor="sim-bonus" className="font-label text-xs font-medium text-brand-on-surface-variant">
            {mode === 'daily' ? 'Tambahan Bulanan / Tip / Bonus (Rp)' : 'Bonus / THR / Lembur (Rp)'}
          </label>
          <input
            id="sim-bonus"
            type="text"
            inputMode="numeric"
            value={bonusStr}
            onChange={(e) => {
              setActivePreset('custom');
              setBonusStr(formatInputDigits(parseDigits(e.target.value)));
            }}
            className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
          />
        </div>

        <div className="pt-3 border-t border-brand-outline-variant flex items-center justify-between gap-2">
          <span className="font-body text-sm text-brand-on-surface-variant">Total Estimasi / Bulan</span>
          <span className="font-headline text-xl font-bold text-brand-primary tabular-nums whitespace-nowrap">
            {formatRupiah(totalMonthly)}
          </span>
        </div>
      </section>

      {/* Result Breakdown */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-lg font-bold text-brand-on-surface">Hasil Pembagian Pos</h2>
          <span className="font-label text-xs font-medium text-brand-on-surface-variant">
            {mode === 'daily' ? 'Harian & Bulanan' : 'Otomatis 4 Pos'}
          </span>
        </div>

        <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg divide-y divide-brand-outline-variant shadow-sm">
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="font-title text-base font-semibold text-brand-on-surface">
                Kebutuhan Pokok (45%)
              </span>
              <span className="font-label text-xs text-brand-on-surface-variant tabular-nums">
                {formatRupiah(Math.round(baseForPerDay * 0.45))} / hari
              </span>
            </div>
            <span className="shrink-0 whitespace-nowrap font-title text-base font-semibold text-brand-primary tabular-nums">
              {formatRupiah(pokok)}
            </span>
          </div>

          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="font-title text-base font-semibold text-brand-on-surface">Jatah Harian (25%)</span>
              <span className="font-label text-xs font-medium text-brand-secondary tabular-nums">
                {formatRupiah(Math.round(harian / 30))} / hari (÷30)
              </span>
            </div>
            <span className="shrink-0 whitespace-nowrap font-title text-base font-semibold text-brand-secondary tabular-nums">
              {formatRupiah(harian)}
            </span>
          </div>

          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="font-title text-base font-semibold text-brand-on-surface">
                Tabungan &amp; Darurat (20%)
              </span>
              <span className="font-label text-xs text-brand-on-surface-variant tabular-nums">
                {formatRupiah(Math.round(baseForPerDay * 0.2))} / hari
              </span>
            </div>
            <span className="shrink-0 whitespace-nowrap font-title text-base font-semibold text-brand-tertiary tabular-nums">
              {formatRupiah(tabungan)}
            </span>
          </div>

          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="font-title text-base font-semibold text-brand-on-surface">Hiburan &amp; Jajan (10%)</span>
              <span className="font-label text-xs text-brand-on-surface-variant tabular-nums">
                {formatRupiah(Math.round(baseForPerDay * 0.1))} / hari
              </span>
            </div>
            <span className="shrink-0 whitespace-nowrap font-title text-base font-semibold text-brand-on-surface tabular-nums">
              {formatRupiah(hiburan)}
            </span>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={handleApply}
          className="w-full inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-[0.97] transition-all"
        >
          Terapkan ke Pos {mode === 'daily' ? 'Harian' : 'Gaji'}
        </button>

        {appliedToast && (
          <div
            role="status"
            className="animate-toast-in p-3 rounded-md bg-brand-tertiary text-brand-on-tertiary text-center font-label text-xs font-medium"
          >
            Simulasi berhasil diterapkan sebagai skema {mode === 'daily' ? 'pendapatan harian' : 'gaji bulanan'}!
          </div>
        )}
      </div>
    </>
  );
}
