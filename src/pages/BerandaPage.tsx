import React, { useEffect, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import type { IncomeMode, PageId } from '../types';
import { formatInputDigits, formatRupiah, formatShortRupiah, parseDigits } from '../utils/format';

export function BerandaPage({ onNavigate }: { onNavigate: (p: PageId) => void }) {
  const {
    settings,
    transactions,
    goals,
    todayIncome,
    todayExpense,
    remainingDaily,
    dailyRemainingPct,
    dailyIncomeProgressPct,
    projectedMonthlyFromDaily,
    monthlyDailyIncome,
    monthlyTotalIncome,
    unpaidBillsCount,
    updateSettings,
    getAvatar,
  } = useFinance();

  const [tabMode, setTabMode] = useState<'harian' | 'bulanan'>(
    settings.incomeMode === 'daily' ? 'harian' : 'bulanan'
  );
  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const [editMode, setEditMode] = useState<IncomeMode>(settings.incomeMode);
  const [dailyTargetStr, setDailyTargetStr] = useState(formatInputDigits(settings.dailyIncomeTarget));
  const [workDays, setWorkDays] = useState(settings.workDaysPerMonth);
  const [monthlySalaryStr, setMonthlySalaryStr] = useState(formatInputDigits(settings.monthlySalary));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && incomeModalOpen) setIncomeModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [incomeModalOpen]);

  const openIncomeModal = () => {
    setEditMode(settings.incomeMode);
    setDailyTargetStr(formatInputDigits(settings.dailyIncomeTarget));
    setWorkDays(settings.workDaysPerMonth);
    setMonthlySalaryStr(formatInputDigits(settings.monthlySalary));
    setIncomeModalOpen(true);
  };

  const handleSaveIncome = (e: React.FormEvent) => {
    e.preventDefault();
    if (editMode === 'daily') {
      const target = parseDigits(dailyTargetStr);
      if (target < 10_000) return;
      updateSettings({
        incomeMode: 'daily',
        dailyIncomeTarget: target,
        workDaysPerMonth: Math.max(1, Math.min(31, workDays)),
      });
      setTabMode('harian');
    } else {
      const salary = parseDigits(monthlySalaryStr);
      if (salary < 100_000) return;
      updateSettings({
        incomeMode: 'monthly',
        monthlySalary: salary,
      });
      setTabMode('bulanan');
    }
    setIncomeModalOpen(false);
  };

  const isOverBudget = remainingDaily < 0;
  const isDailyMode = settings.incomeMode === 'daily';
  const todayList = transactions.filter((t) => t.group === 'today').slice(0, 4);
  const emergencyGoal = goals[0];
  const husbandTotal = Math.round(monthlyTotalIncome * 0.598);
  const wifeTotal = monthlyTotalIncome - husbandTotal;

  return (
    <>
      {/* Active Income Mode Banner */}
      <section className="animate-card-in bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-3.5 shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="shrink-0 w-9 h-9 rounded-md bg-brand-surface-variant text-brand-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {isDailyMode ? 'today' : 'calendar_month'}
            </span>
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-[11px] font-medium text-brand-on-surface-variant">
              Mode Pendapatan Aktif
            </span>
            <span className="font-title text-sm font-semibold text-brand-on-surface truncate tabular-nums">
              {isDailyMode
                ? `Per Hari · Target ${formatRupiah(settings.dailyIncomeTarget)}/hr`
                : `Bulanan · Gaji ${formatRupiah(settings.monthlySalary)}/bln`}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={openIncomeModal}
          className="shrink-0 px-3 py-2 min-h-[38px] rounded-full bg-brand-surface-container text-brand-primary font-label text-xs font-medium hover:bg-brand-surface-variant active:scale-95 transition-all"
        >
          Ubah
        </button>
      </section>

      {/* Mode Switcher: Jatah Harian vs Ringkasan Bulanan */}
      <div className="flex flex-col gap-3">
        <div
          role="tablist"
          aria-label="Ringkasan periode"
          className="grid grid-cols-2 p-1 rounded-full bg-brand-surface-container"
        >
          <button
            role="tab"
            type="button"
            aria-selected={tabMode === 'harian'}
            onClick={() => setTabMode('harian')}
            className={`py-2.5 px-3 rounded-full font-label text-sm font-medium transition-all ${
              tabMode === 'harian'
                ? 'bg-brand-surface-lowest text-brand-primary shadow-sm'
                : 'text-brand-on-surface-variant hover:text-brand-on-surface'
            }`}
          >
            {isDailyMode ? 'Pendapatan Harian' : 'Jatah Harian'}
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={tabMode === 'bulanan'}
            onClick={() => setTabMode('bulanan')}
            className={`py-2.5 px-3 rounded-full font-label text-sm font-medium transition-all ${
              tabMode === 'bulanan'
                ? 'bg-brand-surface-lowest text-brand-primary shadow-sm'
                : 'text-brand-on-surface-variant hover:text-brand-on-surface'
            }`}
          >
            {isDailyMode ? 'Estimasi Bulanan' : 'Gaji Bulanan'}
          </button>
        </div>

        {tabMode === 'harian' ? (
          <section
            key="panel-harian"
            className="animate-card-in bg-brand-hero text-brand-on-hero border border-brand-hero-elevated/60 rounded-lg p-6 shadow-sm flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="font-label text-xs font-medium text-brand-on-hero-muted">
                  Sisa Jatah Hari Ini · 28 Des
                </span>
                <p className="font-display text-3xl font-extrabold tabular-nums">
                  {formatRupiah(remainingDaily)}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-label text-xs font-medium whitespace-nowrap ${
                  isOverBudget
                    ? 'bg-brand-error text-brand-on-error'
                    : 'bg-brand-hero-elevated text-brand-on-hero'
                }`}
              >
                {isOverBudget ? 'Melebihi Batas' : `Aman ${dailyRemainingPct}%`}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="w-full h-2.5 rounded-full bg-brand-hero-elevated overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    isOverBudget ? 'bg-brand-error' : 'bg-brand-hero-bar'
                  }`}
                  style={{ width: `${isOverBudget ? 100 : dailyRemainingPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-brand-on-hero-muted text-xs font-label tabular-nums">
                <span>Terpakai {formatRupiah(todayExpense)}</span>
                <span>Batas {formatRupiah(settings.dailyLimit)}/hari</span>
              </div>
            </div>

            <div className="pt-3 border-t border-brand-hero-elevated flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="material-symbols-outlined text-[18px] text-brand-on-hero-muted shrink-0"
                  aria-hidden="true"
                >
                  trending_up
                </span>
                <span className="font-body text-sm tabular-nums truncate">
                  {isDailyMode
                    ? `Masuk: +${formatRupiah(todayIncome)} (${dailyIncomeProgressPct}% target)`
                    : `Masuk hari ini: +${formatRupiah(todayIncome)}`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('harian')}
                className="shrink-0 font-label text-xs font-medium text-brand-on-hero underline hover:opacity-90"
              >
                Detail
              </button>
            </div>
          </section>
        ) : (
          <section
            key="panel-bulanan"
            className="animate-card-in bg-brand-hero text-brand-on-hero border border-brand-hero-elevated/60 rounded-lg p-6 shadow-sm flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="font-label text-xs font-medium text-brand-on-hero-muted">
                  {isDailyMode
                    ? `Proyeksi Bulanan (${settings.workDaysPerMonth} hari kerja)`
                    : 'Total Pendapatan Desember'}
                </span>
                <p className="font-display text-3xl font-extrabold tabular-nums">
                  {formatRupiah(isDailyMode ? projectedMonthlyFromDaily : monthlyTotalIncome)}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-brand-tertiary text-brand-on-tertiary font-label text-xs font-medium whitespace-nowrap tabular-nums">
                {isDailyMode ? `${settings.workDaysPerMonth} hari` : `+${formatShortRupiah(monthlyDailyIncome)}`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-brand-hero-elevated rounded-md p-3 flex flex-col gap-1">
                <span className="font-label text-xs text-brand-on-hero-muted">
                  {isDailyMode ? 'Target Harian' : 'Gaji Tetap'}
                </span>
                <span className="font-title text-base font-semibold text-brand-on-hero tabular-nums">
                  {formatRupiah(isDailyMode ? settings.dailyIncomeTarget : settings.monthlySalary)}
                </span>
              </div>
              <div className="bg-brand-hero-elevated rounded-md p-3 flex flex-col gap-1">
                <span className="font-label text-xs text-brand-on-hero-muted">
                  {isDailyMode ? 'Masuk Hari Ini' : 'Penghasilan Harian'}
                </span>
                <span className="font-title text-base font-semibold text-brand-on-hero tabular-nums">
                  {formatRupiah(isDailyMode ? todayIncome : monthlyDailyIncome)}
                </span>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Tim Cuan Keluarga */}
      <section className="flex flex-col gap-2" aria-label="Ringkasan pasangan">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-lg font-bold text-brand-on-surface">Tim Cuan Keluarga</h2>
          <span className="font-label text-xs font-medium text-brand-on-surface-variant">
            Suami &amp; Istri
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 items-stretch">
          <article
            className="animate-card-in card-interactive bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-3 shadow-sm flex items-center gap-2.5"
            style={{ animationDelay: '40ms' }}
          >
            <div className="shrink-0 w-14 h-20 rounded-md bg-brand-surface-low overflow-hidden">
              <img
                src={getAvatar('Suami')}
                alt="Suami, karakter rubah"
                width={56}
                height={80}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <span className="inline-flex self-start px-2 py-0.5 rounded-full bg-brand-secondary text-brand-on-secondary font-label text-xs font-medium">
                Suami
              </span>
              <span className="font-title text-base font-semibold text-brand-on-surface tabular-nums whitespace-nowrap">
                {formatShortRupiah(husbandTotal)}
              </span>
              <span className="font-label text-xs text-brand-on-surface-variant truncate">
                {isDailyMode ? 'Harian & Proyek' : 'Gaji & Freelance'}
              </span>
            </div>
          </article>

          <article
            className="animate-card-in card-interactive bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-3 shadow-sm flex items-center gap-2.5"
            style={{ animationDelay: '90ms' }}
          >
            <div className="shrink-0 w-14 h-20 rounded-md bg-brand-surface-variant overflow-hidden">
              <img
                src={getAvatar('Istri')}
                alt="Istri, karakter kelinci"
                width={56}
                height={80}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <span className="inline-flex self-start px-2 py-0.5 rounded-full bg-brand-primary text-brand-on-primary font-label text-xs font-medium">
                Istri
              </span>
              <span className="font-title text-base font-semibold text-brand-on-surface tabular-nums whitespace-nowrap">
                {formatShortRupiah(wifeTotal)}
              </span>
              <span className="font-label text-xs text-brand-on-surface-variant truncate">
                {isDailyMode ? 'Manajer Pos' : 'Gaji & Jatah'}
              </span>
            </div>
          </article>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-2 gap-3" aria-label="Aksi cepat">
        <button
          type="button"
          onClick={() => onNavigate('harian')}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-full bg-brand-secondary text-brand-on-secondary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-[0.97] transition-all"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add_circle
          </span>
          <span>Catat Harian</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pos-gaji')}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-full bg-brand-surface-lowest text-brand-primary border border-brand-outline-variant font-label text-sm font-medium hover:bg-brand-surface-low active:scale-[0.97] transition-all"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            pie_chart
          </span>
          <span>{isDailyMode ? 'Bagi Pos Harian' : 'Atur Gajian'}</span>
        </button>
      </section>

      {/* Shortcut Cards */}
      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('tagihan')}
          className="card-interactive text-left bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-3 shadow-sm flex items-center gap-2.5 hover:bg-brand-surface-low active:scale-[0.98]"
        >
          <span className="shrink-0 w-9 h-9 rounded-md bg-brand-surface-container text-brand-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              event_repeat
            </span>
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-title text-sm font-semibold text-brand-on-surface truncate">
              Tagihan Rutin
            </span>
            <span className="font-label text-xs font-medium text-brand-secondary">
              {unpaidBillsCount === 0 ? 'Semua lunas' : `${unpaidBillsCount} belum lunas`}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('laporan')}
          className="card-interactive text-left bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-3 shadow-sm flex items-center gap-2.5 hover:bg-brand-surface-low active:scale-[0.98]"
        >
          <span className="shrink-0 w-9 h-9 rounded-md bg-brand-surface-variant text-brand-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              bar_chart
            </span>
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-title text-sm font-semibold text-brand-on-surface truncate">
              Laporan
            </span>
            <span className="font-label text-xs font-medium text-brand-primary">
              Grafik 6 bulan
            </span>
          </div>
        </button>
      </section>

      {/* Pos Preview */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-lg font-bold text-brand-on-surface">
            {isDailyMode ? 'Alokasi Pos Hari Ini' : 'Pos Gaji Bulan Ini'}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('pos-gaji')}
            className="font-label text-xs font-medium text-brand-primary hover:underline"
          >
            Kelola semua
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 items-stretch">
          <article className="card-interactive bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-1">
              <span className="w-9 h-9 rounded-md bg-brand-surface-variant text-brand-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  home_work
                </span>
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-brand-tertiary text-brand-on-tertiary font-label text-xs font-medium">
                45%
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <h3 className="font-title text-base font-semibold text-brand-on-surface">
                Kebutuhan Pokok
              </h3>
              <p className="font-body text-sm text-brand-on-surface-variant tabular-nums">
                {isDailyMode
                  ? `${formatRupiah(Math.round(settings.dailyIncomeTarget * 0.45))}/hari`
                  : `Sisa ${formatRupiah(1_850_000)}`}
              </p>
            </div>
          </article>

          <article className="card-interactive bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-1">
              <span className="w-9 h-9 rounded-md bg-brand-surface-container text-brand-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  savings
                </span>
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-brand-secondary text-brand-on-secondary font-label text-xs font-medium">
                20%
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <h3 className="font-title text-base font-semibold text-brand-on-surface">
                Dana Darurat
              </h3>
              <p className="font-body text-sm text-brand-on-surface-variant tabular-nums">
                {isDailyMode
                  ? `${formatRupiah(Math.round(settings.dailyIncomeTarget * 0.2))}/hari`
                  : formatRupiah(emergencyGoal?.saved ?? 9_750_000)}
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Aktivitas Hari Ini */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-lg font-bold text-brand-on-surface">Aktivitas Hari Ini</h2>
          <button
            type="button"
            onClick={() => onNavigate('harian')}
            className="font-label text-xs font-medium text-brand-primary hover:underline"
          >
            Lihat semua
          </button>
        </div>

        <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg divide-y divide-brand-outline-variant">
          {todayList.length === 0 ? (
            <div className="p-6 text-center flex flex-col items-center gap-2">
              <p className="font-body text-sm text-brand-on-surface-variant">
                Belum ada transaksi tercatat hari ini.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('harian')}
                className="px-4 py-2 rounded-full bg-brand-primary text-brand-on-primary font-label text-xs font-medium"
              >
                Catat Transaksi Pertama
              </button>
            </div>
          ) : (
            todayList.map((tx) => {
              const isExpense = tx.category === 'expense';
              const amountColor = isExpense
                ? 'text-brand-error'
                : tx.category === 'salary'
                  ? 'text-brand-primary'
                  : 'text-brand-tertiary';
              return (
                <div
                  key={tx.id}
                  className="p-4 flex items-center justify-between gap-3 hover:bg-brand-surface-low/60 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`shrink-0 w-10 h-10 rounded-md bg-brand-surface-container flex items-center justify-center ${
                        isExpense ? 'text-brand-secondary' : 'text-brand-tertiary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        {tx.icon ?? 'receipt_long'}
                      </span>
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-title text-base font-semibold text-brand-on-surface truncate">
                        {tx.title}
                      </span>
                      <span className="font-label text-xs text-brand-on-surface-variant">
                        {tx.subtitleTag ?? tx.actor} · {tx.timeLabel}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 whitespace-nowrap font-title text-base font-semibold tabular-nums ${amountColor}`}
                  >
                    {isExpense ? '-' : '+'}
                    {formatRupiah(tx.amount)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Modal: Ubah Mode & Nominal Pendapatan */}
      {incomeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="income-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIncomeModalOpen(false);
          }}
          className="animate-backdrop-in fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
        >
          <div className="animate-sheet-up w-full max-w-md bg-brand-surface-lowest border border-brand-outline-variant rounded-xl p-6 shadow-lg flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <h2 id="income-modal-title" className="font-title text-lg font-bold text-brand-on-surface">
                Ubah Skema Pendapatan
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setIncomeModalOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-surface-low text-brand-on-surface hover:bg-brand-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleSaveIncome} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 p-1 rounded-full bg-brand-surface-container">
                <button
                  type="button"
                  onClick={() => setEditMode('daily')}
                  className={`py-2 px-3 rounded-full font-label text-xs font-medium transition-all ${
                    editMode === 'daily'
                      ? 'bg-brand-primary text-brand-on-primary shadow-sm'
                      : 'text-brand-on-surface-variant'
                  }`}
                >
                  Pendapatan Per Hari
                </button>
                <button
                  type="button"
                  onClick={() => setEditMode('monthly')}
                  className={`py-2 px-3 rounded-full font-label text-xs font-medium transition-all ${
                    editMode === 'monthly'
                      ? 'bg-brand-primary text-brand-on-primary shadow-sm'
                      : 'text-brand-on-surface-variant'
                  }`}
                >
                  Gaji Bulanan
                </button>
              </div>

              {editMode === 'daily' ? (
                <>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="modal-daily-income"
                      className="font-label text-xs font-medium text-brand-on-surface-variant"
                    >
                      Rata-rata Pendapatan Per Hari (Rp)
                    </label>
                    <input
                      id="modal-daily-income"
                      type="text"
                      inputMode="numeric"
                      required
                      value={dailyTargetStr}
                      onChange={(e) => setDailyTargetStr(formatInputDigits(parseDigits(e.target.value)))}
                      placeholder="350.000"
                      className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="modal-work-days"
                      className="font-label text-xs font-medium text-brand-on-surface-variant"
                    >
                      Hari Kerja Aktif per Bulan ({workDays} hari)
                    </label>
                    <input
                      id="modal-work-days"
                      type="range"
                      min={15}
                      max={30}
                      value={workDays}
                      onChange={(e) => setWorkDays(Number(e.target.value))}
                      className="w-full accent-brand-primary"
                    />
                    <span className="font-label text-xs text-brand-primary tabular-nums">
                      Estimasi bulanan: {formatRupiah(parseDigits(dailyTargetStr) * workDays)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="modal-monthly-salary"
                    className="font-label text-xs font-medium text-brand-on-surface-variant"
                  >
                    Total Gaji Bulanan Keluarga (Rp)
                  </label>
                  <input
                    id="modal-monthly-salary"
                    type="text"
                    inputMode="numeric"
                    required
                    value={monthlySalaryStr}
                    onChange={(e) => setMonthlySalaryStr(formatInputDigits(parseDigits(e.target.value)))}
                    placeholder="8.500.000"
                    className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-[0.98] transition-all"
              >
                Simpan Skema Pendapatan
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
