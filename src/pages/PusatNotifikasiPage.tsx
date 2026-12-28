import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';

type NotifFilter = 'all' | 'unread' | 'alert';

export function PusatNotifikasiPage() {
  const { notifications, markNotifRead, getAvatar } = useFinance();
  const [filter, setFilter] = useState<NotifFilter>('all');

  const visible = notifications.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return n.unread;
    return n.kind === 'alert';
  });

  return (
    <>
      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter notifikasi">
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
            <button
              key={item.id}
              type="button"
              onClick={() => markNotifRead(item.id)}
              className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                item.unread
                  ? 'bg-brand-surface-low hover:bg-brand-surface-container'
                  : 'hover:bg-brand-surface-low'
              }`}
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
          ))}
        </section>
      )}
    </>
  );
}
