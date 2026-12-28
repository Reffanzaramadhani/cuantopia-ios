export type PageId =
  | 'beranda'
  | 'pos-gaji'
  | 'harian'
  | 'target'
  | 'laporan'
  | 'tagihan'
  | 'simulasi'
  | 'notifikasi'
  | 'profil';

export type Actor = 'Suami' | 'Istri';

export type TxCategory = 'expense' | 'income-daily' | 'salary';

export type IncomeMode = 'daily' | 'monthly';

export interface UserAccount {
  role: Actor;
  name: string;
  title: string;
  email: string;
  phone: string;
  avatar: string;
  defaultAvatar: string;
  password: string;
  pin: string;
}

export interface Transaction {
  id: string;
  title: string;
  actor: Actor;
  category: TxCategory;
  amount: number;
  timeLabel: string;
  group: 'today' | 'earlier';
  subtitleTag?: string;
  icon?: string;
}

export interface BudgetAllocation {
  id: string;
  name: string;
  district: string;
  description: string;
  percent: number;
  icon: string;
  tone: 'primary' | 'secondary' | 'tertiary' | 'neutral';
}

export interface SavingsGoal {
  id: string;
  title: string;
  icon: string;
  owner: Actor;
  target: number;
  saved: number;
  badgeText?: string;
  tone: 'primary' | 'secondary' | 'tertiary';
}

export interface BillItem {
  id: string;
  title: string;
  actor: Actor;
  amount: number;
  dueLabel: string;
  status: 'paid' | 'unpaid';
  urgencyLabel: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  unread: boolean;
  kind: 'activity' | 'alert';
  avatar?: 'Suami' | 'Istri';
  icon?: string;
}

export interface FamilySettings {
  husbandName: string;
  wifeName: string;
  incomeMode: IncomeMode;
  dailyIncomeTarget: number;
  workDaysPerMonth: number;
  paydayDate: number;
  dailyLimit: number;
  monthlySalary: number;
  husbandSalary: number;
  wifeSalary: number;
  autoSplit: boolean;
  dailyReminder: boolean;
  lowBudgetAlert: boolean;
  pinLock: boolean;
  theme: 'light' | 'dark';
}
