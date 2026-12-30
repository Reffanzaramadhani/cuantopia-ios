import React, { useEffect, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import type { BudgetAllocation, PageId } from '../types';
import { formatInputDigits, formatRupiah, parseDigits } from '../utils/format';

export function PosGajiPage({ onNavigate }: { onNavigate: (p: PageId) => void }) {
  const {
    settings,
    allocations,
    monthlyDailyIncome,
    projectedMonthlyFromDaily,
    updateSettings,
    addAllocation,
    updateAllocation,
    deleteAllocation,
    getAvatar,
  } = useFinance();

  const isDaily = settings.incomeMode === 'daily';
  const [amountInput, setAmountInput] = useState(
    formatInputDigits(isDaily ? settings.dailyIncomeTarget : settings.monthlySalary)
  );
  const [savedToast, setSavedToast] = useState(false);

  const [posModalOpen, setPosModalOpen] = useState(false);
  const [editingPos, setEditingPos] = useState<BudgetAllocation | null>(null);
  const [posName, setPosName] = useState('');
  const [posDistrict, setPosDistrict] = useState('');
  const [posDesc, setPosDesc] = useState('');
  const [posPercent, setPosPercent] = useState('10');
  const [posIcon, setPosIcon] = useState('account_balance_wallet');
  const [posTone, setPosTone] = useState<BudgetAllocation['tone']>('primary');

  const totalPercent = allocations.reduce((acc, a) => acc + a.percent, 0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && posModalOpen) setPosModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [posModalOpen]);

  const openCreatePos = () => {
    setEditingPos(null);
    setPosName('');
    setPosDistrict('Pos Keluarga');
    setPosDesc('Kebutuhan khusus');
    setPosPercent(String(Math.max(5, Math.min(100, 100 - totalPercent))));
    setPosIcon('account_balance_wallet');
    setPosTone('primary');
    setPosModalOpen(true);
  };

  const openEditPos = (pos: BudgetAllocation) => {
    setEditingPos(pos);
    setPosName(pos.name);
    setPosDistrict(pos.district);
    setPosDesc(pos.description);
    setPosPercent(String(pos.percent));
    setPosIcon(pos.icon);
    setPosTone(pos.tone);
    setPosModalOpen(true);
  };

  const handleSavePos = (e: React.FormEvent) => {
    e.preventDefault();
    const pct = Math.max(1, Math.min(100, Number(posPercent) || 0));
    if (!posName.trim() || pct <= 0) return;
    const payload = {
      name: posName.trim(),
      district: posDistrict.trim() || 'Pos Keluarga',
      description: posDesc.trim() || 'Alokasi anggaran',
      percent: pct,
      icon: posIcon,
      tone: posTone,
    };
    if (editingPos) {
      updateAllocation(editingPos.id, payload);
    } else {
      addAllocation(payload);
    }
    setEditingPos(null);
    setPosModalOpen(false);
  };

  useEffect(() => {
    setAmountInput(
      formatInputDigits(
        settings.incomeMode === 'daily' ? settings.dailyIncomeTarget : settings.monthlySalary
      )
    );
  }, [settings.incomeMode, settings.dailyIncomeTarget, settings.monthlySalary]);

  const handleAmountChange = (raw: string) => {
    const val = parseDigits(raw);
    setAmountInput(formatInputDigits(val));
    if (isDaily && val >= 10_000) {
      updateSettings({ dailyIncomeTarget: val });
    } else if (!isDaily && val >= 100_000) {
      updateSettings({ monthlySalary: val });
    }
  };

  const handleSave = () => {
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2500);
  };

  const baseAmount = isDaily ? settings.dailyIncomeTarget : settings.monthlySalary;

  return (
    <>
      {/* Income Mode Switcher */}
      <div
        role="tablist"
        aria-label="Mode pendapatan pos anggaran"
        className="grid grid-cols-2 p-1 rounded-full bg-brand-surface-container"
      >
        <button
          role="tab"
          type="button"
          aria-selected={isDaily}
          onClick={() => updateSettings({ incomeMode: 'daily' })}
          className={`py-2.5 px-3 rounded-full font-label text-sm font-medium transition-all ${
            isDaily
              ? 'bg-brand-surface-lowest text-brand-primary shadow-sm'
              : 'text-brand-on-surface-variant hover:text-brand-on-surface'
          }`}
        >
          Pendapatan Per Hari
        </button>
        <button
          role="tab"
          type="button"
          aria-selected={!isDaily}
          onClick={() => updateSettings({ incomeMode: 'monthly' })}
          className={`py-2.5 px-3 rounded-full font-label text-sm font-medium transition-all ${
            !isDaily
              ? 'bg-brand-surface-lowest text-brand-primary shadow-sm'
              : 'text-brand-on-surface-variant hover:text-brand-on-surface'
          }`}
        >
          Gaji Bulanan
        </button>
      </div>

      {/* Summary & Inline Editable Card */}
      <section className="animate-card-in bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <span className="font-label text-xs font-medium text-brand-on-surface-variant">
              {isDaily
                ? `Pendapatan Harian · ${settings.workDaysPerMonth} hari kerja/bln`
                : `Gaji Bulanan Masuk · ${settings.paydayDate} Des`}
            </span>
            <p className="font-headline text-2xl font-bold text-brand-on-surface tabular-nums">
              {formatRupiah(baseAmount)}
              <span className="text-sm font-normal text-brand-on-surface-variant">
                {isDaily ? '/hari' : '/bulan'}
              </span>
            </p>
          </div>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full font-label text-xs font-medium whitespace-nowrap ${
              totalPercent === 100
                ? 'bg-brand-tertiary text-brand-on-tertiary'
                : 'bg-brand-secondary text-brand-on-secondary'
            }`}
          >
            {totalPercent}% Terbagi
          </span>
        </div>

        {/* Inline Quick Edit Nominal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="flex flex-col gap-1">
            <label htmlFor="pos-income-input" className="font-label text-xs font-medium text-brand-on-surface-variant">
              {isDaily ? 'Ubah Pendapatan Harian (Rp)' : 'Ubah Gaji Bulanan (Rp)'}
            </label>
            <input
              id="pos-income-input"
              type="text"
              inputMode="numeric"
              value={amountInput}
              onChange={(e) => handleAmountChange(e.target.value)}
              className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2 font-body text-sm text-brand-on-surface tabular-nums"
            />
          </div>

          {isDaily ? (
            <div className="flex flex-col gap-1">
              <label htmlFor="pos-workdays" className="font-label text-xs font-medium text-brand-on-surface-variant">
                Hari Kerja / Bulan
              </label>
              <select
                id="pos-workdays"
                value={settings.workDaysPerMonth}
                onChange={(e) => updateSettings({ workDaysPerMonth: Number(e.target.value) })}
                className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2 font-body text-sm text-brand-on-surface"
              >
                {[20, 22, 24, 26, 28, 30].map((d) => (
                  <option key={d} value={d}>
                    {d} hari kerja
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="flex flex-col justify-end pb-1">
              <span className="font-label text-xs text-brand-on-surface-variant">
                Tambahan harian bulan ini:{' '}
                <strong className="text-brand-tertiary tabular-nums">
                  {formatRupiah(monthlyDailyIncome)}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* Stacked allocation bar */}
        <div className="w-full h-3 rounded-full bg-brand-surface-container overflow-hidden flex gap-0.5">
          {allocations.map((pos) => {
            const barBg =
              pos.tone === 'primary'
                ? 'bg-brand-primary'
                : pos.tone === 'secondary'
                  ? 'bg-brand-secondary-container'
                  : pos.tone === 'tertiary'
                    ? 'bg-brand-tertiary'
                    : 'bg-brand-outline';
            const widthPct = totalPercent > 0 ? (pos.percent / Math.max(100, totalPercent)) * 100 : 0;
            return (
              <div
                key={pos.id}
                className={`h-full transition-all duration-300 ${barBg}`}
                style={{ width: `${widthPct}%` }}
              />
            );
          })}
        </div>

        {isDaily ? (
          <p className="font-body text-sm text-brand-on-surface-variant">
            Estimasi terkumpul dalam {settings.workDaysPerMonth} hari kerja:{' '}
            <strong className="text-brand-primary tabular-nums">
              {formatRupiah(projectedMonthlyFromDaily)}
            </strong>
            . Tiap selesai kerja, langsung pisahkan sesuai pos di bawah.
          </p>
        ) : (
          <div className="pt-3 border-t border-brand-outline-variant grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5 bg-brand-surface-low rounded-md p-2.5">
              <img
                src={getAvatar('Suami')}
                alt="Suami"
                width={40}
                height={40}
                className="shrink-0 w-10 h-10 rounded-full object-cover object-top bg-brand-surface-lowest border border-brand-outline-variant"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-label text-xs text-brand-on-surface-variant">Suami</span>
                <span className="font-label text-xs font-semibold text-brand-on-surface tabular-nums whitespace-nowrap">
                  {formatRupiah(settings.husbandSalary)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 bg-brand-surface-low rounded-md p-2.5">
              <img
                src={getAvatar('Istri')}
                alt="Istri"
                width={40}
                height={40}
                className="shrink-0 w-10 h-10 rounded-full object-cover object-top bg-brand-surface-lowest border border-brand-outline-variant"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-label text-xs text-brand-on-surface-variant">Istri</span>
                <span className="font-label text-xs font-semibold text-brand-on-surface tabular-nums whitespace-nowrap">
                  {formatRupiah(settings.wifeSalary)}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Pos Anggaran Distrik */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-lg font-bold text-brand-on-surface">
            {isDaily ? 'Pos Pembagian Harian' : 'Pos Anggaran Distrik'}
          </h2>
          <button
            type="button"
            onClick={openCreatePos}
            className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full bg-brand-surface-lowest border border-brand-outline-variant text-brand-primary font-label text-xs font-medium hover:bg-brand-surface-low transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              add
            </span>
            <span>Tambah Pos</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {allocations.map((pos, idx) => {
            const primaryAlloc = Math.round((baseAmount * pos.percent) / 100);
            const secondaryAlloc = isDaily
              ? primaryAlloc * settings.workDaysPerMonth
              : Math.round(primaryAlloc / 30);

            const subtitle = isDaily
              ? `${pos.district} · Est. ${formatRupiah(secondaryAlloc)}/bln`
              : pos.id === 'pos-harian'
                ? `${pos.district} · ${formatRupiah(secondaryAlloc)}/hari (dari gaji)`
                : `${pos.district} · ${pos.description}`;

            const toneClass =
              pos.tone === 'primary'
                ? 'text-brand-primary'
                : pos.tone === 'secondary'
                  ? 'text-brand-secondary'
                  : pos.tone === 'tertiary'
                    ? 'text-brand-tertiary'
                    : 'text-brand-on-surface-variant';
            const iconBg = pos.tone === 'primary' ? 'bg-brand-surface-variant' : 'bg-brand-surface-container';

            return (
              <article
                key={pos.id}
                style={{ animationDelay: `${idx * 45}ms` }}
                className="animate-card-in card-interactive bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`shrink-0 w-10 h-10 rounded-md ${iconBg} ${toneClass} flex items-center justify-center`}>
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        {pos.icon}
                      </span>
                    </span>
                    <div className="flex flex-col min-w-0">
                      <h3 className="font-title text-base font-semibold text-brand-on-surface truncate">
                        {pos.name}
                      </h3>
                      <span className="font-label text-xs text-brand-on-surface-variant truncate">
                        {subtitle}
                      </span>
                    </div>
                  </div>
                  <span className={`shrink-0 font-title text-base font-semibold tabular-nums ${toneClass}`}>
                    {pos.percent}%
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-brand-outline-variant gap-2">
                  <div className="flex flex-col">
                    <span className="font-body text-xs text-brand-on-surface-variant">
                      {isDaily ? 'Sisihkan per hari' : 'Alokasi bulanan'}
                    </span>
                    <span className="font-title text-base font-semibold text-brand-on-surface tabular-nums whitespace-nowrap">
                      {formatRupiah(primaryAlloc)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditPos(pos)}
                      aria-label={`Edit pos ${pos.name}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-surface-low text-brand-on-surface-variant hover:text-brand-primary hover:bg-brand-surface-container transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        edit
                      </span>
                    </button>
                    {allocations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteAllocation(pos.id)}
                        aria-label={`Hapus pos ${pos.name}`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-surface-low text-brand-on-surface-variant hover:text-brand-error hover:bg-brand-error-container/30 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Primary Actions */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={handleSave}
          className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-[0.97] transition-all"
        >
          {isDaily ? 'Simpan Pembagian Harian' : 'Simpan Pembagian Gaji'}
        </button>

        <button
          type="button"
          onClick={() => onNavigate('simulasi')}
          className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-brand-surface-lowest text-brand-primary border border-brand-outline-variant font-label text-sm font-medium hover:bg-brand-surface-low active:scale-[0.97] transition-all"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            calculate
          </span>
          <span>Simulasi Harian &amp; Gajian</span>
        </button>
      </div>

      {savedToast && (
        <div
          role="status"
          className="animate-toast-in p-3 rounded-md bg-brand-tertiary text-brand-on-tertiary text-center font-label text-xs font-medium"
        >
          {isDaily
            ? 'Pembagian pos pendapatan harian berhasil disimpan!'
            : 'Pembagian gaji bulanan berhasil disimpan!'}
        </div>
      )}

      {posModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pos-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPosModalOpen(false);
          }}
          className="animate-backdrop-in fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
        >
          <div className="animate-sheet-up w-full max-w-md bg-brand-surface-lowest border border-brand-outline-variant rounded-xl p-6 shadow-lg flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <h2 id="pos-modal-title" className="font-title text-lg font-bold text-brand-on-surface">
                {editingPos ? 'Edit Pos Anggaran' : 'Tambah Pos Anggaran'}
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setPosModalOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-surface-low text-brand-on-surface hover:bg-brand-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleSavePos} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="pos-name" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Nama Pos
                </label>
                <input
                  id="pos-name"
                  type="text"
                  required
                  value={posName}
                  onChange={(e) => setPosName(e.target.value)}
                  placeholder="Contoh: Dana Pendidikan / Cicilan"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="pos-percent" className="font-label text-xs font-medium text-brand-on-surface-variant">
                    Persentase (%)
                  </label>
                  <input
                    id="pos-percent"
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={posPercent}
                    onChange={(e) => setPosPercent(e.target.value)}
                    className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="pos-tone" className="font-label text-xs font-medium text-brand-on-surface-variant">
                    Warna Pos
                  </label>
                  <select
                    id="pos-tone"
                    value={posTone}
                    onChange={(e) => setPosTone(e.target.value as BudgetAllocation['tone'])}
                    className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                  >
                    <option value="primary">Biru Utama</option>
                    <option value="secondary">Oranye</option>
                    <option value="tertiary">Hijau</option>
                    <option value="neutral">Netral</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="pos-desc" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Keterangan Singkat
                </label>
                <input
                  id="pos-desc"
                  type="text"
                  value={posDesc}
                  onChange={(e) => setPosDesc(e.target.value)}
                  placeholder="Contoh: Belanja dapur & transportasi"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="pos-icon" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Ikon
                </label>
                <select
                  id="pos-icon"
                  value={posIcon}
                  onChange={(e) => setPosIcon(e.target.value)}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                >
                  <option value="account_balance_wallet">Dompet</option>
                  <option value="shopping_basket">Belanja Harian</option>
                  <option value="receipt_long">Tagihan &amp; Rutin</option>
                  <option value="savings">Tabungan</option>
                  <option value="shield">Dana Darurat</option>
                  <option value="school">Pendidikan</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full mt-1 inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-95 transition-transform"
              >
                {editingPos ? 'Simpan Perubahan' : 'Simpan Pos Baru'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
