import type {
  CountryCode,
  CurrencyMeta,
  PaymentCategory,
  PaymentMethodConfig,
  StoreState,
} from '../types/store';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDYehu7KAQfbdLlPWA_XspDXEGNTlmSFLc',
  authDomain: 'syria-pro-32b70.firebaseapp.com',
  projectId: 'syria-pro-32b70',
  storageBucket: 'syria-pro-32b70.firebasestorage.app',
  messagingSenderId: '387814208625',
  appId: '1:387814208625:web:4098d1c9e5b502383797d0',
  measurementId: 'G-HMCLF352T0',
};

export const STORAGE_KEY = 'tajer_pro_v6';
export const ROUTE_KEY = 'tajer_pro_v6_route';
export const MIGRATED_UID_KEY = `${STORAGE_KEY}_migrated_uid`;
export const localKeyForUser = (uid: string) => `${STORAGE_KEY}_user_${uid}`;

export const DEFAULT_CURRENCIES: CurrencyMeta[] = [
  { code: 'SYP', flag: '🇸🇾', nameAr: 'ليرة سورية', sell: 1, buy: 1 },
  { code: 'USD', flag: '🇺🇸', nameAr: 'دولار أمريكي', sell: 150, buy: 148.5 },
  { code: 'TRY', flag: '🇹🇷', nameAr: 'ليرة تركية', sell: 4.35, buy: 4.28 },
  { code: 'SAR', flag: '🇸🇦', nameAr: 'ريال سعودي', sell: 40, buy: 39.5 },
  { code: 'AED', flag: '🇦🇪', nameAr: 'درهم إماراتي', sell: 40.8, buy: 40.3 },
  { code: 'EUR', flag: '🇪🇺', nameAr: 'يورو أوروبي', sell: 162, buy: 160 },
  { code: 'IQD', flag: '🇮🇶', nameAr: 'دينار عراقي', sell: 0.115, buy: 0.112 },
  { code: 'JOD', flag: '🇯🇴', nameAr: 'دينار أردني', sell: 211.5, buy: 209 },
  { code: 'EGP', flag: '🇪🇬', nameAr: 'جنيه مصري', sell: 3.05, buy: 2.98 },
  { code: 'KWD', flag: '🇰🇼', nameAr: 'دينار كويتي', sell: 488, buy: 482 },
];

export const CURRENCY_META_MAP: Record<string, CurrencyMeta> = Object.fromEntries(
  DEFAULT_CURRENCIES.map((c) => [c.code, c]),
);

export const COUNTRY_LABELS: Record<CountryCode, string> = {
  SY: 'سوريا',
  SA: 'السعودية',
  AE: 'الإمارات',
  TR: 'تركيا',
  IQ: 'العراق',
  EG: 'مصر',
  GLOBAL: 'عالمي',
};

export const PAYMENT_CATEGORY_LABELS: Record<PaymentCategory, string> = {
  cash: 'نقدي',
  credit: 'آجل (ذمم)',
  wallet: 'محفظة إلكترونية',
  card: 'بطاقة بنكية',
  bank: 'تحويل مصرفي',
  other: 'حساب مخصص',
};

function makePresetAccounts(country: CountryCode): PaymentMethodConfig[] {
  const presets: Record<CountryCode, Array<[string, PaymentCategory]>> = {
    SY: [
      ['كاش', 'cash'],
      ['آجل (ذمم)', 'credit'],
      ['شام كاش', 'wallet'],
      ['سيريتل كاش', 'wallet'],
      ['MTN كاش', 'wallet'],
      ['حوالة بنكية', 'bank'],
    ],
    SA: [
      ['كاش', 'cash'],
      ['آجل (ذمم)', 'credit'],
      ['مدى', 'card'],
      ['STC Pay', 'wallet'],
      ['Apple Pay', 'card'],
    ],
    AE: [
      ['كاش', 'cash'],
      ['آجل (ذمم)', 'credit'],
      ['Apple Pay', 'card'],
      ['Visa / MasterCard', 'card'],
      ['تحويل بنكي', 'bank'],
    ],
    TR: [
      ['كاش', 'cash'],
      ['آجل (ذمم)', 'credit'],
      ['Papara', 'wallet'],
      ['IBAN', 'bank'],
      ['بطاقة بنكية', 'card'],
    ],
    IQ: [
      ['كاش', 'cash'],
      ['آجل (ذمم)', 'credit'],
      ['زين كاش', 'wallet'],
      ['MasterCard', 'card'],
    ],
    EG: [
      ['كاش', 'cash'],
      ['آجل (ذمم)', 'credit'],
      ['فودافون كاش', 'wallet'],
      ['إنستاباي', 'bank'],
    ],
    GLOBAL: [
      ['كاش', 'cash'],
      ['آجل (ذمم)', 'credit'],
      ['Visa / MasterCard', 'card'],
      ['PayPal', 'wallet'],
      ['تحويل مصرفي', 'bank'],
    ],
  };

  return (presets[country] || presets.GLOBAL).map(([label, category], i) => ({
    id: `pay_${country.toLowerCase()}_${i}_${label.replace(/\s+/g, '')}`,
    label,
    category,
    enabled: true,
    accountRef: '',
  }));
}

export function getCountryPaymentPresets(country: CountryCode): PaymentMethodConfig[] {
  return makePresetAccounts(country);
}

export const DEFAULT_SUBSCRIBER_CONFIG = {
  enabledTabs: {
    sales_inventory: true,
    debts_expenses: true,
    currencies: true,
    reports_backup: true,
  },
  enabledSubRoutes: {
    pos: true,
    inventory: true,
    debts: true,
    expenses: true,
    chat: true,
    reports: true,
    backup: true,
  },
  showQuickSearch: true,
  showGoldenUsd: true,
  showCurrencyBar: true,
  showAutoSyncBtn: true,
  showBarcodeBtn: true,
  showWhatsappButtons: true,
  requireDebtDeleteReason: true,
  allowThemeChange: true,
  allowLanguageChange: true,
  allowBackupExport: true,
  allowFactoryReset: true,
  maintenanceMode: false,
  maintenanceMessage: 'النظام قيد الصيانة والتحديث حالياً من قِبل الإدارة، يرجى العودة بعد قليل.',
  announcementEnabled: false,
  announcementText: '',
  announcementTone: 'gold' as const,
};

export function createDefaultState(): StoreState {
  const defaultAccounts = makePresetAccounts('SY');
  return {
    staffName: 'المشرف',
    storeId: 'store_default',
    settings: {
      storeName: 'تاجر برو',
      ownerPhone: '',
      lang: 'ar',
      theme: '',
      country: 'SY',
      payMethods: defaultAccounts.map((a) => a.label),
      paymentAccounts: defaultAccounts,
      hapticsEnabled: true,
      soundEnabled: true,
      autoSyncRates: false,
      syncCustomUrlOnly: false,
      ratesSyncSource: '',
      lastRatesSyncAt: '',
      lastRatesSyncSource: '',
      usdReferenceBase: 150,
      subscriberConfig: structuredClone(DEFAULT_SUBSCRIBER_CONFIG),
    },
    billing: {
      trialDays: 30,
      country: 'SY',
      trialDaysByCountry: { GLOBAL: 30, SY: 30 },
      plans: {
        basic: { name: 'أساسي', prices: { SY: { amount: 5, currency: 'USD' } } },
        pro: { name: 'احترافي', prices: { SY: { amount: 12, currency: 'USD' } } },
        enterprise: { name: 'مؤسساتي', prices: { SY: { amount: 25, currency: 'USD' } } },
      },
    },
    subscribers: [],
    cur1: 'SYP',
    cur2: 'USD',
    pairLocked: false,
    rates: Object.fromEntries(
      DEFAULT_CURRENCIES.map((c) => [c.code, { sell: c.sell, buy: c.buy }]),
    ),
    items: [],
    cart: [],
    sales: [],
    purchases: [],
    debts: [],
    debtDeleteReports: [],
    expenses: [],
    chat: [],
    schedule: { enabled: 'off', time: '22:00', phone: '', scope: 'all' },
    lastSave: '—',
  };
}

export function hydrateState(raw?: Partial<StoreState> | null): StoreState {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const rawSettings = (raw.settings || {}) as Partial<StoreState['settings']>;
  let paymentAccounts: PaymentMethodConfig[] = [];

  if (Array.isArray(rawSettings.paymentAccounts) && rawSettings.paymentAccounts.length > 0) {
    paymentAccounts = rawSettings.paymentAccounts.map((acc, idx) => ({
      id: String(acc.id || `pay_mig_${idx}`),
      label: String(acc.label || 'طريقة دفع').trim(),
      category: (acc.category in PAYMENT_CATEGORY_LABELS ? acc.category : 'other') as PaymentCategory,
      enabled: acc.enabled !== false,
      accountRef: acc.accountRef ? String(acc.accountRef) : '',
    }));
  } else if (Array.isArray(rawSettings.payMethods) && rawSettings.payMethods.length > 0) {
    paymentAccounts = rawSettings.payMethods
      .map((m) => String(m || '').trim())
      .filter(Boolean)
      .map((label, idx) => ({
        id: `pay_legacy_${idx}`,
        label,
        category: label.includes('آجل') || label.includes('ذم')
          ? 'credit'
          : label.includes('كاش') && label.length <= 4
            ? 'cash'
            : label.includes('كاش') || label.toLowerCase().includes('pay')
              ? 'wallet'
              : label.toLowerCase().includes('visa') || label.includes('بطاقة') || label.includes('مدى')
                ? 'card'
                : 'other',
        enabled: true,
        accountRef: '',
      }));
  } else {
    paymentAccounts = base.settings.paymentAccounts;
  }

  const rawSubCfg = rawSettings.subscriberConfig;
  const subscriberConfig = {
    ...DEFAULT_SUBSCRIBER_CONFIG,
    ...(rawSubCfg || {}),
    enabledTabs: {
      ...DEFAULT_SUBSCRIBER_CONFIG.enabledTabs,
      ...(rawSubCfg?.enabledTabs || {}),
    },
    enabledSubRoutes: {
      ...DEFAULT_SUBSCRIBER_CONFIG.enabledSubRoutes,
      ...(rawSubCfg?.enabledSubRoutes || {}),
    },
  };

  const rawBilling = (raw.billing || {}) as Partial<StoreState['billing']>;
  const mergedPlans = { ...base.billing.plans };
  if (rawBilling.plans && typeof rawBilling.plans === 'object') {
    for (const [key, val] of Object.entries(rawBilling.plans)) {
      mergedPlans[key] = {
        name: val?.name || mergedPlans[key]?.name || key,
        prices: { ...(mergedPlans[key]?.prices || {}), ...(val?.prices || {}) },
      };
    }
  }

  const scaleMigratedRate = (val: number) =>
    Number((val / 100).toFixed(val / 100 >= 10 ? 2 : 4));

  const legacyUsdSell = Number(raw.rates?.USD?.sell);
  const isLegacyScale = Number.isFinite(legacyUsdSell) && legacyUsdSell >= 1000;

  const mergedRates = { ...base.rates };
  if (raw.rates && typeof raw.rates === 'object') {
    for (const [code, r] of Object.entries(raw.rates)) {
      if (code === 'SYP_NEW') continue;
      if (r && Number.isFinite(Number(r.sell)) && Number(r.sell) > 0) {
        const rawSell = Number(r.sell);
        const rawBuy = Number.isFinite(Number(r.buy)) && Number(r.buy) > 0 ? Number(r.buy) : rawSell;
        const shouldScale = isLegacyScale && code !== 'SYP';
        mergedRates[code] = {
          sell: shouldScale ? Math.max(0.0001, scaleMigratedRate(rawSell)) : rawSell,
          buy: shouldScale ? Math.max(0.0001, scaleMigratedRate(rawBuy)) : rawBuy,
          updatedAt: r.updatedAt,
        };
      }
    }
  }
  mergedRates.SYP = { sell: 1, buy: 1 };

  const rawUsdBase = Number(rawSettings.usdReferenceBase);
  const normalizedUsdBase =
    Number.isFinite(rawUsdBase) && rawUsdBase > 0
      ? rawUsdBase >= 1000
        ? scaleMigratedRate(rawUsdBase)
        : rawUsdBase
      : base.settings.usdReferenceBase;

  const normalizedCur1 = raw.cur1 === 'SYP_NEW' ? 'SYP' : raw.cur1;
  const normalizedCur2 = raw.cur2 === 'SYP_NEW' ? 'SYP' : raw.cur2;

  return {
    ...base,
    ...raw,
    settings: {
      ...base.settings,
      ...rawSettings,
      usdReferenceBase: normalizedUsdBase,
      paymentAccounts,
      payMethods: paymentAccounts.filter((p) => p.enabled).map((p) => p.label),
      subscriberConfig,
    },
    billing: {
      ...base.billing,
      ...rawBilling,
      trialDaysByCountry: {
        ...base.billing.trialDaysByCountry,
        ...(rawBilling.trialDaysByCountry || {}),
      },
      plans: mergedPlans,
    },
    subscribers: Array.isArray(raw.subscribers) ? raw.subscribers : [],
    rates: mergedRates,
    cur1: normalizedCur1 && mergedRates[normalizedCur1] ? normalizedCur1 : base.cur1,
    cur2: normalizedCur2 && mergedRates[normalizedCur2] ? normalizedCur2 : base.cur2,
    pairLocked: Boolean(raw.pairLocked),
    items: Array.isArray(raw.items) ? raw.items : [],
    cart: Array.isArray(raw.cart) ? raw.cart : [],
    sales: Array.isArray(raw.sales)
      ? raw.sales.map((s, idx) => ({
          ...s,
          id: s.id || `sale_${idx}_${s.date || ''}`,
          items: Array.isArray(s.items) ? s.items : [],
        }))
      : [],
    purchases: Array.isArray(raw.purchases) ? raw.purchases : [],
    debts: Array.isArray(raw.debts) ? raw.debts : [],
    debtDeleteReports: Array.isArray(raw.debtDeleteReports) ? raw.debtDeleteReports : [],
    expenses: Array.isArray(raw.expenses)
      ? raw.expenses.map((e, idx) => ({ ...e, id: e.id || `exp_${idx}_${e.date || ''}` }))
      : [],
    chat: Array.isArray(raw.chat)
      ? raw.chat.map((m, idx) => ({ ...m, id: m.id || `msg_${idx}` }))
      : [],
    schedule: { ...base.schedule, ...(raw.schedule || {}) },
  };
}

export function cloudPayload(state: StoreState) {
  return {
    storeId: state.storeId,
    settings: state.settings,
    billing: state.billing,
    subscribers: state.subscribers,
    cur1: state.cur1,
    cur2: state.cur2,
    pairLocked: state.pairLocked,
    rates: state.rates,
    items: state.items,
    sales: state.sales,
    purchases: state.purchases,
    debts: state.debts,
    debtDeleteReports: state.debtDeleteReports,
    expenses: state.expenses,
    chat: state.chat,
    schedule: state.schedule,
  };
}

export const TAB_LABELS: Record<string, string> = {
  dashboard: 'الرئيسية',
  sales_inventory: 'البيع والشراء',
  debts_expenses: 'الزبائن والنفقات',
  currencies: 'العملات والأرباح',
  reports_backup: 'التقارير والنسخ',
  settings: 'إعدادات',
};
