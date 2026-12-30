import React, { useEffect, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import type { Actor, SavingsGoal } from '../types';
import { formatInputDigits, formatRupiah, parseDigits } from '../utils/format';

export function TargetTabunganPage() {
  const { activeRole, goals, totalSavings, topUpGoal, addGoal, updateGoal, deleteGoal, getAvatar } = useFinance();
  const [recentTopUpId, setRecentTopUpId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);

  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState('savings');
  const [owner, setOwner] = useState<Actor>(activeRole);
  const [targetStr, setTargetStr] = useState('5.000.000');
  const [savedStr, setSavedStr] = useState('500.000');

  const openCreateModal = () => {
    setEditingGoal(null);
    setTitle('');
    setIcon('savings');
    setOwner(activeRole);
    setTargetStr('5.000.000');
    setSavedStr('500.000');
    setModalOpen(true);
  };

  const openEditModal = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setTitle(goal.title);
    setIcon(goal.icon);
    setOwner(goal.owner);
    setTargetStr(formatInputDigits(goal.target));
    setSavedStr(formatInputDigits(goal.saved));
    setModalOpen(true);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalOpen) setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const handleTopUp = (id: string) => {
    topUpGoal(id, 100_000);
    setRecentTopUpId(id);
    window.setTimeout(() => setRecentTopUpId((curr) => (curr === id ? null : curr)), 1800);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseDigits(targetStr);
    const saved = parseDigits(savedStr);
    if (!title.trim() || target <= 0) return;
    if (editingGoal) {
      updateGoal(editingGoal.id, { title: title.trim(), icon, owner, target, saved });
    } else {
      addGoal({ title: title.trim(), icon, owner, target, saved });
    }
    setEditingGoal(null);
    setTitle('');
    setTargetStr('5.000.000');
    setSavedStr('500.000');
    setModalOpen(false);
  };

  const handleDeleteGoal = () => {
    if (!editingGoal) return;
    deleteGoal(editingGoal.id);
    setEditingGoal(null);
    setModalOpen(false);
  };

  return (
    <>
      {/* Total Vault Hero Card */}
      <section className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg overflow-hidden shadow-sm">
        <img
          src="./images/vault_zootopia.jpg"
          alt="Ilustrasi brankas tabungan kota CuanTopia"
          width={960}
          height={480}
          fetchPriority="high"
          className="w-full h-44 object-cover"
        />
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-xs font-medium text-brand-on-surface-variant">
              Total Tabungan Terkumpul
            </span>
            <p className="font-headline text-2xl font-bold text-brand-on-surface tabular-nums">
              {formatRupiah(totalSavings)}
            </p>
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand-tertiary text-brand-on-tertiary font-label text-xs font-medium whitespace-nowrap">
            +12% bln ini
          </span>
        </div>
      </section>

      {/* Savings Goal List */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-lg font-bold text-brand-on-surface">Daftar Target Aktif</h2>
          <div className="flex items-center gap-2">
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
            <span className="font-label text-xs font-medium text-brand-on-surface-variant">
              {goals.length} Target
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {goals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
            const barColor =
              goal.tone === 'secondary'
                ? 'bg-brand-secondary-container'
                : goal.tone === 'tertiary'
                  ? 'bg-brand-tertiary'
                  : 'bg-brand-primary';
            const textTone =
              goal.tone === 'secondary'
                ? 'text-brand-secondary'
                : goal.tone === 'tertiary'
                  ? 'text-brand-tertiary'
                  : 'text-brand-primary';
            const justSaved = recentTopUpId === goal.id;

            return (
              <article
                key={goal.id}
                className="animate-card-in card-interactive bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`shrink-0 w-10 h-10 rounded-md flex items-center justify-center ${
                        goal.tone === 'primary'
                          ? 'bg-brand-surface-variant text-brand-primary'
                          : `bg-brand-surface-container ${textTone}`
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        {goal.icon}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-title text-base font-bold text-brand-on-surface truncate">
                        {goal.title}
                      </h3>
                      <p className="font-body text-xs text-brand-on-surface-variant tabular-nums">
                        Target {formatRupiah(goal.target)}
                      </p>
                    </div>
                  </div>

                  {goal.badgeText ? (
                    <span className="shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full bg-brand-tertiary text-brand-on-tertiary font-label text-xs font-medium">
                      {goal.badgeText}
                    </span>
                  ) : pct >= 70 ? (
                    <span className="shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full bg-brand-secondary text-brand-on-secondary font-label text-xs font-medium">
                      {pct}% Terisi
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1">
                  <div className="w-full h-2.5 rounded-full bg-brand-surface-container overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-body text-xs text-brand-on-surface tabular-nums">
                      {formatRupiah(goal.saved)} terkumpul
                    </span>
                    <span className={`font-label text-xs font-medium tabular-nums ${textTone}`}>
                      {pct}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(goal)}
                      aria-label={`Edit target ${goal.title}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-surface-low text-brand-on-surface-variant hover:text-brand-primary hover:bg-brand-surface-container transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        edit
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteGoal(goal.id)}
                      aria-label={`Hapus target ${goal.title}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-surface-low text-brand-on-surface-variant hover:text-brand-error hover:bg-brand-error-container/30 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTopUp(goal.id)}
                    className={`px-4 py-2 min-h-[40px] rounded-full font-label text-xs font-medium active:scale-95 transition-all ${
                      justSaved
                        ? 'bg-brand-tertiary text-brand-on-tertiary'
                        : 'bg-brand-primary text-brand-on-primary hover:opacity-90'
                    }`}
                  >
                    {justSaved ? 'Tersimpan +Rp 100 rb' : 'Isi Tabungan (+100 rb)'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <button
        type="button"
        onClick={openCreateModal}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-brand-surface-lowest text-brand-primary border border-brand-outline-variant font-label text-sm font-medium hover:bg-brand-surface-low active:scale-95 transition-transform"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          add
        </span>
        <span>Tambah Target Baru</span>
      </button>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="goal-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          className="animate-backdrop-in fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
        >
          <div className="animate-sheet-up w-full max-w-md bg-brand-surface-lowest border border-brand-outline-variant rounded-xl p-6 shadow-lg flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <h2 id="goal-modal-title" className="font-title text-lg font-bold text-brand-on-surface">
                {editingGoal ? 'Edit Target Tabungan' : 'Tambah Target Baru'}
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setModalOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-surface-low text-brand-on-surface hover:bg-brand-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleSaveGoal} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="goal-title" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Nama Target
                </label>
                <input
                  id="goal-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: DP Rumah / Pendidikan Anak"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="goal-icon" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Kategori Target
                </label>
                <select
                  id="goal-icon"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                >
                  <option value="savings">Tabungan Umum</option>
                  <option value="shield">Dana Darurat</option>
                  <option value="flight_takeoff">Liburan Keluarga</option>
                  <option value="home">Hunian &amp; Properti</option>
                  <option value="school">Pendidikan</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Penanggung Jawab
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['Suami', 'Istri'] as Actor[]).map((a) => (
                    <label
                      key={a}
                      className={`flex items-center gap-2 p-2.5 rounded-md border transition-colors ${
                        owner === a
                          ? 'border-brand-primary bg-brand-surface-variant'
                          : 'border-brand-outline-variant bg-brand-surface-low'
                      }`}
                    >
                      <input
                        type="radio"
                        name="goal-owner"
                        checked={owner === a}
                        onChange={() => setOwner(a)}
                        className="sr-only"
                      />
                      <img
                        src={getAvatar(a)}
                        alt={a}
                        width={32}
                        height={32}
                        className="w-8 h-8 rounded-full object-cover object-top"
                      />
                      <span className="font-label text-sm font-medium text-brand-on-surface">{a}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="goal-target" className="font-label text-xs font-medium text-brand-on-surface-variant">
                    Target Dana (Rp)
                  </label>
                  <input
                    id="goal-target"
                    type="text"
                    inputMode="numeric"
                    required
                    value={targetStr}
                    onChange={(e) => setTargetStr(formatInputDigits(parseDigits(e.target.value)))}
                    className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="goal-saved" className="font-label text-xs font-medium text-brand-on-surface-variant">
                    Setoran Awal (Rp)
                  </label>
                  <input
                    id="goal-saved"
                    type="text"
                    inputMode="numeric"
                    value={savedStr}
                    onChange={(e) => setSavedStr(formatInputDigits(parseDigits(e.target.value)))}
                    className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-1">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-95 transition-transform"
                >
                  {editingGoal ? 'Simpan Perubahan' : 'Simpan Target'}
                </button>
                {editingGoal && (
                  <button
                    type="button"
                    onClick={handleDeleteGoal}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-6 py-2.5 min-h-[44px] rounded-full bg-brand-surface-lowest text-brand-error border border-brand-outline-variant font-label text-sm font-medium hover:bg-brand-error-container/30 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      delete
                    </span>
                    <span>Hapus Target</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
