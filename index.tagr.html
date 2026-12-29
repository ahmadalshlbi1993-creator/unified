import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { AppHeader } from './components/AppHeader';
import { BarcodeModal } from './components/BarcodeModal';
import { BottomNav } from './components/BottomNav';
import { DeveloperPortalModal } from './components/DeveloperPortalModal';
import { FeedbackOverlay } from './components/FeedbackOverlay';
import { QuickSearchModal } from './components/QuickSearchModal';
import { CurrenciesPanel } from './components/panels/CurrenciesPanel';
import { DashboardPanel } from './components/panels/DashboardPanel';
import { DebtsExpensesPanel } from './components/panels/DebtsExpensesPanel';
import { ReportsBackupPanel } from './components/panels/ReportsBackupPanel';
import { SalesInventoryPanel } from './components/panels/SalesInventoryPanel';
import { SettingsPanel } from './components/panels/SettingsPanel';
import {
  cloudPayload,
  createDefaultState,
  hydrateState,
  localKeyForUser,
  MIGRATED_UID_KEY,
  ROUTE_KEY,
  STORAGE_KEY,
} from './data/defaults';
import type {
  AppLanguage,
  AppTheme,
  BillingConfig,
  CountryCode,
  DebtsSubRoute,
  FeedbackNotice,
  FeedbackTone,
  InventoryItem,
  MainTab,
  NavRouteState,
  PaymentMethodConfig,
  ReportsSubRoute,
  SalesSubRoute,
  ScheduleConfig,
  StoreState,
  SubscriberRecord,
  SubscriberUiConfig,
} from './types/store';
import {
  createUserWithEmailAndPassword,
  doc,
  getDoc,
  getFirebaseServices,
  mapFirebaseAuthError,
  onAuthStateChanged,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  signInWithEmailAndPassword,
  signOut,
  type Unsubscribe,
  type User,
} from './utils/firebaseClient';
import {
  decodeRatesFromUrl,
  downloadTextFile,
  fetchSyncedLiveRates,
  formatNum,
  nowDateLabel,
  nowFullLabel,
  nowTimeLabel,
} from './utils/format';
import { triggerTactile } from './utils/haptics';

const DEFAULT_ROUTE: NavRouteState = {
  tab: 'dashboard',
  salesSub: 'pos',
  debtsSub: 'debts',
  reportsSub: 'reports',
};

const VALID_TABS: MainTab[] = [
  'dashboard',
  'sales_inventory',
  'debts_expenses',
  'currencies',
  'reports_backup',
  'settings',
];

function loadInitialRoute(): NavRouteState {
  try {
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (hash) {
      const [tabRaw, subRaw] = hash.split('/');
      if (VALID_TABS.includes(tabRaw as MainTab)) {
        const tab = tabRaw as MainTab;
        const route: NavRouteState = { ...DEFAULT_ROUTE, tab };
        if (tab === 'sales_inventory' && (subRaw === 'pos' || subRaw === 'inventory')) {
          route.salesSub = subRaw;
        }
        if (tab === 'debts_expenses' && (subRaw === 'debts' || subRaw === 'expenses' || subRaw === 'chat')) {
          route.debtsSub = subRaw;
        }
        if (tab === 'reports_backup' && (subRaw === 'reports' || subRaw === 'backup')) {
          route.reportsSub = subRaw;
        }
        return route;
      }
    }
    const stored = localStorage.getItem(ROUTE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<NavRouteState>;
      if (parsed.tab && VALID_TABS.includes(parsed.tab)) {
        return {
          tab: parsed.tab,
          salesSub: parsed.salesSub === 'inventory' ? 'inventory' : 'pos',
          debtsSub:
            parsed.debtsSub === 'expenses' || parsed.debtsSub === 'chat'
              ? parsed.debtsSub
              : 'debts',
          reportsSub: parsed.reportsSub === 'backup' ? 'backup' : 'reports',
        };
      }
    }
  } catch {
    // Fallback to default dashboard
  }
  return DEFAULT_ROUTE;
}

function loadInitialState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<StoreState>) : null;
    const hydrated = hydrateState(parsed);
    const urlRates = decodeRatesFromUrl();
    if (urlRates) {
      for (const [k, v] of Object.entries(urlRates)) {
        if (v && Number.isFinite(Number(v.sell)) && Number(v.sell) > 0) {
          hydrated.rates[k] = { sell: Number(v.sell), buy: Number(v.buy) || Number(v.sell) };
        }
      }
    }
    return hydrated;
  } catch {
    return createDefaultState();
  }
}

function routeToHash(r: NavRouteState): string {
  if (r.tab === 'sales_inventory') return `#/${r.tab}/${r.salesSub}`;
  if (r.tab === 'debts_expenses') return `#/${r.tab}/${r.debtsSub}`;
  if (r.tab === 'reports_backup') return `#/${r.tab}/${r.reportsSub}`;
  return `#/${r.tab}`;
}

export default function App() {
  const [state, setState] = useState<StoreState>(loadInitialState);
  const [route, setRoute] = useState<NavRouteState>(loadInitialRoute);
  const [navDirection, setNavDirection] = useState<'forward' | 'back'>('forward');
  const [notices, setNotices] = useState<FeedbackNotice[]>([]);

  // Overlays & modals
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [barcodeTarget, setBarcodeTarget] = useState<'pos' | 'inventory' | null>(null);
  const [scannedPosCode, setScannedPosCode] = useState('');
  const [scannedInvCode, setScannedInvCode] = useState('');

  // Hidden Developer Portal state
  const [devModalOpen, setDevModalOpen] = useState(false);
  const [devUser, setDevUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<{ title: string; detail: string } | null>(null);
  const secretTapRef = useRef<{ count: number; lastTs: number }>({ count: 0, lastTs: 0 });

  // Cloud & FX sync status
  const [cloudConnected, setCloudConnected] = useState(false);
  const [cloudLabel, setCloudLabel] = useState('حفظ محلي نشط');
  const [syncingRates, setSyncingRates] = useState(false);

  const cloudRevisionRef = useRef(0);
  const cloudUnsubRef = useRef<Unsubscribe | null>(null);
  const cloudSaveTimerRef = useRef<number | null>(null);
  const pendingLocalRef = useRef(false);
  const stateRef = useRef(state);
  const routeRef = useRef(route);

  stateRef.current = state;
  routeRef.current = route;

  const isDeveloper = Boolean(devUser);

  const notify = useCallback(
    (tone: FeedbackTone, title: string, detail?: string) => {
      const id = `n_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setNotices((prev) => [{ id, tone, title, detail }, ...prev].slice(0, 4));
      if (tone === 'error') {
        triggerTactile('error', {
          haptics: stateRef.current.settings.hapticsEnabled,
          sound: stateRef.current.settings.soundEnabled,
        });
      } else if (tone === 'success') {
        triggerTactile('confirm', {
          haptics: stateRef.current.settings.hapticsEnabled,
          sound: stateRef.current.settings.soundEnabled,
        });
      }
      window.setTimeout(() => {
        setNotices((prev) => prev.filter((item) => item.id !== id));
      }, tone === 'error' ? 5200 : 3200);
    },
    [],
  );

  const dismissNotice = useCallback((id: string) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Global tactile click feedback for buttons with .tactile
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest('button, select');
      if (el && !el.hasAttribute('disabled')) {
        triggerTactile('tap', {
          haptics: stateRef.current.settings.hapticsEnabled,
          sound: false,
        });
      }
    };
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  // Sync theme & language attributes cleanly onto document
  useEffect(() => {
    document.body.classList.remove('theme-emerald', 'theme-royal', 'theme-slate');
    if (state.settings.theme) {
      document.body.classList.add(state.settings.theme);
    }
    const lang = state.settings.lang || 'ar';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [state.settings.theme, state.settings.lang]);

  // Persist route across reloads & keep URL hash synced
  useEffect(() => {
    try {
      localStorage.setItem(ROUTE_KEY, JSON.stringify(route));
      const desiredHash = routeToHash(route);
      if (window.location.hash !== desiredHash) {
        window.history.replaceState({ tajerRoute: route }, '', desiredHash);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [route]);

  // Controlled single-step History Back Gesture handling (prevents abrupt app exit)
  const navigateTo = useCallback((next: NavRouteState, push = true) => {
    setNavDirection('forward');
    setRoute(next);
    if (push) {
      try {
        window.history.pushState({ tajerRoute: next }, '', routeToHash(next));
      } catch {
        // Ignore history restrictions
      }
    }
  }, []);

  useEffect(() => {
    // Seed initial history entry so first back press stays inside app
    try {
      if (!window.history.state?.tajerRoute) {
        window.history.replaceState({ tajerRoute: routeRef.current }, '', routeToHash(routeRef.current));
      }
    } catch {
      // Ignore
    }

    const onPopState = (ev: PopStateEvent) => {
      // Close open overlays first (1 step back)
      if (devModalOpen) {
        setDevModalOpen(false);
        return;
      }
      if (barcodeTarget) {
        setBarcodeTarget(null);
        return;
      }
      if (quickSearchOpen) {
        setQuickSearchOpen(false);
        return;
      }

      const incoming = ev.state?.tajerRoute as NavRouteState | undefined;
      if (incoming && VALID_TABS.includes(incoming.tab)) {
        setNavDirection('back');
        setRoute(incoming);
        return;
      }

      // If still on a nested tab, step back smoothly to dashboard instead of exiting
      if (routeRef.current.tab !== 'dashboard') {
        setNavDirection('back');
        setRoute({ ...routeRef.current, tab: 'dashboard' });
        try {
          window.history.pushState(
            { tajerRoute: { ...routeRef.current, tab: 'dashboard' } },
            '',
            '#/dashboard',
          );
        } catch {
          // Ignore
        }
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [devModalOpen, barcodeTarget, quickSearchOpen]);

  // Keyboard shortcuts: Ctrl+K Quick Search, Ctrl+Shift+D Hidden Developer Portal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setDevModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Firebase Auth & Firestore listener (silent unless developer logs in)
  const flushCloudSave = useCallback(async (userOverride?: User | null) => {
    const services = getFirebaseServices();
    const user = userOverride ?? devUser;
    if (!services || !user) return;
    if (cloudSaveTimerRef.current) {
      window.clearTimeout(cloudSaveTimerRef.current);
      cloudSaveTimerRef.current = null;
    }
    const current = stateRef.current;
    const ref = doc(services.db, 'users', user.uid, 'stores', current.storeId || 'store_default');
    pendingLocalRef.current = true;
    setCloudLabel('جارٍ رفع التغييرات...');
    try {
      const expected = cloudRevisionRef.current;
      await runTransaction(services.db, async (tx) => {
        const snap = await tx.get(ref);
        const remoteRev = snap.exists() ? Number(snap.data().revision) || 0 : -1;
        if (snap.exists() && remoteRev !== expected && expected >= 0) {
          throw new Error('SYNC_CONFLICT');
        }
        tx.set(ref, {
          schemaVersion: 1,
          revision: (remoteRev >= 0 ? remoteRev : 0) + 1,
          data: cloudPayload(current),
          updatedAt: serverTimestamp(),
        });
        cloudRevisionRef.current = (remoteRev >= 0 ? remoteRev : 0) + 1;
      });
      pendingLocalRef.current = false;
      setCloudConnected(true);
      setCloudLabel('متصل ومتزامن');
    } catch (err) {
      pendingLocalRef.current = false;
      setCloudConnected(false);
      if (err instanceof Error && err.message === 'SYNC_CONFLICT') {
        setCloudLabel('تعارض مزامنة');
        notify('warning', 'يوجد تعديل أحدث على السحابة', 'افتح لوحة المطور -> السحابة والأمان لسحب أحدث نسخة.');
      } else {
        setCloudLabel('فشل الرفع السحابي');
        notify('error', 'تعذرت مزامنة السحابة', err instanceof Error ? err.message : 'تحقق من اتصال الإنترنت.');
      }
    }
  }, [devUser, notify]);

  const scheduleCloudSave = useCallback(() => {
    if (!devUser) return;
    pendingLocalRef.current = true;
    if (cloudSaveTimerRef.current) window.clearTimeout(cloudSaveTimerRef.current);
    cloudSaveTimerRef.current = window.setTimeout(() => {
      void flushCloudSave();
    }, 900);
  }, [devUser, flushCloudSave]);

  const mutateState = useCallback(
    (updater: (prev: StoreState) => StoreState) => {
      setState((prev) => {
        const next = updater(prev);
        const stamped: StoreState = { ...next, lastSave: nowTimeLabel() };
        try {
          localStorage.setItem(devUser ? localKeyForUser(devUser.uid) : STORAGE_KEY, JSON.stringify(stamped));
          localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
        } catch {
          notify('warning', 'امتلأت ذاكرة المتصفح المحلية', 'يرجى تصدير نسخة احتياطية JSON لتفادي فقدان البيانات.');
        }
        return stamped;
      });
      scheduleCloudSave();
    },
    [devUser, notify, scheduleCloudSave],
  );

  // Pull cloud store when developer authenticates
  useEffect(() => {
    const services = getFirebaseServices();
    if (!services) return;
    const unsubAuth = onAuthStateChanged(services.auth, async (user) => {
      cloudUnsubRef.current?.();
      cloudUnsubRef.current = null;
      setDevUser(user);
      if (!user) {
        setCloudConnected(false);
        setCloudLabel('حفظ محلي نشط');
        return;
      }

      setCloudLabel('جارٍ التحقق من السحابة...');
      try {
        const ref = doc(services.db, 'users', user.uid, 'stores', stateRef.current.storeId || 'store_default');
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const remote = snap.data();
          if (remote.schemaVersion === 1 && remote.data) {
            cloudRevisionRef.current = Number(remote.revision) || 0;
            const hydrated = hydrateState({ ...remote.data, cart: stateRef.current.cart });
            setState(hydrated);
            localStorage.setItem(localKeyForUser(user.uid), JSON.stringify(hydrated));
            localStorage.setItem(STORAGE_KEY, JSON.stringify(hydrated));
          }
        } else {
          cloudRevisionRef.current = 0;
          await setDoc(ref, {
            schemaVersion: 1,
            revision: 0,
            data: cloudPayload(stateRef.current),
            updatedAt: serverTimestamp(),
          });
          if (!localStorage.getItem(MIGRATED_UID_KEY)) {
            localStorage.setItem(MIGRATED_UID_KEY, user.uid);
          }
        }
        setCloudConnected(true);
        setCloudLabel('متصل ومتزامن');

        cloudUnsubRef.current = onSnapshot(ref, (liveSnap) => {
          if (!liveSnap.exists() || liveSnap.metadata.hasPendingWrites || pendingLocalRef.current) return;
          const live = liveSnap.data();
          const rev = Number(live.revision) || 0;
          if (live.schemaVersion === 1 && live.data && rev !== cloudRevisionRef.current) {
            cloudRevisionRef.current = rev;
            const hydrated = hydrateState({ ...live.data, cart: stateRef.current.cart });
            setState(hydrated);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(hydrated));
          }
        });
      } catch (err) {
        setCloudConnected(false);
        setCloudLabel('وضع محلي (تعذرت السحابة)');
        notify('error', 'تعذرت مزامنة بيانات السحابة', err instanceof Error ? err.message : 'تحقق من قواعد Firestore والإنترنت.');
      }
    });

    return () => {
      unsubAuth();
      cloudUnsubRef.current?.();
    };
  }, [notify]);

  // Live FX sync handler (respects pinned pair & custom-URL-only mode)
  const handleSyncLiveRates = useCallback(async () => {
    setSyncingRates(true);
    try {
      const current = stateRef.current;
      const pinnedCodes = current.pairLocked ? [current.cur1, current.cur2] : [];
      const res = await fetchSyncedLiveRates(
        current.rates,
        current.settings.usdReferenceBase || current.rates.USD?.sell || 150,
        {
          pinnedCodes,
          customUrlOnly: current.settings.syncCustomUrlOnly,
          sourceUrl: current.settings.ratesSyncSource,
        },
      );
      mutateState((prev) => ({
        ...prev,
        rates: res.rates,
        settings: {
          ...prev.settings,
          usdReferenceBase: res.syncedUsdBase ?? prev.settings.usdReferenceBase,
          lastRatesSyncAt: res.syncedAt,
          lastRatesSyncSource: res.sourceLabel,
        },
      }));
      const skipNote = res.skippedCodes.length
        ? ` · مثبّتة دون تغيير: ${res.skippedCodes.join('، ')}`
        : '';
      notify(
        'success',
        `تمت مزامنة ${res.updatedCount} عملة (${res.sourceLabel})`,
        `آخر تحديث: ${res.syncedAt}${skipNote}`,
      );
    } catch (err) {
      notify(
        'error',
        'فشلت مزامنة أسعار العملات',
        err instanceof Error ? err.message : 'تحقق من اتصال الإنترنت وصلاحية الرابط ثم أعد المحاولة.',
      );
    } finally {
      setSyncingRates(false);
    }
  }, [mutateState, notify]);

  // Auto sync live rates once on mount if user enabled it
  useEffect(() => {
    if (stateRef.current.settings.autoSyncRates) {
      void handleSyncLiveRates();
    }
  }, [handleSyncLiveRates]);

  // Hidden developer trigger: 5 taps on brand logo within 3s
  const handleBrandSecretTap = () => {
    const now = Date.now();
    if (now - secretTapRef.current.lastTs > 2800) {
      secretTapRef.current = { count: 1, lastTs: now };
    } else {
      secretTapRef.current = { count: secretTapRef.current.count + 1, lastTs: now };
    }
    if (secretTapRef.current.count >= 5) {
      secretTapRef.current = { count: 0, lastTs: 0 };
      setAuthError(null);
      setDevModalOpen(true);
      triggerTactile('confirm', { haptics: state.settings.hapticsEnabled, sound: state.settings.soundEnabled });
    }
  };

  // Developer Auth actions (verified by Email & Password)
  const handleDevVerifyLogin = async (email: string, password: string, mode: 'signin' | 'signup') => {
    const services = getFirebaseServices();
    if (!services) {
      const errObj = {
        title: 'تعذر تهيئة خدمة التحقق',
        detail: 'تأكد من اتصال الإنترنت وإعدادات الخادم السحابي.',
      };
      setAuthError(errObj);
      notify('error', errObj.title, errObj.detail);
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    try {
      if (mode === 'signin') {
        await signInWithEmailAndPassword(services.auth, email, password);
        notify('success', 'تم التحقق من هوية المطور بنجاح', 'لوحة التحكم الشاملة مفتوحة الآن.');
      } else {
        await createUserWithEmailAndPassword(services.auth, email, password);
        notify('success', 'تم إنشاء حساب المطور بنجاح', 'تم فتح لوحة التحكم المستقلة.');
      }
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setAuthError(mapped);
      notify('error', mapped.title, mapped.detail);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDevSignOut = async () => {
    const services = getFirebaseServices();
    if (!services) return;
    try {
      await signOut(services.auth);
      setDevModalOpen(false);
      notify('info', 'تم قفل لوحة المطور والخروج بأمان');
    } catch (err) {
      notify('error', 'تعذر تسجيل الخروج', err instanceof Error ? err.message : undefined);
    }
  };

  // Navigation helpers
  const openTab = (tab: MainTab, sub?: string) => {
    const next: NavRouteState = { ...route };
    next.tab = tab;
    if (tab === 'sales_inventory' && (sub === 'pos' || sub === 'inventory')) next.salesSub = sub;
    if (tab === 'debts_expenses' && (sub === 'debts' || sub === 'expenses' || sub === 'chat')) next.debtsSub = sub;
    if (tab === 'reports_backup' && (sub === 'reports' || sub === 'backup')) next.reportsSub = sub;
    navigateTo(next);
  };

  // Business logic handlers
  const handleCurrencyChange = (slot: 1 | 2, code: string) => {
    if (state.pairLocked) {
      notify('warning', 'زوج العملتين مثبّت حالياً', 'اضغط على أيقونة القفل لفك التثبيت أولاً قبل التبديل.');
      return;
    }
    mutateState((prev) => ({
      ...prev,
      cur1: slot === 1 ? code : prev.cur1,
      cur2: slot === 2 ? code : prev.cur2,
    }));
  };

  const handleTogglePairLock = () => {
    mutateState((prev) => ({ ...prev, pairLocked: !prev.pairLocked }));
    notify(
      'info',
      !state.pairLocked
        ? `تم تثبيت (${state.cur1} و ${state.cur2})`
        : 'تم فك تثبيت العملتين',
      !state.pairLocked
        ? 'سعر هاتين العملتين محمي ولن يتغير عند المزامنة، بينما تستمر بقية العملات بالتحديث.'
        : 'ستتزامن الآن جميع العملات بما فيها العملتان المختارتان.',
    );
  };

  const handleAddToCart = (query: string, qty: number): boolean => {
    const q = query.trim();
    const item = state.items.find((it) => it.code === q || it.name.toLowerCase().includes(q.toLowerCase()));
    if (!item) {
      notify('error', `الصنف «${q}» غير موجود`, 'تحقق من الباركود أو أضف الصنف أولاً من مسار المخزون والمشتريات.');
      return false;
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      notify('error', 'الكمية غير صالحة', 'يجب إدخال رقم أكبر من صفر.');
      return false;
    }
    mutateState((prev) => ({
      ...prev,
      cart: [...prev.cart, { code: item.code, name: item.name, qty, price: item.price }],
    }));
    notify('success', `أُضيف ${item.name} إلى السلة`, `الكمية: ${qty} · السعر: ${formatNum(item.price)}`);
    return true;
  };

  const handleSaveSale = (opts: {
    payMethod: string;
    custName: string;
    discount: number;
    sendWhatsApp: boolean;
  }): boolean => {
    if (!state.cart.length) {
      notify('warning', 'السلة فارغة', 'أضف صنفاً واحداً على الأقل قبل حفظ الفاتورة.');
      return false;
    }
    const subtotal = state.cart.reduce((s, c) => s + c.qty * c.price, 0);
    if (!Number.isFinite(opts.discount) || opts.discount < 0 || opts.discount > subtotal) {
      notify('error', 'قيمة الخصم غير صحيحة', 'يجب أن يكون الخصم بين صفر وإجمالي الفاتورة.');
      return false;
    }
    const total = subtotal - opts.discount;
    const isCredit = opts.payMethod.includes('آجل') || opts.payMethod.includes('ذم');
    if (isCredit && opts.custName === 'نقدي') {
      notify('warning', 'اسم الزبون مطلوب للبيع الآجل', 'اكتب اسم الزبون لتسجيل الفاتورة في دفتر الديون.');
      return false;
    }

    const saleId = `sale_${Date.now()}`;
    const saleDate = nowFullLabel();
    const saleItems = [...state.cart];

    mutateState((prev) => {
      const nextItems = prev.items.map((it) => {
        const soldQty = saleItems
          .filter((c) => c.code === it.code)
          .reduce((sum, c) => sum + c.qty, 0);
        return soldQty > 0 ? { ...it, qty: Math.max(0, it.qty - soldQty) } : it;
      });
      const nextDebts = [...prev.debts];
      if (isCredit) {
        const existingIdx = nextDebts.findIndex((d) => d.name === opts.custName);
        if (existingIdx >= 0) {
          nextDebts[existingIdx] = {
            ...nextDebts[existingIdx],
            total: (nextDebts[existingIdx].total || 0) + total,
          };
        } else {
          nextDebts.push({
            id: `debt_${Date.now()}`,
            name: opts.custName,
            phone: '',
            total,
            paid: 0,
          });
        }
      }
      return {
        ...prev,
        items: nextItems,
        debts: nextDebts,
        cart: [],
        sales: [
          {
            id: saleId,
            date: saleDate,
            isoDate: new Date().toISOString(),
            cust: opts.custName,
            pay: opts.payMethod,
            subtotal,
            discount: opts.discount,
            total,
            items: saleItems,
          },
          ...prev.sales,
        ],
      };
    });

    notify('success', 'تم حفظ الفاتورة بنجاح', `الزبون: ${opts.custName} · الإجمالي: ${formatNum(total)} (${opts.payMethod})`);

    if (opts.sendWhatsApp) {
      const text = [
        `فاتورة ${state.settings.storeName}`,
        `الزبون: ${opts.custName}`,
        `طريقة الدفع: ${opts.payMethod}`,
        `عدد الأصناف: ${saleItems.length}`,
        `الإجمالي: ${formatNum(total)}`,
      ].join('\n');
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    }
    return true;
  };

  const handleAddInventoryItem = (
    item: InventoryItem,
    recordPurchase: boolean,
    payMethod: string,
    supplier: string,
  ): boolean => {
    mutateState((prev) => ({
      ...prev,
      items: [item, ...prev.items],
      purchases: recordPurchase
        ? [
            {
              id: `pur_${Date.now()}`,
              date: nowDateLabel(),
              code: item.code,
              name: item.name,
              qty: item.qty,
              unitCost: item.buy,
              total: item.qty * item.buy,
              pay: payMethod,
              supplier,
            },
            ...prev.purchases,
          ]
        : prev.purchases,
    }));
    notify('success', `تم حفظ الصنف: ${item.name}`, recordPurchase ? `سُجّل كمشتريات عبر ${payMethod}` : undefined);
    return true;
  };

  const handleAddCustomer = (name: string, phone: string): boolean => {
    if (!name.trim()) {
      notify('error', 'اسم الزبون مطلوب', 'أدخل اسماً واضحاً لفتح حساب في دفتر الديون.');
      return false;
    }
    mutateState((prev) => ({
      ...prev,
      debts: [
        ...prev.debts,
        { id: `debt_${Date.now()}`, name: name.trim(), phone: phone.trim(), total: 0, paid: 0 },
      ],
    }));
    notify('success', `تمت إضافة الزبون: ${name.trim()}`);
    return true;
  };

  const handlePayDebt = (index: number, amount: number, payMethod: string): boolean => {
    if (!Number.isFinite(amount) || amount <= 0) {
      notify('error', 'قيمة الدفعة غير صالحة', 'أدخل مبلغاً رقمياً أكبر من صفر.');
      return false;
    }
    const target = state.debts[index];
    if (!target) return false;
    mutateState((prev) => ({
      ...prev,
      debts: prev.debts.map((d, i) => (i === index ? { ...d, paid: (d.paid || 0) + amount } : d)),
      chat: [
        ...prev.chat,
        {
          id: `audit_${Date.now()}`,
          who: 'سجل التدقيق',
          t: `دفعة من ${target.name} بقيمة ${formatNum(amount)} عبر (${payMethod})`,
          time: nowTimeLabel(),
          kind: 'audit',
        },
      ],
    }));
    notify('success', `تم تسجيل دفعة بقيمة ${formatNum(amount)}`, `الحساب: ${payMethod}`);
    return true;
  };

  const handleDeleteDebtWithReport = (
    index: number,
    settledAmount: number,
    payMethod: string,
    reason: string,
  ): boolean => {
    const target = state.debts[index];
    if (!target) return false;
    if (!Number.isFinite(settledAmount) || settledAmount < 0) {
      notify('error', 'المبلغ المستلم غير صالح', 'يجب إدخال رقم موجب أو صفر.');
      return false;
    }
    if (state.settings.subscriberConfig.requireDebtDeleteReason && reason.trim().length < 3) {
      notify('error', 'سبب الحذف مطلوب', 'اكتب سبباً واضحاً من 3 أحرف على الأقل للتوثيق.');
      return false;
    }
    const now = new Date();
    const reportId = String(target.id || `debt_${now.getTime()}`);
    mutateState((prev) => ({
      ...prev,
      debts: prev.debts.filter((_, i) => i !== index),
      debtDeleteReports: [
        {
          reportId,
          type: 'debt_deleted_cash_collected',
          storeId: prev.storeId,
          debtId: reportId,
          customerName: target.name,
          settledAmount,
          collectedByStaff: prev.staffName || 'المشرف',
          paymentMethod: payMethod,
          reason: reason.trim() || 'تسوية بدون ملاحظة',
          deletedAtIso: now.toISOString(),
          deletedAtLabel: now.toLocaleString('ar-SY'),
        },
        ...prev.debtDeleteReports,
      ],
      chat: [
        ...prev.chat,
        {
          id: `audit_${now.getTime()}`,
          who: 'التدقيق المالي',
          t: `حذف دين موثّق: استلام ${formatNum(settledAmount)} من ${target.name} عبر (${payMethod}) — ${reason.trim()}`,
          time: nowTimeLabel(),
          kind: 'audit',
        },
      ],
    }));
    notify('success', 'تم توثيق الاستلام وحذف الذمة', `تم حفظ التقرير في سجل التدقيق والمحادثة.`);
    return true;
  };

  const handleAddExpense = (title: string, amt: number, payMethod: string): boolean => {
    if (!title.trim()) {
      notify('error', 'بيان النفقة مطلوب', 'اكتب وصفاً واضحاً للمصروف قبل التسجيل.');
      return false;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      notify('error', 'مبلغ النفقة غير صالح', 'أدخل مبلغاً رقمياً أكبر من صفر.');
      return false;
    }
    mutateState((prev) => ({
      ...prev,
      expenses: [
        { id: `exp_${Date.now()}`, date: nowDateLabel(), title: title.trim(), amt, pay: payMethod },
        ...prev.expenses,
      ],
    }));
    notify('success', `تم تسجيل نفقة: ${title.trim()}`, `${formatNum(amt)} عبر ${payMethod}`);
    return true;
  };

  const handleExportBackupJSON = () => {
    downloadTextFile(
      `tajer_pro_backup_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(state, null, 2),
      'application/json',
    );
    notify('success', 'تم تنزيل النسخة الاحتياطية JSON');
  };

  const handleRestoreBackupJSON = (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as Partial<StoreState>;
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('بنية ملف JSON غير صالحة.');
      }
      const hydrated = hydrateState(parsed);
      mutateState(() => hydrated);
      notify('success', 'تمت استعادة البيانات بنجاح', `الأصناف: ${hydrated.items.length} · الفواتير: ${hydrated.sales.length}`);
    } catch (err) {
      notify('error', 'فشلت استعادة الملف', err instanceof Error ? err.message : 'الملف تالف أو ليس بصيغة JSON صالحة.');
    }
  };

  const handleFactoryReset = () => {
    const fresh = createDefaultState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    notify('success', 'تمت استعادة الضبط الافتراضي بنجاح');
  };

  // Maintenance Mode Gate for non-developers
  const cfg = state.settings.subscriberConfig;
  const inMaintenanceLock = cfg.maintenanceMode && !isDeveloper;

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-clip pb-24">
      <FeedbackOverlay notices={notices} onDismiss={dismissNotice} />

      <AppHeader
        state={state}
        activeTab={route.tab}
        cloudConnected={cloudConnected}
        cloudLabel={cloudLabel}
        devUnlocked={isDeveloper}
        syncingRates={syncingRates}
        onBrandSecretTap={handleBrandSecretTap}
        onQuickSearchOpen={() => setQuickSearchOpen(true)}
        onSyncAll={() => {
          if (devUser) {
            void flushCloudSave();
          } else {
            notify('info', 'البيانات محفوظة محلياً بأمان', 'المزامنة السحابية مفعلة تلقائياً بعد تحقق المطور.');
          }
        }}
        onShare={() => {
          void navigator.clipboard?.writeText(window.location.href);
          notify('success', 'تم نسخ رابط التطبيق بنجاح');
        }}
        onCurrencyChange={handleCurrencyChange}
        onTogglePairLock={handleTogglePairLock}
        onSyncLiveRates={() => void handleSyncLiveRates()}
        onOpenCurrenciesTab={() => openTab('currencies')}
        onOpenDevPortal={() => setDevModalOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl px-2.5 pt-3 sm:px-4">
        {inMaintenanceLock ? (
          <div className="card-3d mx-auto my-10 flex max-w-lg flex-col items-center gap-3 p-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-red-100 text-red-700">
              <ShieldAlert className="h-8 w-8" />
            </span>
            <h1 className="text-lg font-black text-slate-900">التطبيق في وضع الصيانة</h1>
            <p className="text-sm font-semibold leading-relaxed text-slate-600">
              {cfg.maintenanceMessage}
            </p>
          </div>
        ) : (
          <div
            key={`${route.tab}-${route.salesSub}-${route.debtsSub}-${route.reportsSub}`}
            className={navDirection === 'forward' ? 'paper-enter-forward' : 'paper-enter-back'}
          >
            {route.tab === 'dashboard' ? (
              <DashboardPanel
                state={state}
                isDeveloper={isDeveloper}
                onNavigate={openTab}
                onExportFullReport={handleExportBackupJSON}
              />
            ) : null}

            {route.tab === 'sales_inventory' ? (
              <SalesInventoryPanel
                state={state}
                subRoute={route.salesSub}
                isDeveloper={isDeveloper}
                onSubRouteChange={(sub: SalesSubRoute) => navigateTo({ ...route, salesSub: sub })}
                onTogglePairLock={handleTogglePairLock}
                onOpenBarcode={(target) => setBarcodeTarget(target)}
                onAddToCart={handleAddToCart}
                onRemoveCartItem={(idx) =>
                  mutateState((prev) => ({
                    ...prev,
                    cart: prev.cart.filter((_, i) => i !== idx),
                  }))
                }
                onUpdateCartQty={(idx, qty) => {
                  if (!Number.isFinite(qty) || qty <= 0) return;
                  mutateState((prev) => ({
                    ...prev,
                    cart: prev.cart.map((c, i) => (i === idx ? { ...c, qty } : c)),
                  }));
                }}
                onSaveSale={handleSaveSale}
                onAddInventoryItem={handleAddInventoryItem}
                onDeleteInventoryItem={(idx) => {
                  mutateState((prev) => ({
                    ...prev,
                    items: prev.items.filter((_, i) => i !== idx),
                  }));
                  notify('info', 'تم حذف الصنف من المخزون');
                }}
                onNotifyError={(title, detail) => notify('error', title, detail)}
                scannedPosCode={scannedPosCode}
                scannedInvCode={scannedInvCode}
                onClearScannedCode={(target) => {
                  if (target === 'pos') setScannedPosCode('');
                  else setScannedInvCode('');
                }}
              />
            ) : null}

            {route.tab === 'debts_expenses' ? (
              <DebtsExpensesPanel
                state={state}
                subRoute={route.debtsSub}
                isDeveloper={isDeveloper}
                onSubRouteChange={(sub: DebtsSubRoute) => navigateTo({ ...route, debtsSub: sub })}
                onAddCustomer={handleAddCustomer}
                onPayDebt={handlePayDebt}
                onDeleteDebtWithReport={handleDeleteDebtWithReport}
                onAddExpense={handleAddExpense}
                onDeleteExpense={(idx) => {
                  mutateState((prev) => ({
                    ...prev,
                    expenses: prev.expenses.filter((_, i) => i !== idx),
                  }));
                  notify('info', 'تم حذف النفقة');
                }}
                onSendChat={(text) => {
                  mutateState((prev) => ({
                    ...prev,
                    chat: [
                      ...prev.chat,
                      {
                        id: `msg_${Date.now()}`,
                        who: prev.staffName || 'المشرف',
                        t: text.trim(),
                        time: nowTimeLabel(),
                        kind: 'msg',
                      },
                    ],
                  }));
                }}
                onNotify={notify}
              />
            ) : null}

            {route.tab === 'currencies' ? (
              <CurrenciesPanel
                state={state}
                isDeveloper={isDeveloper}
                syncingRates={syncingRates}
                onCurrencyChange={handleCurrencyChange}
                onTogglePairLock={handleTogglePairLock}
                onToggleAutoSync={(enabled) =>
                  mutateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, autoSyncRates: enabled },
                  }))
                }
                onUpdateSyncSource={(sourceUrl, customOnly) =>
                  mutateState((prev) => ({
                    ...prev,
                    settings: {
                      ...prev.settings,
                      ratesSyncSource: sourceUrl,
                      syncCustomUrlOnly: customOnly,
                    },
                  }))
                }
                onUsdBaseChange={(base) =>
                  mutateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, usdReferenceBase: base },
                    rates: {
                      ...prev.rates,
                      USD: {
                        sell: Number(base.toFixed(2)),
                        buy: Number((base * 0.99).toFixed(2)),
                      },
                    },
                  }))
                }
                onSyncLiveRates={() => void handleSyncLiveRates()}
                onUpdateRate={(currency, side, value) => {
                  if (!Number.isFinite(value) || value <= 0) {
                    notify('error', 'سعر الصرف غير صالح', 'يجب إدخال قيمة رقمية أكبر من صفر.');
                    return;
                  }
                  mutateState((prev) => ({
                    ...prev,
                    rates: {
                      ...prev.rates,
                      [currency]: {
                        ...prev.rates[currency],
                        [side]: value,
                      },
                    },
                  }));
                }}
              />
            ) : null}

            {route.tab === 'reports_backup' ? (
              <ReportsBackupPanel
                state={state}
                subRoute={route.reportsSub}
                isDeveloper={isDeveloper}
                onSubRouteChange={(sub: ReportsSubRoute) => navigateTo({ ...route, reportsSub: sub })}
                onUpdateSchedule={(schedule: ScheduleConfig) =>
                  mutateState((prev) => ({ ...prev, schedule }))
                }
                onExportBackupJSON={handleExportBackupJSON}
                onRestoreBackupJSON={handleRestoreBackupJSON}
                onNotify={notify}
              />
            ) : null}

            {route.tab === 'settings' ? (
              <SettingsPanel
                state={state}
                isDeveloper={isDeveloper}
                cloudConnected={cloudConnected}
                cloudLabel={cloudLabel}
                onSaveStoreProfile={(storeName, ownerPhone, staffName) => {
                  mutateState((prev) => ({
                    ...prev,
                    staffName: staffName.trim() || prev.staffName,
                    settings: {
                      ...prev.settings,
                      storeName: storeName.trim() || prev.settings.storeName,
                      ownerPhone: ownerPhone.trim(),
                    },
                  }));
                  notify('success', 'تم حفظ بيانات المتجر بنجاح');
                }}
                onLanguageChange={(lang: AppLanguage) => {
                  mutateState((prev) => ({ ...prev, settings: { ...prev.settings, lang } }));
                  notify('info', 'تم تحديث لغة الواجهة');
                }}
                onThemeChange={(theme: AppTheme) => {
                  mutateState((prev) => ({ ...prev, settings: { ...prev.settings, theme } }));
                  notify('info', 'تم تطبيق المظهر الجديد');
                }}
                onToggleHaptics={(enabled) =>
                  mutateState((prev) => ({ ...prev, settings: { ...prev.settings, hapticsEnabled: enabled } }))
                }
                onToggleSound={(enabled) =>
                  mutateState((prev) => ({ ...prev, settings: { ...prev.settings, soundEnabled: enabled } }))
                }
                onTogglePairLock={handleTogglePairLock}
                onSyncAll={() => {
                  if (devUser) void flushCloudSave();
                  else notify('info', 'حفظك محفوظ محلياً', 'التزامن السحابي متاح بعد تسجيل دخول المطور.');
                }}
                onFactoryReset={handleFactoryReset}
              />
            ) : null}
          </div>
        )}
      </main>

      {/* Persistent Bottom Navigation Bar (kept visible in all views; no top back button!) */}
      <BottomNav
        activeTab={route.tab}
        subscriberConfig={cfg}
        isDeveloper={isDeveloper}
        cartCount={state.cart.length}
        onSelectTab={(tab) => openTab(tab)}
      />

      {/* Quick Search Modal */}
      <QuickSearchModal
        open={quickSearchOpen}
        state={state}
        onClose={() => setQuickSearchOpen(false)}
        onNavigate={openTab}
        onAddItemToCart={(code) => {
          handleAddToCart(code, 1);
          openTab('sales_inventory', 'pos');
        }}
      />

      {/* Barcode Camera Modal */}
      <BarcodeModal
        open={barcodeTarget !== null}
        onDetected={(code) => {
          if (barcodeTarget === 'pos') {
            setScannedPosCode(code);
            notify('success', `تمت قراءة الباركود: ${code}`);
          } else if (barcodeTarget === 'inventory') {
            setScannedInvCode(code);
            notify('success', `تم التقاط كود الصنف: ${code}`);
          }
        }}
        onClose={() => setBarcodeTarget(null)}
        onError={(title, detail) => notify('error', title, detail)}
      />

      {/* Hidden Developer Login & Full Independent Control Center */}
      <DeveloperPortalModal
        open={devModalOpen}
        devVerified={isDeveloper}
        devEmail={devUser?.email ?? null}
        authBusy={authBusy}
        authError={authError}
        state={state}
        cloudConnected={cloudConnected}
        cloudLabel={cloudLabel}
        syncingRates={syncingRates}
        onClose={() => setDevModalOpen(false)}
        onVerifyLogin={(email, password, mode) => void handleDevVerifyLogin(email, password, mode)}
        onClearAuthError={() => setAuthError(null)}
        onSignOutDev={() => void handleDevSignOut()}
        onUpdateSubscriberConfig={(subscriberConfig: SubscriberUiConfig) =>
          mutateState((prev) => ({
            ...prev,
            settings: { ...prev.settings, subscriberConfig },
          }))
        }
        onUpdateSubscribers={(subscribers: SubscriberRecord[]) =>
          mutateState((prev) => ({ ...prev, subscribers }))
        }
        onUpdatePaymentAccounts={(accounts: PaymentMethodConfig[], country?: CountryCode) =>
          mutateState((prev) => ({
            ...prev,
            settings: {
              ...prev.settings,
              country: country || prev.settings.country,
              paymentAccounts: accounts,
              payMethods: accounts.filter((a) => a.enabled).map((a) => a.label),
            },
          }))
        }
        onUpdateBilling={(billing: BillingConfig) =>
          mutateState((prev) => ({ ...prev, billing }))
        }
        onUpdateRatesConfig={(patch) =>
          mutateState((prev) => ({
            ...prev,
            settings: {
              ...prev.settings,
              ...patch,
            },
            rates: patch.usdReferenceBase
              ? {
                  ...prev.rates,
                  USD: {
                    sell: Number(patch.usdReferenceBase.toFixed(2)),
                    buy: Number((patch.usdReferenceBase * 0.99).toFixed(2)),
                  },
                }
              : prev.rates,
          }))
        }
        onSyncLiveRates={() => void handleSyncLiveRates()}
        onUpdateStoreMeta={(storeId, storeName) => {
          mutateState((prev) => ({
            ...prev,
            storeId,
            settings: { ...prev.settings, storeName },
          }));
          notify('success', 'تم تحديث معرّف واسم المتجر بنجاح');
        }}
        onForcePushCloud={() => void flushCloudSave()}
        onForcePullCloud={() => {
          const services = getFirebaseServices();
          if (!services || !devUser) {
            notify('warning', 'سجّل دخول المطور أولاً للسحب من السحابة');
            return;
          }
          void (async () => {
            try {
              const ref = doc(services.db, 'users', devUser.uid, 'stores', stateRef.current.storeId || 'store_default');
              const snap = await getDoc(ref);
              if (!snap.exists()) {
                notify('warning', 'لا توجد بيانات سحابية لهذا المعرّف');
                return;
              }
              const remote = snap.data();
              if (remote.schemaVersion !== 1 || !remote.data) {
                notify('error', 'إصدار بيانات السحابة غير متوافق');
                return;
              }
              cloudRevisionRef.current = Number(remote.revision) || 0;
              const hydrated = hydrateState({ ...remote.data, cart: [] });
              setState(hydrated);
              localStorage.setItem(STORAGE_KEY, JSON.stringify(hydrated));
              notify('success', 'تم سحب أحدث نسخة من السحابة بنجاح');
            } catch (err) {
              notify('error', 'تعذر السحب من السحابة', err instanceof Error ? err.message : undefined);
            }
          })();
        }}
        onExportBackupJSON={handleExportBackupJSON}
        onRestoreBackupJSON={handleRestoreBackupJSON}
        onNotify={notify}
      />
    </div>
  );
}
