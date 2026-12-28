import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah } from '../utils/format';

type BillFilter = 'all' | 'unpaid' | 'paid';

export function TagihanRutinPage() {
  const { bills, markBillPaid, getAvatar } = useFinance();
  const [filter, setFilter] = useState<BillFilter>('all');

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

                  {isPaid ? (
                    <span className="font-label text-xs font-medium text-brand-tertiary">Selesai</span>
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
              </article>
            );
          })
        )}
      </section>
    </>
  );
}
