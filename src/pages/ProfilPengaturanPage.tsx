import React, { useEffect, useRef, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import type { Actor } from '../types';
import { formatInputDigits, parseDigits } from '../utils/format';
import { compressImageFile } from '../utils/image';

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex items-center shrink-0 w-11 h-6 rounded-full transition-colors ${
        checked ? 'bg-brand-primary' : 'bg-brand-outline-variant'
      }`}
    >
      <span
        className={`inline-block w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

type ActiveModal = null | 'profile' | 'password' | 'pin' | 'switch';

export function ProfilPengaturanPage() {
  const {
    activeRole,
    accounts,
    currentAccount,
    settings,
    updateSettings,
    updateAccountProfile,
    changeAccountPassword,
    changeAccountPin,
    loginWithPassword,
    logout,
    lockAppWithPin,
    exportBackupJson,
    resetDemoData,
    cloudConfig,
    isCloudConfigured,
    syncStatus,
    syncError,
    lastSyncedAt,
    syncNow,
    updateCloudConfig,
  } = useFinance();

  const [cloudUrlInput, setCloudUrlInput] = useState(cloudConfig.url);
  const [cloudKeyInput, setCloudKeyInput] = useState(cloudConfig.anonKey);
  const [cloudFamilyInput, setCloudFamilyInput] = useState(cloudConfig.familyId);
  const [showCloudForm, setShowCloudForm] = useState(!isCloudConfigured);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dailyLimitStr, setDailyLimitStr] = useState(formatInputDigits(settings.dailyLimit));
  const [dailyTargetStr, setDailyTargetStr] = useState(formatInputDigits(settings.dailyIncomeTarget));
  const [monthlySalaryStr, setMonthlySalaryStr] = useState(formatInputDigits(settings.monthlySalary));
  const [toastMsg, setToastMsg] = useState('');

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  // Edit profile form
  const [editName, setEditName] = useState(currentAccount.name);
  const [editTitle, setEditTitle] = useState(currentAccount.title);
  const [editEmail, setEditEmail] = useState(currentAccount.email);
  const [editPhone, setEditPhone] = useState(currentAccount.phone);

  // Edit password form
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState('');

  // Edit PIN form
  const [currPin, setCurrPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');

  // Quick switch account modal
  const partnerRole: Actor = activeRole === 'Suami' ? 'Istri' : 'Suami';
  const partnerAccount = accounts[partnerRole];
  const [switchPassword, setSwitchPassword] = useState('');
  const [switchError, setSwitchError] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(''), 2800);
  };

  useEffect(() => {
    setDailyLimitStr(formatInputDigits(settings.dailyLimit));
    setDailyTargetStr(formatInputDigits(settings.dailyIncomeTarget));
    setMonthlySalaryStr(formatInputDigits(settings.monthlySalary));
  }, [settings.dailyLimit, settings.dailyIncomeTarget, settings.monthlySalary]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeModal) setActiveModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 240);
      updateAccountProfile(activeRole, { avatar: dataUrl });
      showToast(`Foto profil ${activeRole} berhasil diperbarui!`);
    } catch {
      showToast('Gagal memproses foto. Gunakan file JPG/PNG.');
    } finally {
      e.target.value = '';
    }
  };

  const handleResetPhoto = () => {
    updateAccountProfile(activeRole, { avatar: currentAccount.defaultAvatar });
    showToast('Foto profil dikembalikan ke karakter awal.');
  };

  const openProfileModal = () => {
    setEditName(currentAccount.name);
    setEditTitle(currentAccount.title);
    setEditEmail(currentAccount.email);
    setEditPhone(currentAccount.phone);
    setActiveModal('profile');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    updateAccountProfile(activeRole, {
      name: editName.trim(),
      title: editTitle.trim() || currentAccount.title,
      email: editEmail.trim() || currentAccount.email,
      phone: editPhone.trim(),
    });
    setActiveModal(null);
    showToast(`Profil ${activeRole} berhasil diperbarui!`);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    if (newPass !== confirmPass) {
      setPassError('Konfirmasi password baru tidak cocok.');
      return;
    }
    const res = changeAccountPassword(activeRole, currPass, newPass);
    if (!res.ok) {
      setPassError(res.error ?? 'Gagal mengubah password.');
      return;
    }
    setCurrPass('');
    setNewPass('');
    setConfirmPass('');
    setActiveModal(null);
    showToast(`Password akun ${activeRole} berhasil diperbarui!`);
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    if (newPin !== confirmPin) {
      setPinError('Konfirmasi PIN baru tidak cocok.');
      return;
    }
    const res = changeAccountPin(activeRole, currPin, newPin);
    if (!res.ok) {
      setPinError(res.error ?? 'Gagal mengubah PIN.');
      return;
    }
    setCurrPin('');
    setNewPin('');
    setConfirmPin('');
    setActiveModal(null);
    showToast(`PIN 6 digit akun ${activeRole} berhasil diperbarui!`);
  };

  const handleSwitchAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setSwitchError('');
    const res = loginWithPassword(partnerRole, switchPassword);
    if (!res.ok) {
      setSwitchError(res.error ?? 'Password salah.');
      return;
    }
    setSwitchPassword('');
    setActiveModal(null);
    showToast(`Berhasil beralih ke akun ${partnerRole} (${partnerAccount.name})!`);
  };

  const handleSaveSettings = () => {
    const parsedLimit = parseDigits(dailyLimitStr);
    const parsedDailyTarget = parseDigits(dailyTargetStr);
    const parsedMonthly = parseDigits(monthlySalaryStr);
    updateSettings({
      ...(parsedLimit >= 10_000 ? { dailyLimit: parsedLimit } : {}),
      ...(parsedDailyTarget >= 10_000 ? { dailyIncomeTarget: parsedDailyTarget } : {}),
      ...(parsedMonthly >= 100_000 ? { monthlySalary: parsedMonthly } : {}),
    });
    showToast('Pengaturan pendapatan & preferensi berhasil disimpan!');
  };

  const handleExportJson = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cuantopia-backup-${activeRole.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Cadangan data keuangan (.json) berhasil diunduh!');
  };

  const isDaily = settings.incomeMode === 'daily';

  return (
    <>
      {toastMsg && (
        <div
          role="status"
          className="animate-toast-in p-3 rounded-md bg-brand-tertiary text-brand-on-tertiary text-center font-label text-xs font-medium shadow-sm"
        >
          {toastMsg}
        </div>
      )}

      {/* Active Account Hero Card */}
      <section className="animate-card-in bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative shrink-0">
              <img
                src={currentAccount.avatar}
                alt={`Foto profil ${currentAccount.name}`}
                width={64}
                height={64}
                className="w-16 h-16 rounded-full object-cover object-top border-2 border-brand-primary bg-brand-surface-low"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Ubah foto profil"
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-brand-primary text-brand-on-primary border-2 border-brand-surface-lowest inline-flex items-center justify-center hover:opacity-90 active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  photo_camera
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>

            <div className="flex flex-col min-w-0 gap-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-title text-lg font-bold text-brand-on-surface truncate">
                  {currentAccount.name}
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-medium ${
                    activeRole === 'Suami'
                      ? 'bg-brand-secondary text-brand-on-secondary'
                      : 'bg-brand-primary text-brand-on-primary'
                  }`}
                >
                  Akun {activeRole}
                </span>
              </div>
              <span className="font-label text-xs text-brand-on-surface-variant truncate">
                {currentAccount.title} · {currentAccount.email}
              </span>
              <span className="font-label text-xs text-brand-on-surface-variant tabular-nums">
                {currentAccount.phone}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={openProfileModal}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-full bg-brand-primary text-brand-on-primary font-label text-xs font-medium hover:opacity-90 active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              edit
            </span>
            <span>Edit Profil</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSwitchPassword('');
              setSwitchError('');
              setActiveModal('switch');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-full bg-brand-surface-low text-brand-primary border border-brand-outline-variant font-label text-xs font-medium hover:bg-brand-surface-container active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              switch_account
            </span>
            <span>Ganti ke {partnerRole}</span>
          </button>
        </div>

        {currentAccount.avatar !== currentAccount.defaultAvatar && (
          <button
            type="button"
            onClick={handleResetPhoto}
            className="self-start font-label text-xs text-brand-on-surface-variant hover:text-brand-primary underline"
          >
            Kembalikan foto ke karakter awal
          </button>
        )}
      </section>

      {/* Couple Team Overview */}
      <section className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-base font-bold text-brand-on-surface">Tim Cuan Keluarga</h2>
          <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-brand-tertiary text-brand-on-tertiary font-label text-xs font-medium">
            Sinkron Aktif
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {(['Suami', 'Istri'] as Actor[]).map((role) => {
            const acc = accounts[role];
            const isCurrent = activeRole === role;
            return (
              <div
                key={role}
                className={`p-3 rounded-md border flex flex-col items-center text-center gap-1 ${
                  isCurrent
                    ? 'bg-brand-surface-variant border-brand-primary'
                    : 'bg-brand-surface-low border-brand-outline-variant'
                }`}
              >
                <img
                  src={acc.avatar}
                  alt={`Profil ${role}`}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-full object-cover object-top border border-brand-outline-variant"
                />
                <span className="font-title text-sm font-semibold text-brand-on-surface truncate w-full">
                  {acc.name}
                </span>
                <span className="font-label text-[11px] text-brand-on-surface-variant">
                  {role} · {isCurrent ? 'Sedang login' : acc.title}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Account Security Section */}
      <section className="flex flex-col gap-3">
        <h2 className="font-title text-lg font-bold text-brand-on-surface">Keamanan Akun ({activeRole})</h2>

        <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg divide-y divide-brand-outline-variant shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => {
              setCurrPass('');
              setNewPass('');
              setConfirmPass('');
              setPassError('');
              setActiveModal('password');
            }}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-brand-surface-low transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="shrink-0 w-10 h-10 rounded-md bg-brand-surface-variant text-brand-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  key
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-sm font-semibold text-brand-on-surface">Edit Password</span>
                <span className="font-body text-xs text-brand-on-surface-variant">
                  Ubah kata sandi login akun {activeRole}
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-[20px] text-brand-on-surface-variant" aria-hidden="true">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCurrPin('');
              setNewPin('');
              setConfirmPin('');
              setPinError('');
              setActiveModal('pin');
            }}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-brand-surface-low transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="shrink-0 w-10 h-10 rounded-md bg-brand-surface-container text-brand-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  pin
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-sm font-semibold text-brand-on-surface">Edit PIN 6 Digit</span>
                <span className="font-body text-xs text-brand-on-surface-variant">
                  PIN untuk login cepat &amp; buka kunci aplikasi
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-[20px] text-brand-on-surface-variant" aria-hidden="true">
              chevron_right
            </span>
          </button>

          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="shrink-0 w-10 h-10 rounded-md bg-brand-surface-container text-brand-tertiary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  lock
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-sm font-semibold text-brand-on-surface">
                  Kunci PIN Keluarga
                </span>
                <span className="font-body text-xs text-brand-on-surface-variant">
                  Aktifkan layar kunci PIN 6 digit
                </span>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.pinLock}
              onChange={(v) => updateSettings({ pinLock: v })}
              label="Kunci PIN Keluarga"
            />
          </div>

          {settings.pinLock && (
            <div className="p-3 bg-brand-surface-low flex items-center justify-between gap-3">
              <span className="font-label text-xs text-brand-on-surface-variant">
                Uji kunci PIN akun {activeRole} sekarang
              </span>
              <button
                type="button"
                onClick={lockAppWithPin}
                className="px-3.5 py-1.5 rounded-full bg-brand-primary text-brand-on-primary font-label text-xs font-medium hover:opacity-90"
              >
                Kunci Sekarang
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Income Mode & Daily Allowance Settings */}
      <section className="flex flex-col gap-3">
        <h2 className="font-title text-lg font-bold text-brand-on-surface">Skema Pendapatan &amp; Jatah</h2>

        <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-brand-on-surface-variant">
              Jenis Pendapatan Utama
            </span>
            <div className="grid grid-cols-2 p-1 rounded-full bg-brand-surface-container">
              <button
                type="button"
                onClick={() => updateSettings({ incomeMode: 'daily' })}
                className={`py-2 px-3 rounded-full font-label text-xs font-medium transition-all ${
                  isDaily
                    ? 'bg-brand-primary text-brand-on-primary shadow-sm'
                    : 'text-brand-on-surface-variant'
                }`}
              >
                Per Hari
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ incomeMode: 'monthly' })}
                className={`py-2 px-3 rounded-full font-label text-xs font-medium transition-all ${
                  !isDaily
                    ? 'bg-brand-primary text-brand-on-primary shadow-sm'
                    : 'text-brand-on-surface-variant'
                }`}
              >
                Bulanan
              </button>
            </div>
          </div>

          {isDaily ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="daily-target" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Target Pendapatan Harian (Rp)
                </label>
                <input
                  id="daily-target"
                  type="text"
                  inputMode="numeric"
                  value={dailyTargetStr}
                  onChange={(e) => setDailyTargetStr(formatInputDigits(parseDigits(e.target.value)))}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="work-days" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Hari Kerja per Bulan
                </label>
                <select
                  id="work-days"
                  value={settings.workDaysPerMonth}
                  onChange={(e) => updateSettings({ workDaysPerMonth: Number(e.target.value) })}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                >
                  {[20, 22, 24, 26, 28, 30].map((d) => (
                    <option key={d} value={d}>
                      {d} hari kerja
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="monthly-salary" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Gaji Bulanan (Rp)
                </label>
                <input
                  id="monthly-salary"
                  type="text"
                  inputMode="numeric"
                  value={monthlySalaryStr}
                  onChange={(e) => setMonthlySalaryStr(formatInputDigits(parseDigits(e.target.value)))}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="payday-date" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Tanggal Gajian Bulanan
                </label>
                <select
                  id="payday-date"
                  value={settings.paydayDate}
                  onChange={(e) => updateSettings({ paydayDate: Number(e.target.value) })}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                >
                  <option value={25}>Setiap Tanggal 25</option>
                  <option value={28}>Setiap Tanggal 28</option>
                  <option value={1}>Setiap Tanggal 1</option>
                  <option value={5}>Setiap Tanggal 5</option>
                </select>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label htmlFor="daily-limit" className="font-label text-xs font-medium text-brand-on-surface-variant">
              Batas Jatah Belanja Harian (Rp)
            </label>
            <input
              id="daily-limit"
              type="text"
              inputMode="numeric"
              value={dailyLimitStr}
              onChange={(e) => setDailyLimitStr(formatInputDigits(parseDigits(e.target.value)))}
              className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex flex-col">
              <span className="font-title text-sm font-semibold text-brand-on-surface">
                Bagi Pos Otomatis
              </span>
              <span className="font-body text-xs text-brand-on-surface-variant">
                Langsung pisahkan 4 pos saat pendapatan masuk
              </span>
            </div>
            <ToggleSwitch
              checked={settings.autoSplit}
              onChange={(v) => updateSettings({ autoSplit: v })}
              label="Bagi Pos Otomatis"
            />
          </div>
        </div>
      </section>

      {/* Preferences & Data */}
      <section className="flex flex-col gap-3">
        <h2 className="font-title text-lg font-bold text-brand-on-surface">Preferensi &amp; Data</h2>

        <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg divide-y divide-brand-outline-variant shadow-sm overflow-hidden">
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="shrink-0 w-10 h-10 rounded-md bg-brand-surface-variant text-brand-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  alarm
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-sm font-semibold text-brand-on-surface">
                  Pengingat Catat Harian
                </span>
                <span className="font-body text-xs text-brand-on-surface-variant">Setiap pukul 20:00 WIB</span>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.dailyReminder}
              onChange={(v) => updateSettings({ dailyReminder: v })}
              label="Pengingat Catat Harian"
            />
          </div>

          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="shrink-0 w-10 h-10 rounded-md bg-brand-surface-container text-brand-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  warning
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-sm font-semibold text-brand-on-surface">
                  Peringatan Jatah Menipis
                </span>
                <span className="font-body text-xs text-brand-on-surface-variant">
                  Saat sisa harian di bawah 20%
                </span>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.lowBudgetAlert}
              onChange={(v) => updateSettings({ lowBudgetAlert: v })}
              label="Peringatan Jatah Menipis"
            />
          </div>

          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="shrink-0 w-10 h-10 rounded-md bg-brand-surface-variant text-brand-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  dark_mode
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-sm font-semibold text-brand-on-surface">Mode Gelap</span>
                <span className="font-body text-xs text-brand-on-surface-variant">
                  Tampilan nyaman untuk malam hari
                </span>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.theme === 'dark'}
              onChange={(v) => updateSettings({ theme: v ? 'dark' : 'light' })}
              label="Mode Gelap"
            />
          </div>

          <button
            type="button"
            onClick={handleExportJson}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-brand-surface-low transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="shrink-0 w-10 h-10 rounded-md bg-brand-surface-container text-brand-tertiary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  download
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-sm font-semibold text-brand-on-surface">
                  Ekspor Cadangan Data (.JSON)
                </span>
                <span className="font-body text-xs text-brand-on-surface-variant">
                  Simpan transaksi, target, dan tagihan ke perangkat
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-[20px] text-brand-on-surface-variant" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>
      </section>

      {/* Sinkronisasi Cloud (Supabase) */}
      <section aria-label="Sinkronisasi Cloud" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="font-title text-sm font-bold text-brand-on-surface">
            Sinkronisasi Cloud (Supabase)
          </h2>
          <span
            className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-medium ${
              syncStatus === 'synced'
                ? 'bg-brand-tertiary-container text-brand-on-tertiary-container'
                : syncStatus === 'syncing' || syncStatus === 'connecting'
                  ? 'bg-brand-primary-container text-brand-on-primary-container'
                  : syncStatus === 'error'
                    ? 'bg-brand-error-container text-brand-on-error-container'
                    : 'bg-brand-surface-container text-brand-on-surface-variant'
            }`}
          >
            {syncStatus === 'synced'
              ? 'Tersinkron'
              : syncStatus === 'syncing' || syncStatus === 'connecting'
                ? 'Menyinkronkan...'
                : syncStatus === 'offline'
                  ? 'Offline'
                  : syncStatus === 'error'
                    ? 'Gagal Sinkron'
                    : 'Belum Terhubung'}
          </span>
        </div>

        <div className="bg-brand-surface-lowest border border-brand-outline-variant rounded-lg p-4 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col min-w-0">
              <span className="font-title text-sm font-semibold text-brand-on-surface">
                Kode Keluarga: <span className="font-mono text-brand-primary">{cloudConfig.familyId}</span>
              </span>
              <span className="font-body text-xs text-brand-on-surface-variant">
                {lastSyncedAt
                  ? `Terakhir sinkron: ${new Date(lastSyncedAt).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}`
                  : isCloudConfigured
                    ? 'Terhubung ke Supabase real-time antar perangkat'
                    : 'Hubungkan URL & Anon Key Supabase agar data sinkron di semua HP'}
              </span>
              {syncError && (
                <span role="alert" className="font-body text-xs text-brand-error mt-1">
                  {syncError}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {isCloudConfigured && (
              <button
                type="button"
                onClick={async () => {
                  await syncNow();
                  showToast('Sinkronisasi cloud selesai.');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-xs font-medium hover:opacity-90 active:scale-[0.98] transition-all"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  sync
                </span>
                <span>Sinkronkan Sekarang</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowCloudForm((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-brand-surface-low text-brand-on-surface border border-brand-outline-variant font-label text-xs font-medium hover:bg-brand-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                tune
              </span>
              <span>{showCloudForm ? 'Tutup Pengaturan Cloud' : 'Atur Koneksi Cloud'}</span>
            </button>
          </div>

          {showCloudForm && (
            <div className="pt-2 border-t border-brand-outline-variant flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Kode Keluarga (harus sama di HP Suami &amp; Istri)
                </span>
                <input
                  type="text"
                  value={cloudFamilyInput}
                  onChange={(e) => setCloudFamilyInput(e.target.value)}
                  placeholder="keluarga-utama"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-mono text-xs text-brand-on-surface"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Supabase Project URL
                </span>
                <input
                  type="url"
                  value={cloudUrlInput}
                  onChange={(e) => setCloudUrlInput(e.target.value)}
                  placeholder="https://xxxxx.supabase.co"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-mono text-xs text-brand-on-surface"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Supabase Anon / Publishable Key
                </span>
                <input
                  type="password"
                  value={cloudKeyInput}
                  onChange={(e) => setCloudKeyInput(e.target.value)}
                  placeholder="eyJ... atau sb_publishable_..."
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-mono text-xs text-brand-on-surface"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  updateCloudConfig({
                    url: cloudUrlInput,
                    anonKey: cloudKeyInput,
                    familyId: cloudFamilyInput,
                  });
                  setShowCloudForm(false);
                  showToast('Pengaturan Supabase disimpan. Menyinkronkan...');
                }}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-xs font-medium hover:opacity-90"
              >
                Simpan &amp; Hubungkan Cloud
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Actions */}
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={handleSaveSettings}
          className="w-full inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium shadow-sm hover:opacity-90 active:scale-[0.97] transition-all"
        >
          Simpan Pengaturan
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full bg-brand-surface-lowest text-brand-error border border-brand-outline-variant font-label text-xs font-medium hover:bg-brand-surface-low"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              logout
            </span>
            <span>Keluar Akun</span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetDemoData();
              showToast('Data dikembalikan ke pengaturan awal.');
            }}
            className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-full bg-brand-surface-lowest text-brand-on-surface-variant border border-brand-outline-variant font-label text-xs font-medium hover:bg-brand-surface-low"
          >
            Reset Data Awal
          </button>
        </div>
      </div>

      {/* Modal 1: Edit Profil */}
      {activeModal === 'profile' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-profile-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
          className="animate-backdrop-in fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
        >
          <div className="animate-sheet-up w-full max-w-md bg-brand-surface-lowest border border-brand-outline-variant rounded-xl p-6 shadow-lg flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <h2 id="modal-profile-title" className="font-title text-lg font-bold text-brand-on-surface">
                Edit Profil ({activeRole})
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-surface-low text-brand-on-surface hover:bg-brand-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleSaveProfile} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="edit-name" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Nama Lengkap
                </label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="edit-title" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Peran di Keluarga
                </label>
                <input
                  id="edit-title"
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Contoh: Pencari Nafkah / Manajer Pos"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="edit-email" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Email Akun
                </label>
                <input
                  id="edit-email"
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="edit-phone" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Nomor HP / WhatsApp
                </label>
                <input
                  id="edit-phone"
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface tabular-nums"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-1 inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium hover:opacity-90 active:scale-[0.97] transition-all"
              >
                Simpan Perubahan Profil
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Edit Password */}
      {activeModal === 'password' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-pass-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
          className="animate-backdrop-in fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
        >
          <div className="animate-sheet-up w-full max-w-md bg-brand-surface-lowest border border-brand-outline-variant rounded-xl p-6 shadow-lg flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <h2 id="modal-pass-title" className="font-title text-lg font-bold text-brand-on-surface">
                Edit Password ({activeRole})
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-surface-low text-brand-on-surface hover:bg-brand-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleSavePassword} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="curr-pass" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Password Saat Ini
                </label>
                <input
                  id="curr-pass"
                  type="password"
                  required
                  value={currPass}
                  onChange={(e) => setCurrPass(e.target.value)}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="new-pass" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Password Baru (min. 6 karakter)
                </label>
                <input
                  id="new-pass"
                  type="password"
                  required
                  minLength={6}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="confirm-pass" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Konfirmasi Password Baru
                </label>
                <input
                  id="confirm-pass"
                  type="password"
                  required
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>

              {passError && (
                <p role="alert" className="font-label text-xs font-medium text-brand-error">
                  {passError}
                </p>
              )}

              <button
                type="submit"
                className="w-full mt-1 inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium hover:opacity-90 active:scale-[0.97] transition-all"
              >
                Simpan Password Baru
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Edit PIN 6 Digit */}
      {activeModal === 'pin' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-pin-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
          className="animate-backdrop-in fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
        >
          <div className="animate-sheet-up w-full max-w-md bg-brand-surface-lowest border border-brand-outline-variant rounded-xl p-6 shadow-lg flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <h2 id="modal-pin-title" className="font-title text-lg font-bold text-brand-on-surface">
                Edit PIN 6 Digit ({activeRole})
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-surface-low text-brand-on-surface hover:bg-brand-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleSavePin} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="curr-pin" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  PIN Saat Ini
                </label>
                <input
                  id="curr-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={currPin}
                  onChange={(e) => setCurrPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••••"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-mono text-base tracking-[0.35em] text-brand-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="new-pin" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  PIN Baru (6 digit angka)
                </label>
                <input
                  id="new-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••••"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-mono text-base tracking-[0.35em] text-brand-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="confirm-pin" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Konfirmasi PIN Baru
                </label>
                <input
                  id="confirm-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••••"
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-mono text-base tracking-[0.35em] text-brand-on-surface"
                />
              </div>

              {pinError && (
                <p role="alert" className="font-label text-xs font-medium text-brand-error">
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                className="w-full mt-1 inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium hover:opacity-90 active:scale-[0.97] transition-all"
              >
                Simpan PIN Baru
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: Quick Switch Account */}
      {activeModal === 'switch' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-switch-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
          className="animate-backdrop-in fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
        >
          <div className="animate-sheet-up w-full max-w-md bg-brand-surface-lowest border border-brand-outline-variant rounded-xl p-6 shadow-lg flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <h2 id="modal-switch-title" className="font-title text-lg font-bold text-brand-on-surface">
                Ganti ke Akun {partnerRole}
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-surface-low text-brand-on-surface hover:bg-brand-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-brand-surface-low border border-brand-outline-variant">
              <img
                src={partnerAccount.avatar}
                alt={partnerAccount.name}
                width={44}
                height={44}
                className="w-11 h-11 rounded-full object-cover object-top border border-brand-primary"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-title text-sm font-semibold text-brand-on-surface truncate">
                  {partnerAccount.name}
                </span>
                <span className="font-label text-xs text-brand-on-surface-variant truncate">
                  {partnerAccount.email}
                </span>
              </div>
            </div>

            <form onSubmit={handleSwitchAccount} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="switch-pass" className="font-label text-xs font-medium text-brand-on-surface-variant">
                  Password Akun {partnerRole}
                </label>
                <input
                  id="switch-pass"
                  type="password"
                  required
                  value={switchPassword}
                  onChange={(e) => setSwitchPassword(e.target.value)}
                  placeholder={`Password ${partnerRole}`}
                  className="w-full rounded-md border border-brand-outline-variant bg-brand-surface-low px-3 py-2.5 font-body text-sm text-brand-on-surface"
                />
              </div>

              {switchError && (
                <p role="alert" className="font-label text-xs font-medium text-brand-error">
                  {switchError}
                </p>
              )}

              <div className="flex items-center justify-between text-xs font-label text-brand-on-surface-variant">
                <span>
                  Default: <code className="font-mono text-brand-on-surface">{partnerAccount.password}</code>
                </span>
                <button
                  type="button"
                  onClick={() => setSwitchPassword(partnerAccount.password)}
                  className="text-brand-primary font-medium hover:underline"
                >
                  Isi otomatis
                </button>
              </div>

              <button
                type="submit"
                className="w-full mt-1 inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-brand-primary text-brand-on-primary font-label text-sm font-medium hover:opacity-90 active:scale-[0.97] transition-all"
              >
                Masuk sebagai {partnerAccount.name}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
