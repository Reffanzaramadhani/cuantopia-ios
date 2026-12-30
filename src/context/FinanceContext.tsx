import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  Actor,
  BillItem,
  BudgetAllocation,
  FamilySettings,
  IncomeMode,
  NotificationItem,
  SavingsGoal,
  Transaction,
  TxCategory,
  UserAccount,
} from '../types';
import {
  createCloudClient,
  isCloudConfigValid,
  loadCloudConfig,
  pullFamilyState,
  pushFamilyState,
  saveCloudConfig,
  subscribeFamilyState,
  type CloudConfig,
  type SharedFamilyState,
  type SyncStatus,
} from '../utils/supabaseSync';

const STORAGE_KEY = 'cuantopia_state_v3';

interface StoredState {
  activeRole: Actor;
  isAuthenticated: boolean;
  isPinLocked: boolean;
  accounts: Record<Actor, UserAccount>;
  settings: FamilySettings;
  transactions: Transaction[];
  allocations: BudgetAllocation[];
  goals: SavingsGoal[];
  bills: BillItem[];
  notifications: NotificationItem[];
}

const DEFAULT_ACCOUNTS: Record<Actor, UserAccount> = {
  Suami: {
    role: 'Suami',
    name: 'Raka Pratama',
    title: 'Pencari Nafkah',
    email: 'raka@cuantopia.id',
    phone: '0812-3456-7890',
    avatar: './images/avatar_suami.jpg',
    defaultAvatar: './images/avatar_suami.jpg',
    password: 'suami123',
    pin: '123456',
  },
  Istri: {
    role: 'Istri',
    name: 'Nadia Putri',
    title: 'Manajer Pos',
    email: 'nadia@cuantopia.id',
    phone: '0812-9876-5432',
    avatar: './images/avatar_istri.jpg',
    defaultAvatar: './images/avatar_istri.jpg',
    password: 'istri123',
    pin: '654321',
  },
};

const DEFAULT_STATE: StoredState = {
  activeRole: 'Suami',
  isAuthenticated: true,
  isPinLocked: false,
  accounts: DEFAULT_ACCOUNTS,
  settings: {
    husbandName: 'Raka Pratama',
    wifeName: 'Nadia Putri',
    incomeMode: 'daily',
    dailyIncomeTarget: 350_000,
    workDaysPerMonth: 26,
    paydayDate: 25,
    dailyLimit: 220_000,
    monthlySalary: 8_500_000,
    husbandSalary: 5_000_000,
    wifeSalary: 3_500_000,
    autoSplit: true,
    dailyReminder: true,
    lowBudgetAlert: true,
    pinLock: false,
    theme: 'light',
  },
  transactions: [
    {
      id: 'tx-1',
      title: 'Pendapatan Harian · Freelance',
      actor: 'Suami',
      category: 'income-daily',
      amount: 350_000,
      timeLabel: '09:30',
      group: 'today',
      subtitleTag: 'Harian',
      icon: 'work',
    },
    {
      id: 'tx-2',
      title: 'Kopi & Sarapan',
      actor: 'Istri',
      category: 'expense',
      amount: 45_000,
      timeLabel: '08:15',
      group: 'today',
      subtitleTag: 'Jatah Harian',
      icon: 'local_cafe',
    },
    {
      id: 'tx-3',
      title: 'Transportasi MRT',
      actor: 'Suami',
      category: 'expense',
      amount: 30_000,
      timeLabel: '07:40',
      group: 'today',
      subtitleTag: 'Jatah Harian',
      icon: 'directions_subway',
    },
    {
      id: 'tx-4',
      title: 'Order #42 Online',
      actor: 'Suami',
      category: 'income-daily',
      amount: 480_000,
      timeLabel: '27 Des',
      group: 'earlier',
      subtitleTag: 'Harian',
      icon: 'storefront',
    },
    {
      id: 'tx-5',
      title: 'Makan Malam Tim',
      actor: 'Istri',
      category: 'expense',
      amount: 135_000,
      timeLabel: '27 Des',
      group: 'earlier',
      subtitleTag: 'Hiburan',
      icon: 'restaurant',
    },
    {
      id: 'tx-6',
      title: 'Gaji PT Maju Jaya',
      actor: 'Suami',
      category: 'salary',
      amount: 8_500_000,
      timeLabel: '25 Des',
      group: 'earlier',
      subtitleTag: 'Gaji Tetap',
      icon: 'payments',
    },
  ],
  allocations: [
    {
      id: 'pos-pokok',
      name: 'Kebutuhan Pokok',
      district: 'Distrik Pusat',
      description: 'Kost, Tagihan, Makan',
      percent: 45,
      icon: 'apartment',
      tone: 'primary',
    },
    {
      id: 'pos-harian',
      name: 'Jatah Harian',
      district: 'Sahara Square',
      description: 'Operasional makan & transport',
      percent: 25,
      icon: 'wb_sunny',
      tone: 'secondary',
    },
    {
      id: 'pos-tabungan',
      name: 'Tabungan & Darurat',
      district: 'Tundra Town',
      description: 'Otomatis disisihkan',
      percent: 20,
      icon: 'shield',
      tone: 'tertiary',
    },
    {
      id: 'pos-hiburan',
      name: 'Hiburan & Jajan',
      district: 'Rainforest',
      description: 'Nonton, Hobi, Kopi',
      percent: 10,
      icon: 'park',
      tone: 'neutral',
    },
  ],
  goals: [
    {
      id: 'goal-1',
      title: 'Dana Darurat ZPD',
      icon: 'shield',
      owner: 'Suami',
      target: 15_000_000,
      saved: 9_750_000,
      badgeText: 'Aman',
      tone: 'primary',
    },
    {
      id: 'goal-2',
      title: 'Liburan Akhir Tahun',
      icon: 'flight_takeoff',
      owner: 'Istri',
      target: 6_000_000,
      saved: 4_200_000,
      tone: 'secondary',
    },
    {
      id: 'goal-3',
      title: 'Laptop Kerja Baru',
      icon: 'laptop_mac',
      owner: 'Suami',
      target: 14_000_000,
      saved: 6_500_000,
      tone: 'tertiary',
    },
  ],
  bills: [
    {
      id: 'bill-1',
      title: 'Listrik PLN Pascabayar',
      actor: 'Suami',
      amount: 450_000,
      dueLabel: 'Jatuh tempo 29 Des',
      status: 'unpaid',
      urgencyLabel: 'Segera Bayar',
    },
    {
      id: 'bill-2',
      title: 'Internet Rumah & WiFi',
      actor: 'Istri',
      amount: 625_000,
      dueLabel: 'Jatuh tempo 30 Des',
      status: 'unpaid',
      urgencyLabel: 'Menunggu',
    },
    {
      id: 'bill-3',
      title: 'Cicilan Hunian Savana',
      actor: 'Suami',
      amount: 2_100_000,
      dueLabel: 'Dibayar 25 Des',
      status: 'paid',
      urgencyLabel: 'Lunas',
    },
    {
      id: 'bill-4',
      title: 'Air PDAM & IPL',
      actor: 'Istri',
      amount: 300_000,
      dueLabel: 'Dibayar 26 Des',
      status: 'paid',
      urgencyLabel: 'Lunas',
    },
  ],
  notifications: [
    {
      id: 'notif-1',
      title: 'Istri mencatat pengeluaran',
      body: 'Belanja Pasar Pagi sebesar -Rp 120.000 masuk ke pos Jatah Harian.',
      timeLabel: '10 menit lalu',
      unread: true,
      kind: 'activity',
      avatar: 'Istri',
    },
    {
      id: 'notif-2',
      title: 'Tagihan PLN Jatuh Tempo Besok',
      body: 'Listrik PLN Pascabayar Rp 450.000 dijadwalkan bayar tanggal 29 Des.',
      timeLabel: '1 jam lalu',
      unread: true,
      kind: 'alert',
      icon: 'warning',
    },
    {
      id: 'notif-3',
      title: 'Suami mengisi Dana Darurat',
      body: 'Setoran +Rp 500.000 ke Dana Darurat ZPD. Progress kini mencapai 65%.',
      timeLabel: 'Kemarin · 19:40',
      unread: false,
      kind: 'activity',
      avatar: 'Suami',
    },
    {
      id: 'notif-4',
      title: 'Pembagian Pos Siap Dipakai',
      body: 'Mode Pendapatan Harian aktif. Kamu bisa ganti ke Gaji Bulanan kapan saja.',
      timeLabel: '25 Des · 09:00',
      unread: false,
      kind: 'activity',
      icon: 'account_balance_wallet',
    },
  ],
};

function normalizeAvatarPath(path: string | undefined, fallback: string): string {
  if (!path) return fallback;
  return path.startsWith('/images/') ? `.${path}` : path;
}

function extractSharedState(s: StoredState): SharedFamilyState {
  const { theme: _theme, ...sharedSettings } = s.settings;
  return {
    accounts: s.accounts,
    settings: sharedSettings,
    transactions: s.transactions,
    allocations: s.allocations,
    goals: s.goals,
    bills: s.bills,
    notifications: s.notifications,
  };
}

function mergeRemoteSharedState(prev: StoredState, remote: Partial<SharedFamilyState>): StoredState {
  const remoteSuami = remote.accounts?.Suami;
  const remoteIstri = remote.accounts?.Istri;
  return {
    ...prev,
    accounts: {
      Suami: {
        ...DEFAULT_ACCOUNTS.Suami,
        ...prev.accounts.Suami,
        ...(remoteSuami ?? {}),
        avatar: normalizeAvatarPath(remoteSuami?.avatar ?? prev.accounts.Suami.avatar, DEFAULT_ACCOUNTS.Suami.avatar),
        defaultAvatar: normalizeAvatarPath(
          remoteSuami?.defaultAvatar ?? prev.accounts.Suami.defaultAvatar,
          DEFAULT_ACCOUNTS.Suami.defaultAvatar
        ),
      },
      Istri: {
        ...DEFAULT_ACCOUNTS.Istri,
        ...prev.accounts.Istri,
        ...(remoteIstri ?? {}),
        avatar: normalizeAvatarPath(remoteIstri?.avatar ?? prev.accounts.Istri.avatar, DEFAULT_ACCOUNTS.Istri.avatar),
        defaultAvatar: normalizeAvatarPath(
          remoteIstri?.defaultAvatar ?? prev.accounts.Istri.defaultAvatar,
          DEFAULT_ACCOUNTS.Istri.defaultAvatar
        ),
      },
    },
    settings: {
      ...DEFAULT_STATE.settings,
      ...prev.settings,
      ...(remote.settings ?? {}),
      theme: prev.settings.theme,
    },
    transactions: Array.isArray(remote.transactions) ? remote.transactions : prev.transactions,
    allocations: Array.isArray(remote.allocations) ? remote.allocations : prev.allocations,
    goals: Array.isArray(remote.goals) ? remote.goals : prev.goals,
    bills: Array.isArray(remote.bills) ? remote.bills : prev.bills,
    notifications: Array.isArray(remote.notifications) ? remote.notifications : prev.notifications,
  };
}

function loadInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    return {
      activeRole: parsed.activeRole === 'Istri' ? 'Istri' : 'Suami',
      isAuthenticated: typeof parsed.isAuthenticated === 'boolean' ? parsed.isAuthenticated : true,
      isPinLocked: typeof parsed.isPinLocked === 'boolean' ? parsed.isPinLocked : false,
      accounts: {
        Suami: { ...DEFAULT_ACCOUNTS.Suami, ...(parsed.accounts?.Suami ?? {}) },
        Istri: { ...DEFAULT_ACCOUNTS.Istri, ...(parsed.accounts?.Istri ?? {}) },
      },
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings ?? {}) },
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : DEFAULT_STATE.transactions,
      allocations: Array.isArray(parsed.allocations) ? parsed.allocations : DEFAULT_STATE.allocations,
      goals: Array.isArray(parsed.goals) ? parsed.goals : DEFAULT_STATE.goals,
      bills: Array.isArray(parsed.bills) ? parsed.bills : DEFAULT_STATE.bills,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : DEFAULT_STATE.notifications,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface FinanceContextValue extends StoredState {
  currentAccount: UserAccount;
  todayIncome: number;
  todayExpense: number;
  remainingDaily: number;
  dailyRemainingPct: number;
  dailyIncomeProgressPct: number;
  projectedMonthlyFromDaily: number;
  activeMonthlyBase: number;
  monthlyDailyIncome: number;
  monthlyTotalIncome: number;
  unpaidBillsCount: number;
  unreadNotifCount: number;
  totalSavings: number;
  getAvatar: (actor: Actor) => string;
  loginWithPassword: (role: Actor, password: string) => { ok: boolean; error?: string };
  loginWithPin: (role: Actor, pin: string) => { ok: boolean; error?: string };
  logout: () => void;
  lockAppWithPin: () => void;
  unlockAppWithPin: (pin: string) => boolean;
  updateAccountProfile: (
    role: Actor,
    patch: Partial<Pick<UserAccount, 'name' | 'title' | 'email' | 'phone' | 'avatar'>>
  ) => void;
  changeAccountPassword: (
    role: Actor,
    currentPassword: string,
    newPassword: string
  ) => { ok: boolean; error?: string };
  changeAccountPin: (
    role: Actor,
    currentPin: string,
    newPin: string
  ) => { ok: boolean; error?: string };
  addTransaction: (input: { title: string; actor: Actor; category: TxCategory; amount: number }) => void;
  updateTransaction: (id: string, patch: { title: string; actor: Actor; category: TxCategory; amount: number }) => void;
  deleteTransaction: (id: string) => void;
  topUpGoal: (goalId: string, amount: number) => void;
  addGoal: (input: { title: string; icon: string; owner: Actor; target: number; saved: number }) => void;
  updateGoal: (id: string, patch: { title: string; icon: string; owner: Actor; target: number; saved: number }) => void;
  deleteGoal: (id: string) => void;
  addBill: (input: { title: string; actor: Actor; amount: number; dueLabel: string; urgencyLabel?: string }) => void;
  updateBill: (
    id: string,
    patch: { title: string; actor: Actor; amount: number; dueLabel: string; status: 'paid' | 'unpaid'; urgencyLabel?: string }
  ) => void;
  deleteBill: (id: string) => void;
  markBillPaid: (billId: string) => void;
  addAllocation: (input: {
    name: string;
    district: string;
    description: string;
    percent: number;
    icon: string;
    tone: BudgetAllocation['tone'];
  }) => void;
  updateAllocation: (
    id: string,
    patch: {
      name: string;
      district: string;
      description: string;
      percent: number;
      icon: string;
      tone: BudgetAllocation['tone'];
    }
  ) => void;
  deleteAllocation: (id: string) => void;
  markNotifRead: (notifId: string) => void;
  markAllNotifsRead: () => void;
  deleteNotif: (notifId: string) => void;
  clearAllNotifs: () => void;
  updateSettings: (patch: Partial<FamilySettings>) => void;
  applySimulationPlan: (input: {
    mode: IncomeMode;
    dailyAmount?: number;
    workDays?: number;
    monthlyAmount?: number;
  }) => void;
  exportBackupJson: () => string;
  resetDemoData: () => void;
  cloudConfig: CloudConfig;
  isCloudConfigured: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  lastSyncedAt: string | null;
  syncNow: () => Promise<void>;
  updateCloudConfig: (next: Partial<CloudConfig>) => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredState>(loadInitialState);
  const [cloudConfig, setCloudConfig] = useState<CloudConfig>(loadCloudConfig);
  const isCloudConfigured = isCloudConfigValid(cloudConfig);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    isCloudConfigValid(loadCloudConfig()) ? 'connecting' : 'unconfigured'
  );
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const client = useMemo(() => createCloudClient(cloudConfig), [cloudConfig.url, cloudConfig.anonKey]);
  const stateRef = useRef(state);
  stateRef.current = state;
  const lastSyncedJsonRef = useRef<string>('');
  const hasHydratedRemoteRef = useRef(false);

  const sharedJson = useMemo(() => JSON.stringify(extractSharedState(state)), [
    state.accounts,
    state.settings.husbandName,
    state.settings.wifeName,
    state.settings.incomeMode,
    state.settings.dailyIncomeTarget,
    state.settings.workDaysPerMonth,
    state.settings.paydayDate,
    state.settings.dailyLimit,
    state.settings.monthlySalary,
    state.settings.husbandSalary,
    state.settings.wifeSalary,
    state.settings.autoSplit,
    state.settings.dailyReminder,
    state.settings.lowBudgetAlert,
    state.settings.pinLock,
    state.transactions,
    state.allocations,
    state.goals,
    state.bills,
    state.notifications,
  ]);

  const applyRemoteState = useCallback((remoteState: SharedFamilyState, updatedAt?: string) => {
    const nextMerged = mergeRemoteSharedState(stateRef.current, remoteState);
    const nextJson = JSON.stringify(extractSharedState(nextMerged));
    lastSyncedJsonRef.current = nextJson;
    setState(nextMerged);
    if (updatedAt) setLastSyncedAt(updatedAt);
    setSyncStatus('synced');
    setSyncError(null);
  }, []);

  const pullAndHydrate = useCallback(async () => {
    if (!client) {
      setSyncStatus('unconfigured');
      return;
    }
    if (!navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('syncing');
    const { row, error } = await pullFamilyState(client, cloudConfig.familyId);
    if (error) {
      setSyncStatus('error');
      setSyncError(error);
      return;
    }
    hasHydratedRemoteRef.current = true;
    if (row && row.state) {
      applyRemoteState(row.state, row.updated_at);
    } else {
      const currentShared = extractSharedState(stateRef.current);
      const currentJson = JSON.stringify(currentShared);
      const pushed = await pushFamilyState(client, cloudConfig.familyId, currentShared, stateRef.current.activeRole);
      if (pushed.error) {
        setSyncStatus('error');
        setSyncError(pushed.error);
      } else {
        lastSyncedJsonRef.current = currentJson;
        setLastSyncedAt(pushed.updatedAt);
        setSyncStatus('synced');
        setSyncError(null);
      }
    }
  }, [client, cloudConfig.familyId, applyRemoteState]);

  const syncNow = useCallback(async () => {
    if (!client) {
      setSyncStatus('unconfigured');
      return;
    }
    if (!navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('syncing');
    const currentShared = extractSharedState(stateRef.current);
    const currentJson = JSON.stringify(currentShared);
    if (hasHydratedRemoteRef.current && currentJson !== lastSyncedJsonRef.current) {
      const pushed = await pushFamilyState(client, cloudConfig.familyId, currentShared, stateRef.current.activeRole);
      if (pushed.error) {
        setSyncStatus('error');
        setSyncError(pushed.error);
        return;
      }
      lastSyncedJsonRef.current = currentJson;
      setLastSyncedAt(pushed.updatedAt);
      setSyncStatus('synced');
      setSyncError(null);
      return;
    }
    await pullAndHydrate();
  }, [client, cloudConfig.familyId, pullAndHydrate]);

  const updateCloudConfig = useCallback((patch: Partial<CloudConfig>) => {
    hasHydratedRemoteRef.current = false;
    lastSyncedJsonRef.current = '';
    setCloudConfig((prev) => saveCloudConfig({ ...prev, ...patch }));
  }, []);

  // Initial pull + Real-time Postgres Changes subscription + foreground/online refresh
  useEffect(() => {
    if (!client) {
      setSyncStatus('unconfigured');
      return;
    }
    hasHydratedRemoteRef.current = false;
    void pullAndHydrate();

    const channel = subscribeFamilyState(client, cloudConfig.familyId, (row) => {
      const remoteMerged = mergeRemoteSharedState(stateRef.current, row.state);
      const remoteJson = JSON.stringify(extractSharedState(remoteMerged));
      if (remoteJson !== lastSyncedJsonRef.current) {
        applyRemoteState(row.state, row.updated_at);
      }
    });

    const handleOnline = () => void syncNow();
    const handleOffline = () => setSyncStatus('offline');
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void pullAndHydrate();
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      void client.removeChannel(channel);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [client, cloudConfig.familyId, pullAndHydrate, applyRemoteState, syncNow]);

  // Debounced auto-push whenever shared family state changes locally
  useEffect(() => {
    if (!client || !hasHydratedRemoteRef.current) return;
    if (sharedJson === lastSyncedJsonRef.current) return;
    if (!navigator.onLine) {
      setSyncStatus('offline');
      return;
    }

    const timer = window.setTimeout(async () => {
      setSyncStatus('syncing');
      const shared = JSON.parse(sharedJson) as SharedFamilyState;
      const res = await pushFamilyState(client, cloudConfig.familyId, shared, stateRef.current.activeRole);
      if (res.error) {
        setSyncStatus('error');
        setSyncError(res.error);
      } else {
        lastSyncedJsonRef.current = sharedJson;
        setLastSyncedAt(res.updatedAt);
        setSyncStatus('synced');
        setSyncError(null);
      }
    }, 500);

    return () => window.clearTimeout(timer);
  }, [client, cloudConfig.familyId, sharedJson]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const value = useMemo<FinanceContextValue>(() => {
    const currentAccount = state.accounts[state.activeRole];
    const todayTx = state.transactions.filter((t) => t.group === 'today');
    const todayIncome = todayTx
      .filter((t) => t.category !== 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    const todayExpense = todayTx
      .filter((t) => t.category === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    const remainingDaily = state.settings.dailyLimit - todayExpense;
    const dailyRemainingPct =
      state.settings.dailyLimit > 0
        ? Math.max(0, Math.min(100, Math.round((remainingDaily / state.settings.dailyLimit) * 100)))
        : 0;

    const dailyIncomeProgressPct =
      state.settings.dailyIncomeTarget > 0
        ? Math.min(100, Math.round((todayIncome / state.settings.dailyIncomeTarget) * 100))
        : 0;

    const projectedMonthlyFromDaily =
      state.settings.dailyIncomeTarget * state.settings.workDaysPerMonth;

    const activeMonthlyBase =
      state.settings.incomeMode === 'daily'
        ? projectedMonthlyFromDaily
        : state.settings.monthlySalary;

    const defaultDailyIncome = 830_000;
    const currentDailyIncome = state.transactions
      .filter((t) => t.category === 'income-daily')
      .reduce((acc, t) => acc + t.amount, 0);
    const monthlyDailyIncome = 2_950_000 + (currentDailyIncome - defaultDailyIncome);

    const monthlyTotalIncome =
      state.settings.incomeMode === 'daily'
        ? projectedMonthlyFromDaily + Math.max(0, currentDailyIncome - defaultDailyIncome)
        : state.settings.monthlySalary + monthlyDailyIncome;

    const unpaidBillsCount = state.bills.filter((b) => b.status === 'unpaid').length;
    const unreadNotifCount = state.notifications.filter((n) => n.unread).length;
    const totalSavings = state.goals.reduce((acc, g) => acc + g.saved, 0);

    return {
      ...state,
      currentAccount,
      todayIncome,
      todayExpense,
      remainingDaily,
      dailyRemainingPct,
      dailyIncomeProgressPct,
      projectedMonthlyFromDaily,
      activeMonthlyBase,
      monthlyDailyIncome,
      monthlyTotalIncome,
      unpaidBillsCount,
      unreadNotifCount,
      totalSavings,
      getAvatar: (actor) => state.accounts[actor].avatar || state.accounts[actor].defaultAvatar,
      loginWithPassword: (role, password) => {
        const acc = state.accounts[role];
        if (!password.trim()) {
          return { ok: false, error: 'Masukkan password terlebih dahulu.' };
        }
        if (acc.password !== password) {
          return { ok: false, error: `Password untuk akun ${role} tidak cocok.` };
        }
        setState((prev) => ({
          ...prev,
          activeRole: role,
          isAuthenticated: true,
          isPinLocked: false,
        }));
        return { ok: true };
      },
      loginWithPin: (role, pin) => {
        const acc = state.accounts[role];
        if (pin.length !== 6) {
          return { ok: false, error: 'PIN harus terdiri dari 6 digit angka.' };
        }
        if (acc.pin !== pin) {
          return { ok: false, error: `PIN 6 digit untuk akun ${role} salah.` };
        }
        setState((prev) => ({
          ...prev,
          activeRole: role,
          isAuthenticated: true,
          isPinLocked: false,
        }));
        return { ok: true };
      },
      logout: () => {
        setState((prev) => ({
          ...prev,
          isAuthenticated: false,
          isPinLocked: false,
        }));
      },
      lockAppWithPin: () => {
        setState((prev) => ({
          ...prev,
          isPinLocked: true,
        }));
      },
      unlockAppWithPin: (pin) => {
        const acc = state.accounts[state.activeRole];
        if (acc.pin === pin) {
          setState((prev) => ({ ...prev, isPinLocked: false }));
          return true;
        }
        return false;
      },
      updateAccountProfile: (role, patch) => {
        setState((prev) => {
          const updatedAcc = { ...prev.accounts[role], ...patch };
          return {
            ...prev,
            accounts: {
              ...prev.accounts,
              [role]: updatedAcc,
            },
            settings: {
              ...prev.settings,
              husbandName: role === 'Suami' ? updatedAcc.name : prev.settings.husbandName,
              wifeName: role === 'Istri' ? updatedAcc.name : prev.settings.wifeName,
            },
          };
        });
      },
      changeAccountPassword: (role, currentPassword, newPassword) => {
        const acc = state.accounts[role];
        if (acc.password !== currentPassword) {
          return { ok: false, error: 'Password saat ini tidak sesuai.' };
        }
        if (newPassword.length < 6) {
          return { ok: false, error: 'Password baru minimal 6 karakter.' };
        }
        setState((prev) => ({
          ...prev,
          accounts: {
            ...prev.accounts,
            [role]: { ...prev.accounts[role], password: newPassword },
          },
        }));
        return { ok: true };
      },
      changeAccountPin: (role, currentPin, newPin) => {
        const acc = state.accounts[role];
        if (acc.pin !== currentPin) {
          return { ok: false, error: 'PIN saat ini tidak sesuai.' };
        }
        if (!/^\d{6}$/.test(newPin)) {
          return { ok: false, error: 'PIN baru harus 6 digit angka.' };
        }
        setState((prev) => ({
          ...prev,
          accounts: {
            ...prev.accounts,
            [role]: { ...prev.accounts[role], pin: newPin },
          },
        }));
        return { ok: true };
      },
      addTransaction: ({ title, actor, category, amount }) => {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const newTx: Transaction = {
          id: `tx-${Date.now()}`,
          title,
          actor,
          category,
          amount,
          timeLabel: `${hh}:${mm}`,
          group: 'today',
          subtitleTag: category === 'expense' ? 'Jatah Harian' : category === 'salary' ? 'Gaji Tetap' : 'Harian',
          icon: category === 'expense' ? 'shopping_bag' : category === 'salary' ? 'payments' : 'work',
        };
        const sign = category === 'expense' ? '-' : '+';
        const formatted = new Intl.NumberFormat('id-ID').format(amount);
        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          title: `${actor} mencatat ${category === 'expense' ? 'pengeluaran' : 'pemasukan'}`,
          body: `${title} sebesar ${sign}Rp ${formatted} baru saja dicatat.`,
          timeLabel: 'Baru saja',
          unread: true,
          kind: 'activity',
          avatar: actor,
        };
        setState((prev) => ({
          ...prev,
          transactions: [newTx, ...prev.transactions],
          notifications: [newNotif, ...prev.notifications],
        }));
      },
      updateTransaction: (id, { title, actor, category, amount }) => {
        setState((prev) => ({
          ...prev,
          transactions: prev.transactions.map((tx) =>
            tx.id === id
              ? {
                  ...tx,
                  title,
                  actor,
                  category,
                  amount,
                  subtitleTag: category === 'expense' ? 'Jatah Harian' : category === 'salary' ? 'Gaji Tetap' : 'Harian',
                  icon: category === 'expense' ? 'shopping_bag' : category === 'salary' ? 'payments' : 'work',
                }
              : tx
          ),
        }));
      },
      deleteTransaction: (id) => {
        setState((prev) => ({
          ...prev,
          transactions: prev.transactions.filter((tx) => tx.id !== id),
        }));
      },
      topUpGoal: (goalId, amount) => {
        setState((prev) => ({
          ...prev,
          goals: prev.goals.map((g) =>
            g.id === goalId ? { ...g, saved: g.saved + amount } : g
          ),
        }));
      },
      addGoal: ({ title, icon, owner, target, saved }) => {
        const newGoal: SavingsGoal = {
          id: `goal-${Date.now()}`,
          title,
          icon,
          owner,
          target,
          saved,
          badgeText: 'Baru',
          tone: 'primary',
        };
        setState((prev) => ({
          ...prev,
          goals: [...prev.goals, newGoal],
        }));
      },
      updateGoal: (id, { title, icon, owner, target, saved }) => {
        setState((prev) => ({
          ...prev,
          goals: prev.goals.map((g) =>
            g.id === id ? { ...g, title, icon, owner, target, saved } : g
          ),
        }));
      },
      deleteGoal: (id) => {
        setState((prev) => ({
          ...prev,
          goals: prev.goals.filter((g) => g.id !== id),
        }));
      },
      addBill: ({ title, actor, amount, dueLabel, urgencyLabel }) => {
        const newBill: BillItem = {
          id: `bill-${Date.now()}`,
          title,
          actor,
          amount,
          dueLabel,
          status: 'unpaid',
          urgencyLabel: urgencyLabel?.trim() || 'Belum Lunas',
        };
        setState((prev) => ({
          ...prev,
          bills: [newBill, ...prev.bills],
        }));
      },
      updateBill: (id, { title, actor, amount, dueLabel, status, urgencyLabel }) => {
        setState((prev) => ({
          ...prev,
          bills: prev.bills.map((b) =>
            b.id === id
              ? {
                  ...b,
                  title,
                  actor,
                  amount,
                  dueLabel,
                  status,
                  urgencyLabel:
                    status === 'paid'
                      ? 'Lunas'
                      : urgencyLabel?.trim() || (b.urgencyLabel === 'Lunas' ? 'Belum Lunas' : b.urgencyLabel),
                }
              : b
          ),
        }));
      },
      deleteBill: (id) => {
        setState((prev) => ({
          ...prev,
          bills: prev.bills.filter((b) => b.id !== id),
        }));
      },
      markBillPaid: (billId) => {
        setState((prev) => ({
          ...prev,
          bills: prev.bills.map((b) =>
            b.id === billId
              ? { ...b, status: 'paid', urgencyLabel: 'Lunas', dueLabel: 'Dibayar hari ini' }
              : b
          ),
        }));
      },
      addAllocation: ({ name, district, description, percent, icon, tone }) => {
        const newAlloc: BudgetAllocation = {
          id: `pos-${Date.now()}`,
          name,
          district,
          description,
          percent,
          icon,
          tone,
        };
        setState((prev) => ({
          ...prev,
          allocations: [...prev.allocations, newAlloc],
        }));
      },
      updateAllocation: (id, { name, district, description, percent, icon, tone }) => {
        setState((prev) => ({
          ...prev,
          allocations: prev.allocations.map((a) =>
            a.id === id ? { ...a, name, district, description, percent, icon, tone } : a
          ),
        }));
      },
      deleteAllocation: (id) => {
        setState((prev) => ({
          ...prev,
          allocations: prev.allocations.filter((a) => a.id !== id),
        }));
      },
      markNotifRead: (notifId) => {
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) =>
            n.id === notifId ? { ...n, unread: false } : n
          ),
        }));
      },
      markAllNotifsRead: () => {
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
        }));
      },
      deleteNotif: (notifId) => {
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.filter((n) => n.id !== notifId),
        }));
      },
      clearAllNotifs: () => {
        setState((prev) => ({
          ...prev,
          notifications: [],
        }));
      },
      updateSettings: (patch) => {
        setState((prev) => {
          const nextSettings = { ...prev.settings, ...patch };
          if (patch.monthlySalary !== undefined && patch.husbandSalary === undefined) {
            const ratio =
              prev.settings.monthlySalary > 0
                ? prev.settings.husbandSalary / prev.settings.monthlySalary
                : 0.59;
            nextSettings.husbandSalary = Math.round(patch.monthlySalary * ratio);
            nextSettings.wifeSalary = Math.max(0, patch.monthlySalary - nextSettings.husbandSalary);
          }
          return { ...prev, settings: nextSettings };
        });
      },
      applySimulationPlan: ({ mode, dailyAmount, workDays, monthlyAmount }) => {
        setState((prev) => {
          if (mode === 'daily') {
            return {
              ...prev,
              settings: {
                ...prev.settings,
                incomeMode: 'daily',
                dailyIncomeTarget: dailyAmount ?? prev.settings.dailyIncomeTarget,
                workDaysPerMonth: workDays ?? prev.settings.workDaysPerMonth,
              },
            };
          }
          const totalMonthly = monthlyAmount ?? prev.settings.monthlySalary;
          const ratio =
            prev.settings.monthlySalary > 0
              ? prev.settings.husbandSalary / prev.settings.monthlySalary
              : 0.59;
          const husbandSalary = Math.round(totalMonthly * ratio);
          return {
            ...prev,
            settings: {
              ...prev.settings,
              incomeMode: 'monthly',
              monthlySalary: totalMonthly,
              husbandSalary,
              wifeSalary: Math.max(0, totalMonthly - husbandSalary),
            },
          };
        });
      },
      exportBackupJson: () => {
        const safeExport = {
          exportedAt: new Date().toISOString(),
          activeRole: state.activeRole,
          accounts: {
            Suami: {
              name: state.accounts.Suami.name,
              title: state.accounts.Suami.title,
              email: state.accounts.Suami.email,
              phone: state.accounts.Suami.phone,
            },
            Istri: {
              name: state.accounts.Istri.name,
              title: state.accounts.Istri.title,
              email: state.accounts.Istri.email,
              phone: state.accounts.Istri.phone,
            },
          },
          settings: state.settings,
          transactions: state.transactions,
          goals: state.goals,
          bills: state.bills,
        };
        return JSON.stringify(safeExport, null, 2);
      },
      resetDemoData: () => {
        setState(DEFAULT_STATE);
      },
      cloudConfig,
      isCloudConfigured,
      syncStatus,
      syncError,
      lastSyncedAt,
      syncNow,
      updateCloudConfig,
    };
  }, [state, cloudConfig, isCloudConfigured, syncStatus, syncError, lastSyncedAt, syncNow, updateCloudConfig]);

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}
