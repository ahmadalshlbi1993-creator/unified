export type AppLanguage = 'ar' | 'en' | 'tr' | 'fr' | 'de' | 'es';
export type AppTheme = '' | 'theme-emerald' | 'theme-royal' | 'theme-slate';
export type CountryCode = 'SY' | 'SA' | 'AE' | 'TR' | 'IQ' | 'EG' | 'GLOBAL';

export type MainTab =
  | 'dashboard'
  | 'sales_inventory'
  | 'debts_expenses'
  | 'currencies'
  | 'reports_backup'
  | 'settings';

export type SalesSubRoute = 'pos' | 'inventory';
export type DebtsSubRoute = 'debts' | 'expenses' | 'chat';
export type ReportsSubRoute = 'reports' | 'backup';

export type PaymentCategory =
  | 'cash'
  | 'credit'
  | 'wallet'
  | 'card'
  | 'bank'
  | 'other';

export interface PaymentMethodConfig {
  id: string;
  label: string;
  category: PaymentCategory;
  enabled: boolean;
  accountRef?: string;
}

export interface CurrencyRate {
  sell: number;
  buy: number;
  updatedAt?: string;
}

export interface CurrencyMeta {
  code: string;
  flag: string;
  nameAr: string;
  sell: number;
  buy: number;
}

export interface InventoryItem {
  code: string;
  name: string;
  buy: number;
  price: number;
  qty: number;
  currency?: string;
  category?: string;
}

export interface CartItem {
  code: string;
  name: string;
  qty: number;
  price: number;
}

export interface SaleRecord {
  id: string;
  date: string;
  isoDate?: string;
  cust: string;
  pay: string;
  subtotal?: number;
  discount?: number;
  total: number;
  currency?: string;
  items: CartItem[];
}

export interface PurchaseRecord {
  id: string;
  date: string;
  code: string;
  name: string;
  qty: number;
  unitCost: number;
  total: number;
  pay: string;
  supplier: string;
}

export interface DebtRecord {
  id: string;
  name: string;
  phone: string;
  total: number;
  paid: number;
  note?: string;
}

export interface DebtDeleteReport {
  reportId: string;
  type: 'debt_deleted_cash_collected';
  storeId: string;
  debtId: string;
  customerName: string;
  settledAmount: number;
  collectedByStaff: string;
  paymentMethod?: string;
  reason: string;
  deletedAtIso: string;
  deletedAtLabel: string;
}

export interface ExpenseRecord {
  id: string;
  date: string;
  title: string;
  amt: number;
  pay?: string;
  category?: string;
}

export interface ChatMessage {
  id: string;
  who: string;
  t: string;
  time: string;
  kind?: 'msg' | 'audit';
}

export interface PlanPrice {
  amount?: number;
  currency?: string;
}

export interface BillingPlan {
  name: string;
  prices: Record<string, PlanPrice>;
}

export interface BillingConfig {
  trialDays: number;
  country: CountryCode;
  trialDaysByCountry: Record<string, number>;
  plans: Record<string, BillingPlan>;
}

export interface ScheduleConfig {
  enabled: 'on' | 'off';
  time: string;
  phone: string;
  scope: 'all' | 'sales' | 'debts' | 'inventory' | 'expenses';
}

export interface SubscriberUiConfig {
  enabledTabs: Record<Exclude<MainTab, 'dashboard' | 'settings'>, boolean>;
  enabledSubRoutes: {
    pos: boolean;
    inventory: boolean;
    debts: boolean;
    expenses: boolean;
    chat: boolean;
    reports: boolean;
    backup: boolean;
  };
  showQuickSearch: boolean;
  showGoldenUsd: boolean;
  showCurrencyBar: boolean;
  showAutoSyncBtn: boolean;
  showBarcodeBtn: boolean;
  showWhatsappButtons: boolean;
  requireDebtDeleteReason: boolean;
  allowThemeChange: boolean;
  allowLanguageChange: boolean;
  allowBackupExport: boolean;
  allowFactoryReset: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementTone: 'info' | 'gold' | 'warning';
}

export type SubscriberStatus = 'active' | 'trial' | 'suspended' | 'expired';

export interface SubscriberRecord {
  id: string;
  storeName: string;
  ownerName: string;
  email: string;
  phone: string;
  country: CountryCode;
  planId: string;
  status: SubscriberStatus;
  trialEndsAt: string;
  notes?: string;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  ownerPhone: string;
  lang: AppLanguage;
  theme: AppTheme;
  country: CountryCode;
  payMethods: string[];
  paymentAccounts: PaymentMethodConfig[];
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  autoSyncRates: boolean;
  syncCustomUrlOnly: boolean;
  ratesSyncSource: string;
  lastRatesSyncAt: string;
  lastRatesSyncSource: string;
  usdReferenceBase: number;
  subscriberConfig: SubscriberUiConfig;
}

export interface StoreState {
  staffName: string;
  storeId: string;
  settings: StoreSettings;
  billing: BillingConfig;
  subscribers: SubscriberRecord[];
  cur1: string;
  cur2: string;
  pairLocked: boolean;
  rates: Record<string, CurrencyRate>;
  items: InventoryItem[];
  cart: CartItem[];
  sales: SaleRecord[];
  purchases: PurchaseRecord[];
  debts: DebtRecord[];
  debtDeleteReports: DebtDeleteReport[];
  expenses: ExpenseRecord[];
  chat: ChatMessage[];
  schedule: ScheduleConfig;
  lastSave: string;
}

export type FeedbackTone = 'success' | 'error' | 'warning' | 'info';

export interface FeedbackNotice {
  id: string;
  tone: FeedbackTone;
  title: string;
  detail?: string;
}

export interface NavRouteState {
  tab: MainTab;
  salesSub: SalesSubRoute;
  debtsSub: DebtsSubRoute;
  reportsSub: ReportsSubRoute;
}
