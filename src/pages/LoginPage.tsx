import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import type { Actor } from '../types';

export function LoginPage() {
  const { accounts, activeRole, settings, updateSettings, loginWithPassword, loginWithPin } = useFinance();
  const [selectedRole, setSelectedRole] = useState<Actor>(activeRole);
  const [authMode, setAuthMode] = useState<'password' | 'pin'>('password');
  const [username, setUsername] = useState(activeRole === 'Istri' ? 'nadia' : 'raka');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const selectedAccount = accounts[selectedRole];
  const isDark = settings.theme === 'dark';

  const handleSelectRole = (role: Actor) => {
    setSelectedRole(role);
    const firstWord = accounts[role].name.trim().split(/\s+/)[0]?.toLowerCase() || role.toLowerCase();
    setUsername(firstWord);
    setPassword('');
    setPin('');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result =
      authMode === 'password'
        ? loginWithPassword(selectedRole, password)
        : loginWithPin(selectedRole, pin);
    if (!result.ok) {
      setError(result.error ?? 'Gagal masuk. Periksa kembali kredensial kamu.');
    }
  };

  const fillDemo = () => {
    setError('');
    if (authMode === 'password') {
      setPassword(selectedAccount.password);
    } else {
      setPin(selectedAccount.pin);
    }
  };

  return (
    <div className="min-h-screen bg-brand-surface text-brand-on-surface font-body antialiased">
      <div className="animate-page-enter min-h-screen max-w-md mx-auto flex flex-col justify-between px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] gap-6 relative">
        {/* Theme toggle top-right */}
        <button
          type="button"
          onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
          aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
          className="absolute top-[calc(1rem+env(safe-area-inset-top))] right-4 inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-surface-lowest border border-brand-outline-variant text-brand-on-surface hover:bg-brand-surface-low active:scale-95 transition-transform"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {isDark ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        {/* Brand & Couple Hero */}
        <header className="flex flex-col items-center text-center gap-4 pt-6">
          <div className="flex items-center gap-2.5">
            <img
              src="./images/avatar_officer.jpg"
              alt="Logo CuanTopia"
              width={44}
              height={44}
              className="w-11 h-11 rounded-full object-cover border border-brand-primary shadow-sm"
            />
            <div className="flex flex-col items-start text-left">
              <span className="font-headline text-xl font-bold text-brand-primary leading-tight">
                CuanTopia
              </span>
              <span className="font-label text-xs text-brand-on-surface-variant">
                Keuangan Keluarga
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl font-extrabold text-brand-on-surface tracking-tight">
              Selamat Datang
            </h1>
            <p className="font-body text-sm text-brand-on-surface-variant">
              Atur gajian bulanan &amp; jatah harian bersama pasangan.
            </p>
          </div>
        </header>

        {/* Main Login Form Card */}
        <main className="flex-1 flex flex-col justify-center">
          <section className="animate-card-in bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-5">
            {/* Role Selector: Suami vs Istri */}
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-medium text-brand-on-surface-variant">
                Pilih Anggota Keluarga
              </span>
              <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Pilih Anggota Keluarga">
                {(['Suami', 'Istri'] as Actor[]).map((role) => {
                  const acc = accounts[role];
                  const firstName = acc.name.trim().split(/\s+/)[0] || role;
                  const isSelected = selectedRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectRole(role)}
                      className={`card-interactive flex items-center gap-2.5 p-2.5 rounded-md border text-left transition-all ${
                        isSelected
                          ? 'border-brand-primary bg-brand-surface-variant ring-1 ring-brand-primary/30'
                          : 'border-brand-outline-variant bg-brand-surface-low hover:bg-brand-surface-container'
                      }`}
                    >
                      <img
                        src={acc.avatar}
                        alt={role}
                        width={40}
                        height={40}
                        className={`shrink-0 w-10 h-10 rounded-full object-cover object-top bg-brand-surface-lowest border ${
                          role === 'Suami' ? 'border-brand-secondary' : 'border-brand-primary'
                        }`}
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-sm font-semibold text-brand-on-surface truncate">
                          {firstName}
                        </span>
                        <span
                          className={`font-label text-xs font-medium ${
                            role === 'Suami' ? 'text-brand-secondary' : 'text-brand-primary'
                          }`}
                        >
                          {role}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Username */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="login-username"
                  className="font-label text-xs font-medium text-brand-on-surface-variant"
                >
                  Username
                </label>
                <input
                  id="login-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3.5 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>

              {/* Password or PIN */}
              {authMode === 'password' ? (
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="font-label text-xs font-medium text-brand-on-surface-variant"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('pin');
                        setError('');
                      }}
                      className="font-label text-xs font-medium text-brand-primary hover:underline"
                    >
                      Pakai PIN 6 digit
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password"
                      className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low pl-3.5 pr-11 py-2.5 font-body text-sm text-brand-on-surface"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      className="absolute right-2 inline-flex items-center justify-center w-8 h-8 rounded-full text-brand-on-surface-variant hover:text-brand-on-surface"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-pin"
                      className="font-label text-xs font-medium text-brand-on-surface-variant"
                    >
                      PIN 6 Digit
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('password');
                        setError('');
                      }}
                      className="font-label text-xs font-medium text-brand-primary hover:underline"
                    >
                      Pakai Password
                    </button>
                  </div>
                  <input
                    id="login-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="••••••"
                    className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3.5 py-2.5 font-mono text-base tracking-[0.4em] text-center text-brand-on-surface"
                  />
                </div>
              )}

              {error && (
                <p role="alert" className="font-label text-xs font-medium text-brand-error">
                  {error}
                </p>
              )}

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-brand-outline accent-brand-primary"
                />
                <span className="font-body text-sm text-brand-on-surface-variant">
                  Ingat sesi di perangkat ini
                </span>
              </label>

              {/* Submit CTA */}
              <button
                type="submit"
                className="w-full mt-1 inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-[0.97] transition-all"
              >
                <span>Masuk</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>

              {/* Subtle Demo Fill Helper */}
              <div className="pt-2 border-t border-brand-outline-variant flex items-center justify-between gap-2 text-xs font-label text-brand-on-surface-variant">
                <span>
                  Default {selectedRole}:{' '}
                  <code className="font-mono text-brand-on-surface">
                    {authMode === 'password' ? selectedAccount.password : selectedAccount.pin}
                  </code>
                </span>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="shrink-0 font-medium text-brand-primary hover:underline"
                >
                  Isi otomatis
                </button>
              </div>
            </form>
          </section>
        </main>

        {/* Footer Note */}
        <footer className="text-center pb-2">
          <p className="font-label text-xs text-brand-on-surface-variant">
            Data keuangan tersinkron aman untuk Suami &amp; Istri.
          </p>
        </footer>
      </div>
    </div>
  );
}
