import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';

type NotifFilter = 'all' | 'unread' | 'alert';

export function PusatNotifikasiPage() {
  const { notifications, markNotifRead, deleteNotif, clearAllNotifs, getAvatar } = useFinance();
  const [filter, setFilter] = useState<NotifFilter>('all');

  const visible = notifications.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return n.unread;
    return n.kind === 'alert';
  });

  return (
    <>
      <div className="flex items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2 overflow-x-auto" role="group" aria-label="Filter notifikasi">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'unread', label: 'Belum Dibaca' },
              { id: 'alert', label: 'Peringatan' },
            ] as { id: NotifFilter; label: string }[]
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
        {notifications.length > 0 && (
          <button
            type="button"
            onClick={clearAllNotifs}
            className="shrink-0 font-label text-xs font-medium text-brand-error hover:underline px-2 py-2"
          >
            Hapus Semua
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <section className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-8 text-center flex flex-col items-center gap-2">
          <span className="material-symbols-outlined text-[28px] text-brand-primary" aria-hidden="true">
            notifications_off
          </span>
          <p className="font-title text-base font-semibold text-brand-on-surface">
            Tidak ada notifikasi di kategori ini
          </p>
          <p className="font-body text-sm text-brand-on-surface-variant">
            Semua pemberitahuan sudah dibaca.
          </p>
        </section>
      ) : (
        <section className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg divide-y divide-brand-outline-variant shadow-sm overflow-hidden">
          {visible.map((item) => (
            <div
              key={item.id}
              className={`flex items-start gap-2 pr-2 transition-colors ${
                item.unread
                  ? 'bg-brand-surface-low hover:bg-brand-surface-container'
                  : 'hover:bg-brand-surface-low'
              }`}
            >
              <button
                type="button"
                onClick={() => markNotifRead(item.id)}
                className="flex-1 min-w-0 text-left p-4 flex items-start gap-3"
              >
                {item.avatar ? (
                  <img
                    src={getAvatar(item.avatar)}
                    alt={item.avatar}
                    width={40}
                    height={40}
                    className="shrink-0 w-10 h-10 rounded-full object-cover object-top border border-brand-outline-variant"
                  />
                ) : (
                  <span
                    className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                      item.kind === 'alert'
                        ? 'bg-brand-secondary text-brand-on-secondary'
                        : 'bg-brand-surface-variant text-brand-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {item.icon ?? 'notifications'}
                    </span>
                  </span>
                )}

                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-sm font-semibold text-brand-on-surface">
                      {item.title}
                    </span>
                    {item.unread && (
                      <span
                        className="w-2.5 h-2.5 rounded-full bg-brand-primary shrink-0"
                        aria-label="Belum dibaca"
                      />
                    )}
                  </div>
                  <p className="font-body text-sm text-brand-on-surface-variant">{item.body}</p>
                  <span
                    className={`font-label text-xs ${
                      item.kind === 'alert' ? 'text-brand-secondary font-medium' : 'text-brand-on-surface-variant'
                    }`}
                  >
                    {item.timeLabel}
                  </span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => deleteNotif(item.id)}
                aria-label={`Hapus notifikasi ${item.title}`}
                className="shrink-0 mt-3 inline-flex items-center justify-center w-9 h-9 rounded-full text-brand-on-surface-variant hover:text-brand-error hover:bg-brand-error-container/30 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  delete
                </span>
              </button>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
