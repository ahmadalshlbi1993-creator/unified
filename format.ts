import type { CurrencyRate } from '../types/store';

export function formatNum(value: number, maxDecimals = 2): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return num.toLocaleString('en-US', {
    maximumFractionDigits: maxDecimals,
  });
}

export function formatRate(value: number): string {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return '0';
  if (num >= 1000) return num.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (num >= 1) return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return num.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

export function csvEscape(v: unknown): string {
  let s = String(v ?? '');
  if (/^[\u0000-\u0020]*[=+\-@]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getReportDateKey(iso?: string, label?: string): string {
  if (iso) {
    const d = new Date(iso);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  }
  const m = String(label || '').match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : '';
}

export function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' });
}

export function nowFullLabel(): string {
  return new Date().toLocaleString('ar-SY');
}

export function nowDateLabel(): string {
  return new Date().toLocaleDateString('ar-SY');
}

export const DEFAULT_MARKET_RATES_URL = 'https://open.er-api.com/v6/latest/USD';

export interface LiveRatesSyncOptions {
  pinnedCodes?: string[];
  customUrlOnly?: boolean;
  sourceUrl?: string;
}

export interface LiveRatesSyncResult {
  rates: Record<string, CurrencyRate>;
  updatedCount: number;
  skippedCodes: string[];
  sourceLabel: string;
  syncedAt: string;
  syncedUsdBase?: number;
}

function roundNormalizedRate(val: number): number {
  return val >= 1000 ? Math.round(val) : Number(val.toFixed(val >= 10 ? 2 : 4));
}

function applyParsedRate(
  nextRates: Record<string, CurrencyRate>,
  code: string,
  buy: number,
  sell: number,
  syncedAt: string,
) {
  nextRates[code] = {
    sell: Math.max(0.0001, roundNormalizedRate(sell)),
    buy: Math.max(0.0001, roundNormalizedRate(buy)),
    updatedAt: syncedAt,
  };
}

function tryDecodeShareRatesLink(rawUrl: string): Record<string, { sell: number; buy?: number }> | null {
  try {
    const u = new URL(rawUrl);
    const param = u.searchParams.get('rates');
    if (!param) return null;
    const parsed = JSON.parse(decodeURIComponent(escape(atob(param))));
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as Record<string, { sell: number; buy?: number }>;
  } catch {
    return null;
  }
}

export async function fetchSyncedLiveRates(
  currentRates: Record<string, CurrencyRate>,
  usdReferenceBase: number,
  options: LiveRatesSyncOptions = {},
): Promise<LiveRatesSyncResult> {
  const pinnedSet = new Set((options.pinnedCodes || []).map((c) => c.toUpperCase()));
  const trimmedSource = (options.sourceUrl || '').trim();
  const customOnly = Boolean(options.customUrlOnly);

  if (customOnly && !trimmedSource) {
    throw new Error('فعّلت خيار «المزامنة من الرابط المخصص فقط» ولكن حقل الرابط فارغ. أضف رابطاً صحيحاً أولاً.');
  }

  const targetUrl = trimmedSource || DEFAULT_MARKET_RATES_URL;
  const sourceLabel = trimmedSource ? 'الرابط المخصص' : 'أسعار السوق العالمية';
  const syncedAt = new Date().toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' });
  const nextRates: Record<string, CurrencyRate> = { ...currentRates };
  const skippedCodes: string[] = [];
  let updatedCount = 0;

  // 1) Support direct Tajer Pro ?rates=... share links (auto-normalized to the new scale)
  const shareMap = tryDecodeShareRatesLink(targetUrl);
  if (shareMap) {
    const shareUsd = Number(shareMap.USD?.sell);
    const shareIsOldScale = Number.isFinite(shareUsd) && shareUsd >= 1000;
    let syncedUsdBase: number | undefined;
    for (const code of Object.keys(currentRates)) {
      if (code === 'SYP_NEW') continue;
      if (pinnedSet.has(code.toUpperCase())) {
        skippedCodes.push(code);
        continue;
      }
      if (code === 'SYP') {
        applyParsedRate(nextRates, 'SYP', 1, 1, syncedAt);
        continue;
      }
      const entry = shareMap[code];
      const rawSell = Number(entry?.sell);
      const rawBuy = Number(entry?.buy ?? rawSell);
      if (Number.isFinite(rawSell) && rawSell > 0) {
        const sell = shareIsOldScale ? rawSell / 100 : rawSell;
        const buy = shareIsOldScale
          ? (Number.isFinite(rawBuy) && rawBuy > 0 ? rawBuy : rawSell) / 100
          : Number.isFinite(rawBuy) && rawBuy > 0
            ? rawBuy
            : rawSell;
        applyParsedRate(nextRates, code, buy, sell, syncedAt);
        if (code === 'USD') syncedUsdBase = nextRates.USD.sell;
        updatedCount += 1;
      }
    }
    if (updatedCount === 0 && skippedCodes.length === 0) {
      throw new Error('الرابط المخصص لا يحتوي على أسعار عملات متوافقة.');
    }
    return {
      rates: nextRates,
      updatedCount,
      skippedCodes,
      sourceLabel: 'رابط مشاركة الأسعار',
      syncedAt,
      syncedUsdBase,
    };
  }

  // Validate URL format before fetching
  try {
    const parsedUrl = new URL(targetUrl);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new Error('invalid-protocol');
    }
  } catch {
    throw new Error('صيغة الرابط غير صالحة. يجب أن يبدأ الرابط بـ https:// أو http://');
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 9500);
  try {
    const res = await fetch(targetUrl, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`تعذر الوصول إلى ${sourceLabel} (رمز الاستجابة ${res.status})`);
    }
    const payload = (await res.json()) as Record<string, unknown>;
    if (!payload || typeof payload !== 'object') {
      throw new Error('البيانات المستلمة من الرابط ليست بصيغة JSON صالحة.');
    }

    const rawFallbackUsd =
      Number.isFinite(usdReferenceBase) && usdReferenceBase > 0
        ? usdReferenceBase
        : currentRates.USD?.sell || 150;
    const normalizedBaseUsd = rawFallbackUsd >= 1000 ? rawFallbackUsd / 100 : rawFallbackUsd;

    const rawRatesObj =
      payload.rates && typeof payload.rates === 'object'
        ? (payload.rates as Record<string, unknown>)
        : payload;

    const sampleEntry = Object.entries(rawRatesObj).find(([k]) => k in currentRates)?.[1];
    const isObjectPairFormat =
      sampleEntry !== null &&
      typeof sampleEntry === 'object' &&
      'sell' in (sampleEntry as Record<string, unknown>);

    const usdNumericVal = Number(rawRatesObj.USD);
    const isRelativeToUsdApi = !isObjectPairFormat && usdNumericVal === 1;

    // Detect old 100x scale in custom object-pair or direct numeric JSON payloads
    const objPairUsdSell = Number((rawRatesObj.USD as { sell?: unknown } | undefined)?.sell);
    const isOldScalePayload = isObjectPairFormat
      ? Number.isFinite(objPairUsdSell) && objPairUsdSell >= 1000
      : !isRelativeToUsdApi && Number.isFinite(usdNumericVal) && usdNumericVal >= 1000;

    // Bank mid-rate cross calculation with symmetric ±0.5% buy/sell spread
    const BANK_HALF_SPREAD = 0.005;
    const rawApiSyp = Number(rawRatesObj.SYP);
    const liveUsdFromApi =
      isRelativeToUsdApi && Number.isFinite(rawApiSyp) && rawApiSyp > 0
        ? rawApiSyp >= 1000
          ? rawApiSyp / 100
          : rawApiSyp
        : null;
    const usdIsPinned = pinnedSet.has('USD');
    const effectiveBaseUsd =
      !usdIsPinned && liveUsdFromApi !== null ? liveUsdFromApi : normalizedBaseUsd;
    let syncedUsdBase: number | undefined;

    for (const code of Object.keys(currentRates)) {
      if (code === 'SYP_NEW') continue;
      if (pinnedSet.has(code.toUpperCase())) {
        skippedCodes.push(code);
        continue;
      }

      if (code === 'SYP') {
        applyParsedRate(nextRates, 'SYP', 1, 1, syncedAt);
        continue;
      }

      if (isObjectPairFormat) {
        const entry = rawRatesObj[code] as { sell?: unknown; buy?: unknown } | undefined;
        const rawSell = Number(entry?.sell);
        const rawBuy = Number(entry?.buy ?? rawSell);
        if (Number.isFinite(rawSell) && rawSell > 0) {
          const sell = isOldScalePayload ? rawSell / 100 : rawSell;
          const buy = isOldScalePayload
            ? (Number.isFinite(rawBuy) && rawBuy > 0 ? rawBuy : rawSell) / 100
            : Number.isFinite(rawBuy) && rawBuy > 0
              ? rawBuy
              : rawSell;
          applyParsedRate(nextRates, code, buy, sell, syncedAt);
          if (code === 'USD') syncedUsdBase = nextRates.USD.sell;
          updatedCount += 1;
        }
        continue;
      }

      if (isRelativeToUsdApi) {
        if (code === 'USD') {
          applyParsedRate(
            nextRates,
            'USD',
            effectiveBaseUsd * (1 - BANK_HALF_SPREAD),
            effectiveBaseUsd * (1 + BANK_HALF_SPREAD),
            syncedAt,
          );
          syncedUsdBase = roundNormalizedRate(effectiveBaseUsd);
          updatedCount += 1;
          continue;
        }
        const perUsd = Number(rawRatesObj[code]);
        if (Number.isFinite(perUsd) && perUsd > 0) {
          const midRate = effectiveBaseUsd / perUsd;
          applyParsedRate(
            nextRates,
            code,
            midRate * (1 - BANK_HALF_SPREAD),
            midRate * (1 + BANK_HALF_SPREAD),
            syncedAt,
          );
          updatedCount += 1;
        }
        continue;
      }

      const rawDirectVal = Number(rawRatesObj[code]);
      if (Number.isFinite(rawDirectVal) && rawDirectVal > 0) {
        const midRate = isOldScalePayload ? rawDirectVal / 100 : rawDirectVal;
        applyParsedRate(
          nextRates,
          code,
          midRate * (1 - BANK_HALF_SPREAD),
          midRate * (1 + BANK_HALF_SPREAD),
          syncedAt,
        );
        if (code === 'USD') syncedUsdBase = roundNormalizedRate(midRate);
        updatedCount += 1;
      }
    }

    if (updatedCount === 0 && skippedCodes.length === 0) {
      throw new Error('لم يتم العثور على عملات معروفة داخل استجابة الرابط المخصص.');
    }

    return { rates: nextRates, updatedCount, skippedCodes, sourceLabel, syncedAt, syncedUsdBase };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(`انتهت مهلة الاتصال بـ ${sourceLabel}؛ تحقق من جودة الإنترنت أو صلاحية الرابط.`);
    }
    if (err instanceof Error) {
      throw new Error(err.message || `فشل الاتصال بـ ${sourceLabel}`);
    }
    throw new Error('فشلت مزامنة أسعار العملات لسبب غير متوقع');
  } finally {
    window.clearTimeout(timeout);
  }
}

export function encodeRatesShareLink(rates: Record<string, CurrencyRate>): string {
  const compact = Object.fromEntries(
    Object.entries(rates).map(([k, v]) => [k, { sell: v.sell, buy: v.buy }]),
  );
  const enc = btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
  return `${window.location.origin}${window.location.pathname}?rates=${enc}`;
}

export function decodeRatesFromUrl(): Record<string, CurrencyRate> | null {
  try {
    const param = new URLSearchParams(window.location.search).get('rates');
    if (!param) return null;
    const parsed = JSON.parse(decodeURIComponent(escape(atob(param))));
    if (!parsed || typeof parsed !== 'object') return null;
    const rawMap = parsed as Record<string, CurrencyRate>;
    const usdSell = Number(rawMap.USD?.sell);
    const isOldScale = Number.isFinite(usdSell) && usdSell >= 1000;
    const normalized: Record<string, CurrencyRate> = {};
    for (const [code, entry] of Object.entries(rawMap)) {
      if (code === 'SYP_NEW') continue;
      if (code === 'SYP') {
        normalized.SYP = { sell: 1, buy: 1 };
        continue;
      }
      const rawSell = Number(entry?.sell);
      const rawBuy = Number(entry?.buy ?? rawSell);
      if (Number.isFinite(rawSell) && rawSell > 0) {
        const sell = isOldScale ? rawSell / 100 : rawSell;
        const buy = isOldScale
          ? (Number.isFinite(rawBuy) && rawBuy > 0 ? rawBuy : rawSell) / 100
          : Number.isFinite(rawBuy) && rawBuy > 0
            ? rawBuy
            : rawSell;
        normalized[code] = {
          sell: Math.max(0.0001, roundNormalizedRate(sell)),
          buy: Math.max(0.0001, roundNormalizedRate(buy)),
        };
      }
    }
    return normalized;
  } catch {
    return null;
  }
}
