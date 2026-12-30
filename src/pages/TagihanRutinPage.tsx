import React, { useEffect, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import type { Actor, BillItem } from '../types';
import { formatInputDigits, formatRupiah, parseDigits } from '../utils/format';

type BillFilter = 'all' | 'unpaid' | 'paid';

export function TagihanRutinPage() {
  const { activeRole, bills, addBill, updateBill, deleteBill, markBillPaid, getAvatar } = useFinance();
  const [filter, setFilter] = useState<BillFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<BillItem | null>(null);

  const [title, setTitle] = useState('');
  const [actor, setActor] = useState<Actor>(activeRole);
  const [amountStr, setAmountStr] = useState('');
  const [dueLabel, setDueLabel] = useState('Jatuh tempo tgl 10');
  const [status, setStatus] = useState<'paid' | 'unpaid'>('unpaid');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalOpen) setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const openCreateModal = () => {
    setEditingBill(null);
    setTitle('');
    setActor(activeRole);
    setAmountStr('');
    setDueLabel('Jatuh tempo tgl 10');
    setStatus('unpaid');
    setModalOpen(true);
  };

  const openEditModal = (bill: BillItem) => {
    setEditingBill(bill);
    setTitle(bill.title);
    setActor(bill.actor);
    setAmountStr(formatInputDigits(bill.amount));
    setDueLabel(bill.dueLabel);
    setStatus(bill.status);
    setModalOpen(true);
  };

  const handleSaveBill = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseDigits(amountStr);
    if (!title.trim() || amountVal <= 0) return;
    if (editingBill) {
      updateBill(editingBill.id, {
        title: title.trim(),
        actor,
        amount: amountVal,
        dueLabel: dueLabel.trim() || 'Tagihan rutin',
        status,
      });
    } else {
      addBill({
        title: title.trim(),
        actor,
        amount: amountVal,
        dueLabel: dueLabel.trim() || 'Tagihan rutin',
      });
    }
    setEditingBill(null);
    setModalOpen(false);
  };

  const totalBills = bills.reduce((acc, b) => acc + b.amount, 0);
  const unpaidBills = bills.filter((b) => b.status === 'unpaid');
  const paidCount = bills.length - unpaidBills.length;
  const remainingAmount = unpaidBills.reduce((acc, b) => acc + b.amount, 0);

  const visibleBills = bills.filter((b) => filter === 'all' || b.status === filter);

  return (
    <>
      {/* Summary Card */}
      <section className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <span className="font-label text-xs font-medium text-brand-on-surface-variant">
              Sisa Tagihan Desember
            </span>
            <p className="font-display text-3xl font-extrabold text-brand-on-surface tabular-nums">
              {formatRupiah(remainingAmount)}
            </p>
          </div>
          <span
            role="status"
            className={`shrink-0 inline-flex items-center px-3 py-1 rounded-full font-label text-xs font-medium whitespace-nowrap ${
              unpaidBills.length === 0
                ? 'bg-brand-tertiary text-brand-on-tertiary'
                : 'bg-brand-secondary text-brand-on-secondary'
            }`}
          >
            {unpaidBills.length === 0 ? 'Semua Lunas' : `${unpaidBills.length} Belum Lunas`}
          </span>
        </div>

        <div className="pt-3 border-t border-brand-outline-variant flex items-center justify-between gap-2 text-sm">
          <span className="font-body text-brand-on-surface-variant">
            Total tagihan bulanan:{' '}
            <strong className="text-brand-on-surface tabular-nums">{formatRupiah(totalBills)}</strong>
          </span>
          <span className="font-label text-xs font-medium text-brand-tertiary tabular-nums whitespace-nowrap">
            {paidCount}/{bills.length} Lunas
          </span>
        </div>
      </section>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter tagihan">
        {(
          [
            { id: 'all', label: 'Semua' },
            { id: 'unpaid', label: 'Belum Lunas' },
            { id: 'paid', label: 'Lunas' },
          ] as { id: BillFilter; label: string }[]
        ).map((c) => {
          const active = filter === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(c.id)}
              className={`shrink-0 px-3.5 py-2 rounded-full font-label text-xs font-medium transition-colors ${
                active
                  ? 'bg-brand-primary text-brand-on-primary'
                  : 'bg-brand-surface-lowest border border-brand-outline-variant text-brand-on-surface-variant hover:bg-brand-surface-low'
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Bills List */}
      <section className="flex flex-col gap-3">
        {visibleBills.length === 0 ? (
          <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-8 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[28px] text-brand-tertiary" aria-hidden="true">
              check_circle
            </span>
            <p className="font-title text-base font-semibold text-brand-on-surface">
              Tidak ada tagihan di daftar ini
            </p>
            <p className="font-body text-sm text-brand-on-surface-variant">
              Semua kewajiban bulan Desember sudah terpantau rapi.
            </p>
          </div>
        ) : (
          visibleBills.map((bill) => {
            const isPaid = bill.status === 'paid';
            return (
              <article
                key={bill.id}
                className="animate-card-in card-interactive bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={getAvatar(bill.actor)}
                      alt={bill.actor}
                      width={40}
                      height={40}
                      className="shrink-0 w-10 h-10 rounded-full object-cover object-top border border-brand-outline-variant"
                    />
                    <div className="min-w-0">
                      <h2 className="font-title text-base font-semibold text-brand-on-surface">
                        {bill.title}
                      </h2>
                      <p
                        className={`font-label text-xs ${
                          !isPaid && bill.urgencyLabel === 'Segera Bayar'
                            ? 'text-brand-secondary font-medium'
                            : 'text-brand-on-surface-variant'
                        }`}
                      >
                        {bill.dueLabel} · {bill.actor}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 whitespace-nowrap font-title text-base font-semibold text-brand-on-surface tabular-nums">
                    {formatRupiah(bill.amount)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full font-label text-xs font-medium ${
                      isPaid
                        ? 'bg-brand-tertiary text-brand-on-tertiary'
                        : 'bg-brand-secondary text-brand-on-secondary'
                    }`}
                  >
                    {bill.urgencyLabel}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(bill)}
                      aria-label={`Edit tagihan ${bill.title}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-surface-low text-brand-on-surface-variant hover:text-brand-primary hover:bg-brand-surface-container transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        edit
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBill(bill.id)}
                      aria-label={`Hapus tagihan ${bill.title}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-surface-low text-brand-on-surface-variant hover:text-brand-error hover:bg-brand-error-container/30 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                    {isPaid ? (
                      <span className="font-label text-xs font-medium text-brand-tertiary px-2">Selesai</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => markBillPaid(bill.id)}
                        className="px-4 py-2 min-h-[40px] rounded-full bg-brand-primary text-brand-on-primary font-label text-xs font-medium hover:opacity-90 active:scale-95 transition-transform"
                      >
                        Tandai Lunas
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      <button
        type="button"
        onClick={openCreateModal}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-95 transition-transform"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          add_circle
        </span>
        <span>Tambah Tagihan Rutin</span>
      </button>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bill-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          className="animate-backdrop-in fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
        >
          <div className="animate-sheet-up w-full max-w-md bg-brand-surface-lowest border border-brand-outline-variant rounded-xl p-6 shadow-lg flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <h2 id="bill-modal-title" className="font-title text-lg font-bold text-brand-on-surface">
                {editingBill ? 'Edit Tagihan Rutin' : 'Tambah Tagihan Rutin'}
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

            <form onSubmit={handleSaveBill} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="bill-title" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Nama Tagihan
                </label>
                <input
                  id="bill-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Listrik PLN / WiFi Rumah"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="bill-amount" className="font-label text-xs font-medium text-brand-on-surface-variant">
                    Nominal (Rp)
                  </label>
                  <input
                    id="bill-amount"
                    type="text"
                    inputMode="numeric"
                    required
                    value={amountStr}
                    onChange={(e) => setAmountStr(formatInputDigits(parseDigits(e.target.value)))}
                    placeholder="350.000"
                    className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="bill-due" className="font-label text-xs font-medium text-brand-on-surface-variant">
                    Jadwal / Jatuh Tempo
                  </label>
                  <input
                    id="bill-due"
                    type="text"
                    value={dueLabel}
                    onChange={(e) => setDueLabel(e.target.value)}
                    placeholder="Jatuh tempo tgl 10"
                    className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['Suami', 'Istri'] as Actor[]).map((a) => (
                  <label
                    key={a}
                    className={`flex items-center gap-2 p-2.5 rounded-md border transition-colors ${
                      actor === a
                        ? 'border-brand-primary bg-brand-surface-variant'
                        : 'border-brand-outline-variant bg-brand-surface-low'
                    }`}
                  >
                    <input
                      type="radio"
                      name="bill-actor"
                      checked={actor === a}
                      onChange={() => setActor(a)}
                      className="sr-only"
                    />
                    <img
                      src={getAvatar(a)}
                      alt={a}
                      width={28}
                      height={28}
                      className="w-7 h-7 rounded-full object-cover object-top"
                    />
                    <span className="font-label text-sm font-medium text-brand-on-surface">{a}</span>
                  </label>
                ))}
              </div>

              {editingBill && (
                <div className="flex flex-col gap-1">
                  <label htmlFor="bill-status" className="font-label text-xs font-medium text-brand-on-surface-variant">
                    Status Pembayaran
                  </label>
                  <select
                    id="bill-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'paid' | 'unpaid')}
                    className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                  >
                    <option value="unpaid">Belum Lunas</option>
                    <option value="paid">Lunas</option>
                  </select>
                </div>
              )}

              <div className="flex flex-col gap-2 mt-1">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-95 transition-transform"
                >
                  {editingBill ? 'Simpan Perubahan' : 'Simpan Tagihan'}
                </button>
                {editingBill && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteBill(editingBill.id);
                      setEditingBill(null);
                      setModalOpen(false);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-6 py-2.5 min-h-[44px] rounded-full bg-brand-surface-lowest text-brand-error border border-brand-outline-variant font-label text-sm font-medium hover:bg-brand-error-container/30 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      delete
                    </span>
                    <span>Hapus Tagihan</span>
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
