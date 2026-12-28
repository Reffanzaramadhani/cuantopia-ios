import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';

export function PinLockScreen() {
  const { currentAccount, unlockAppWithPin, logout } = useFinance();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockAppWithPin(pin)) {
      setPin('');
      setError('');
    } else {
      setError('PIN 6 digit salah. Coba lagi.');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen bg-brand-surface text-brand-on-surface flex items-center justify-center px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <div className="animate-sheet-up w-full max-w-sm bg-brand-surface-lowest border border-brand-outline-variant rounded-xl p-6 shadow-md flex flex-col items-center gap-5 text-center">
        <img
          src={currentAccount.avatar}
          alt={currentAccount.name}
          width={64}
          height={64}
          className="w-16 h-16 rounded-full object-cover object-top border-2 border-brand-primary"
        />
        <div className="flex flex-col gap-1">
          <h1 className="font-title text-lg font-bold text-brand-on-surface">Aplikasi Terkunci</h1>
          <p className="font-body text-sm text-brand-on-surface-variant">
            Masukkan PIN 6 digit untuk <strong>{currentAccount.name}</strong> ({currentAccount.role}).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-3">
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            autoFocus
            value={pin}
            onChange={(e) => {
              setError('');
              setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
            }}
            placeholder="••••••"
            aria-label="Masukkan PIN 6 digit"
            className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-4 py-3 font-mono text-lg tracking-[0.5em] text-center text-brand-on-surface"
          />

          {error && (
            <p role="alert" className="font-label text-xs font-medium text-brand-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-all"
          >
            Buka Kunci
          </button>
        </form>

        <button
          type="button"
          onClick={logout}
          className="font-label text-xs font-medium text-brand-on-surface-variant hover:text-brand-primary underline"
        >
          Ganti akun atau masuk dengan password
        </button>
      </div>
    </div>
  );
}
