import React from 'react';
import { useFinance } from '../context/FinanceContext';
import type { PageId } from '../types';

interface AppShellProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  subHeader?: {
    title: string;
    subtitle?: string;
    backTo: PageId;
    backLabel: string;
    rightAction?: React.ReactNode;
  };
  children: React.ReactNode;
}

const BOTTOM_TABS: { id: PageId; label: string; icon: string }[] = [
  { id: 'beranda', label: 'Beranda', icon: 'home' },
  { id: 'pos-gaji', label: 'Pos Gaji', icon: 'pie_chart' },
  { id: 'harian', label: 'Harian', icon: 'receipt_long' },
  { id: 'target', label: 'Target', icon: 'savings' },
  { id: 'profil', label: 'Profil', icon: 'person' },
];

const SIDEBAR_EXTRA: { id: PageId; label: string; icon: string }[] = [
  { id: 'tagihan', label: 'Tagihan Rutin', icon: 'event_repeat' },
  { id: 'laporan', label: 'Laporan 6 Bulan', icon: 'bar_chart' },
  { id: 'simulasi', label: 'Simulasi Gajian', icon: 'calculate' },
  { id: 'notifikasi', label: 'Pusat Notifikasi', icon: 'notifications' },
];

function getHighlightedTab(page: PageId): PageId {
  if (page === 'tagihan' || page === 'laporan' || page === 'notifikasi') return 'beranda';
  if (page === 'simulasi') return 'pos-gaji';
  return page;
}

export function AppShell({ activePage, onNavigate, subHeader, children }: AppShellProps) {
  const { activeRole, currentAccount, settings, unreadNotifCount, unpaidBillsCount, updateSettings, logout } = useFinance();
  const highlightedTab = getHighlightedTab(activePage);
  const isDark = settings.theme === 'dark';

  return (
    <div className="min-h-screen bg-brand-surface text-brand-on-surface md:flex">
      {/* Desktop / Tablet Sidebar */}
      <aside
        aria-label="Navigasi desktop"
        className="hidden md:flex md:w-64 lg:w-72 md:flex-col md:fixed md:inset-y-0 md:left-0 bg-brand-surface-lowest border-r border-brand-outline-variant p-5 justify-between z-30"
      >
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="flex items-center gap-3 text-left rounded-md p-1 hover:bg-brand-surface-low transition-colors"
          >
            <img
              src={currentAccount.avatar}
              alt={`Avatar ${currentAccount.name}`}
              width={44}
              height={44}
              className="w-11 h-11 rounded-full object-cover object-top border border-brand-primary shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-display text-lg font-extrabold text-brand-primary leading-tight">
                CuanTopia
              </span>
              <span className="font-label text-xs text-brand-on-surface-variant truncate">
                {activeRole} · {currentAccount.name}
              </span>
            </div>
          </button>

          <nav aria-label="Menu utama" className="flex flex-col gap-1">
            <span className="px-3 pb-1 font-label text-xs font-medium text-brand-on-surface-variant uppercase tracking-wider">
              Utama
            </span>
            {BOTTOM_TABS.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md font-label text-sm transition-colors ${
                    active
                      ? 'bg-brand-primary text-brand-on-primary font-medium shadow-sm'
                      : 'text-brand-on-surface-variant hover:bg-brand-surface-low hover:text-brand-on-surface'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}

            <span className="px-3 pt-4 pb-1 font-label text-xs font-medium text-brand-on-surface-variant uppercase tracking-wider">
              Alat &amp; Laporan
            </span>
            {SIDEBAR_EXTRA.map((item) => {
              const active = activePage === item.id;
              const badge =
                item.id === 'notifikasi' && unreadNotifCount > 0
                  ? unreadNotifCount
                  : item.id === 'tagihan' && unpaidBillsCount > 0
                    ? unpaidBillsCount
                    : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-md font-label text-sm transition-colors ${
                    active
                      ? 'bg-brand-primary text-brand-on-primary font-medium shadow-sm'
                      : 'text-brand-on-surface-variant hover:bg-brand-surface-low hover:text-brand-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium tabular-nums ${
                        active
                          ? 'bg-brand-on-primary text-brand-primary'
                          : 'bg-brand-secondary text-brand-on-secondary'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
            className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-md border border-brand-outline-variant bg-brand-surface-low text-brand-on-surface font-label text-sm hover:bg-brand-surface-container transition-colors"
          >
            <span className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
              <span>{isDark ? 'Mode Terang' : 'Mode Gelap'}</span>
            </span>
            <span className="text-xs text-brand-on-surface-variant">{isDark ? 'Aktif' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={logout}
            className="flex items-center justify-center gap-2 px-3 py-2 rounded-md border border-brand-outline-variant bg-brand-surface-lowest text-brand-error font-label text-xs font-medium hover:bg-brand-surface-low transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              logout
            </span>
            <span>Ganti Akun / Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 md:pl-64 lg:pl-72 flex flex-col min-h-screen">
        <div className="w-full max-w-md md:max-w-3xl mx-auto flex flex-col flex-1">
          {/* Sticky Top Header */}
          {subHeader ? (
            <header className="sticky top-0 z-20 bg-brand-surface border-b border-brand-outline-variant px-4 md:px-6 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => onNavigate(subHeader.backTo)}
                  aria-label={subHeader.backLabel}
                  className="shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-full bg-brand-surface-lowest border border-brand-outline-variant text-brand-on-surface hover:bg-brand-surface-low active:scale-95 transition-transform"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_back
                  </span>
                </button>
                <div className="flex flex-col min-w-0">
                  <h1 className="font-title text-lg font-bold text-brand-on-surface truncate">
                    {subHeader.title}
                  </h1>
                  {subHeader.subtitle && (
                    <span className="font-label text-xs text-brand-on-surface-variant truncate">
                      {subHeader.subtitle}
                    </span>
                  )}
                </div>
              </div>
              {subHeader.rightAction}
            </header>
          ) : (
            <header className="sticky top-0 z-20 bg-brand-surface border-b border-brand-outline-variant px-4 md:px-6 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => onNavigate('profil')}
                  aria-label="Buka profil akun aktif"
                  className="md:hidden shrink-0 rounded-full"
                >
                  <img
                    src={currentAccount.avatar}
                    alt={`Avatar ${currentAccount.name}`}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover object-top border border-brand-primary"
                  />
                </button>
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-xs font-medium text-brand-on-surface-variant">
                    CuanTopia · Akun {activeRole}
                  </span>
                  <h1 className="font-title text-base font-semibold text-brand-on-surface truncate">
                    Halo, {currentAccount.name}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
                  aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
                  className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-brand-surface-lowest text-brand-on-surface border border-brand-outline-variant hover:bg-brand-surface-low active:scale-95 transition-transform"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {isDark ? 'light_mode' : 'dark_mode'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('notifikasi')}
                  aria-label={`Notifikasi${unreadNotifCount > 0 ? ` (${unreadNotifCount} belum dibaca)` : ''}`}
                  className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-brand-surface-lowest text-brand-on-surface border border-brand-outline-variant hover:bg-brand-surface-low active:scale-95 transition-transform"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    notifications
                  </span>
                  {unreadNotifCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-brand-secondary ring-2 ring-brand-surface-lowest"
                    />
                  )}
                </button>
              </div>
            </header>
          )}

          {/* Main Content */}
          <main
            key={activePage}
            className="animate-page-enter flex-1 px-4 md:px-6 py-4 md:py-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-10 flex flex-col gap-6"
          >
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi utama"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto bg-brand-surface-lowest border-t border-brand-outline-variant px-1 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] grid grid-cols-5 gap-1"
      >
        {BOTTOM_TABS.map((tab) => {
          const active = highlightedTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] rounded-sm transition-colors ${
                active
                  ? 'text-brand-primary font-medium'
                  : 'text-brand-on-surface-variant hover:text-brand-primary'
              }`}
            >
              <span
                className="material-symbols-outlined text-[22px]"
                style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                {tab.icon}
              </span>
              <span className="font-label text-[11px] leading-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
