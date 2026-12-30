import React, { useEffect, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import type { Actor, Transaction, TxCategory } from '../types';
import { formatInputDigits, formatRupiah, formatShortRupiah, parseDigits } from '../utils/format';

type FilterType = 'all' | TxCategory;

export function CatatanHarianPage() {
  const {
    activeRole,
    transactions,
    todayIncome,
    todayExpense,
    remainingDaily,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getAvatar,
  } = useFinance();
  const [filter, setFilter] = useState<FilterType>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const [txType, setTxType] = useState<TxCategory>('expense');
  const [txActor, setTxActor] = useState<Actor>(activeRole);
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');

  const openCreateModal = () => {
    setEditingTx(null);
    setTxType('expense');
    setTxActor(activeRole);
    setTxTitle('');
    setTxAmount('');
    setModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setTxType(tx.category);
    setTxActor(tx.actor);
    setTxTitle(tx.title);
    setTxAmount(formatInputDigits(tx.amount));
    setModalOpen(true);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalOpen) setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const filtered = transactions.filter((t) => filter === 'all' || t.category === filter);
  const todayItems = filtered.filter((t) => t.group === 'today');
  const earlierItems = filtered.filter((t) => t.group === 'earlier');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseDigits(txAmount);
    if (!txTitle.trim() || amountVal <= 0) return;
    if (editingTx) {
      updateTransaction(editingTx.id, {
        title: txTitle.trim(),
        actor: txActor,
        category: txType,
        amount: amountVal,
      });
    } else {
      addTransaction({
        title: txTitle.trim(),
        actor: txActor,
        category: txType,
        amount: amountVal,
      });
    }
    setEditingTx(null);
    setTxTitle('');
    setTxAmount('');
    setModalOpen(false);
  };

  const handleDeleteEditing = () => {
    if (!editingTx) return;
    deleteTransaction(editingTx.id);
    setEditingTx(null);
    setModalOpen(false);
  };

  return (
    <>
      {/* Today Summary Strip */}
      <section className="grid grid-cols-3 gap-2.5 items-stretch">
        <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-md p-3 flex flex-col justify-between gap-1">
          <span className="font-label text-xs text-brand-on-surface-variant">Masuk Hari Ini</span>
          <span className="font-title text-base font-semibold text-brand-tertiary tabular-nums whitespace-nowrap">
            +{formatShortRupiah(todayIncome)}
          </span>
        </div>
        <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-md p-3 flex flex-col justify-between gap-1">
          <span className="font-label text-xs text-brand-on-surface-variant">Keluar Hari Ini</span>
          <span className="font-title text-base font-semibold text-brand-error tabular-nums whitespace-nowrap">
            -{formatShortRupiah(todayExpense)}
          </span>
        </div>
        <div className="bg-brand-hero text-brand-on-hero border border-brand-hero-elevated/60 rounded-md p-3 flex flex-col justify-between gap-1">
          <span className="font-label text-xs text-brand-on-hero-muted">Sisa Jatah</span>
          <span className="font-title text-base font-semibold tabular-nums whitespace-nowrap">
            {formatShortRupiah(remainingDaily)}
          </span>
        </div>
      </section>

      {/* Filter Chips */}
      <section className="flex flex-wrap items-center gap-2" aria-label="Filter transaksi">
        {(
          [
            { id: 'all', label: 'Semua' },
            { id: 'income-daily', label: 'Penghasilan Harian' },
            { id: 'expense', label: 'Pengeluaran' },
            { id: 'salary', label: 'Gaji Tetap' },
          ] as { id: FilterType; label: string }[]
        ).map((chip) => {
          const active = filter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(chip.id)}
              className={`px-3.5 py-2 rounded-full font-label text-xs font-medium transition-colors ${
                active
                  ? 'bg-brand-primary text-brand-on-primary'
                  : 'bg-brand-surface-lowest text-brand-on-surface-variant border border-brand-outline-variant hover:bg-brand-surface-low'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </section>

      {filtered.length === 0 ? (
        <section className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-8 text-center flex flex-col items-center gap-3">
          <span className="w-12 h-12 rounded-full bg-brand-surface-container text-brand-on-surface-variant flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              receipt_long
            </span>
          </span>
          <p className="font-title text-base font-semibold text-brand-on-surface">
            Belum ada catatan di kategori ini
          </p>
          <p className="font-body text-sm text-brand-on-surface-variant">
            Tambahkan transaksi baru atau pilih filter lain untuk melihat catatan.
          </p>
        </section>
      ) : (
        <>
          {todayItems.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="font-label text-sm font-medium text-brand-on-surface-variant">
                Hari Ini · Senin, 28 Des 2026
              </h2>
              <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg divide-y divide-brand-outline-variant">
                {todayItems.map((tx) => {
                  const isExpense = tx.category === 'expense';
                  const amountColor = isExpense
                    ? 'text-brand-error'
                    : tx.category === 'salary'
                      ? 'text-brand-primary'
                      : 'text-brand-tertiary';
                  return (
                    <div key={tx.id} className="p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={getAvatar(tx.actor)}
                          alt={tx.actor}
                          width={40}
                          height={40}
                          className="shrink-0 w-10 h-10 rounded-full object-cover object-top bg-brand-surface-container border border-brand-outline-variant"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-title text-base font-semibold text-brand-on-surface truncate">
                            {tx.title}
                          </span>
                          <span className="font-label text-xs text-brand-on-surface-variant">
                            {tx.actor} · {tx.timeLabel}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5">
                        <span
                          className={`whitespace-nowrap font-title text-base font-semibold tabular-nums ${amountColor}`}
                        >
                          {isExpense ? '-' : '+'}
                          {formatRupiah(tx.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditModal(tx)}
                          aria-label={`Edit atau hapus ${tx.title}`}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-brand-on-surface-variant hover:bg-brand-surface-low hover:text-brand-primary transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            edit
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {earlierItems.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="font-label text-sm font-medium text-brand-on-surface-variant">
                Sebelumnya · Des 2026
              </h2>
              <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg divide-y divide-brand-outline-variant">
                {earlierItems.map((tx) => {
                  const isExpense = tx.category === 'expense';
                  const amountColor = isExpense
                    ? 'text-brand-error'
                    : tx.category === 'salary'
                      ? 'text-brand-primary'
                      : 'text-brand-tertiary';
                  return (
                    <div key={tx.id} className="p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`shrink-0 w-10 h-10 rounded-md flex items-center justify-center ${
                            tx.category === 'salary'
                              ? 'bg-brand-surface-variant text-brand-primary'
                              : isExpense
                                ? 'bg-brand-surface-container text-brand-secondary'
                                : 'bg-brand-surface-container text-brand-tertiary'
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
                      <div className="shrink-0 flex items-center gap-1.5">
                        <span
                          className={`whitespace-nowrap font-title text-base font-semibold tabular-nums ${amountColor}`}
                        >
                          {isExpense ? '-' : '+'}
                          {formatRupiah(tx.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditModal(tx)}
                          aria-label={`Edit atau hapus ${tx.title}`}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-brand-on-surface-variant hover:bg-brand-surface-low hover:text-brand-primary transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            edit
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      {/* Add Transaction Button */}
      <button
        type="button"
        onClick={openCreateModal}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-brand-secondary text-brand-on-secondary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-95 transition-transform"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          add_circle
        </span>
        <span>Catat Transaksi Baru</span>
      </button>

      {/* Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tx-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          className="animate-backdrop-in fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
        >
          <div className="animate-sheet-up w-full max-w-md bg-brand-surface-lowest border border-brand-outline-variant rounded-xl p-6 shadow-lg flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <h2 id="tx-modal-title" className="font-title text-lg font-bold text-brand-on-surface">
                {editingTx ? 'Edit Transaksi' : 'Catat Transaksi Baru'}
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

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="tx-type" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Jenis Catatan
                </label>
                <select
                  id="tx-type"
                  value={txType}
                  onChange={(e) => setTxType(e.target.value as TxCategory)}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                >
                  <option value="expense">Pengeluaran (Jatah Harian)</option>
                  <option value="income-daily">Penghasilan Harian (+)</option>
                  <option value="salary">Gaji Tetap (+)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Dicatat oleh
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['Suami', 'Istri'] as Actor[]).map((actor) => (
                    <label
                      key={actor}
                      className={`flex items-center gap-2 p-2.5 rounded-md border transition-colors ${
                        txActor === actor
                          ? 'border-brand-primary bg-brand-surface-variant'
                          : 'border-brand-outline-variant bg-brand-surface-low'
                      }`}
                    >
                      <input
                        type="radio"
                        name="tx-actor"
                        value={actor}
                        checked={txActor === actor}
                        onChange={() => setTxActor(actor)}
                        className="sr-only"
                      />
                      <img
                        src={getAvatar(actor)}
                        alt={actor}
                        width={32}
                        height={32}
                        className="w-8 h-8 rounded-full object-cover object-top"
                      />
                      <span className="font-label text-sm font-medium text-brand-on-surface">
                        {actor}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="tx-title" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Keterangan
                </label>
                <input
                  id="tx-title"
                  type="text"
                  required
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                  placeholder="Contoh: Belanja Sayur / Bonus Proyek"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="tx-amount" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Nominal (Rp)
                </label>
                <input
                  id="tx-amount"
                  type="text"
                  inputMode="numeric"
                  required
                  value={txAmount}
                  onChange={(e) => setTxAmount(formatInputDigits(parseDigits(e.target.value)))}
                  placeholder="75.000"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
                />
              </div>

              <div className="flex flex-col gap-2 mt-1">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-95 transition-transform"
                >
                  {editingTx ? 'Simpan Perubahan' : 'Simpan Catatan'}
                </button>
                {editingTx && (
                  <button
                    type="button"
                    onClick={handleDeleteEditing}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-6 py-2.5 min-h-[44px] rounded-full bg-brand-surface-lowest text-brand-error border border-brand-outline-variant font-label text-sm font-medium hover:bg-brand-error-container/30 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      delete
                    </span>
                    <span>Hapus Transaksi</span>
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
