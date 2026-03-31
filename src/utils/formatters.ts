import type { Currency } from '../types';

const currencySymbols: Record<Currency, string> = {
  SAR: 'ر.س',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AED: 'د.إ',
  KWD: 'د.ك',
  QAR: 'ر.ق',
  BHD: 'د.ب',
  OMR: 'ر.ع',
  JOD: 'د.أ',
  EGP: 'ج.م',
};

const currencyNames: Record<Currency, { en: string; ar: string }> = {
  SAR: { en: 'Saudi Riyal', ar: 'ريال سعودي' },
  USD: { en: 'US Dollar', ar: 'دولار أمريكي' },
  EUR: { en: 'Euro', ar: 'يورو' },
  GBP: { en: 'British Pound', ar: 'جنيه إسترليني' },
  AED: { en: 'UAE Dirham', ar: 'درهم إماراتي' },
  KWD: { en: 'Kuwaiti Dinar', ar: 'دينار كويتي' },
  QAR: { en: 'Qatari Riyal', ar: 'ريال قطري' },
  BHD: { en: 'Bahraini Dinar', ar: 'دينار بحريني' },
  OMR: { en: 'Omani Rial', ar: 'ريال عماني' },
  JOD: { en: 'Jordanian Dinar', ar: 'دينار أردني' },
  EGP: { en: 'Egyptian Pound', ar: 'جنيه مصري' },
};

export function getCurrencySymbol(currency: Currency): string {
  return currencySymbols[currency] || currency;
}

export function getCurrencyName(currency: Currency, lang: 'en' | 'ar' = 'en'): string {
  return currencyNames[currency]?.[lang] || currency;
}

export function formatCurrency(amount: number, currency: Currency, lang: 'en' | 'ar' = 'en'): string {
  const symbol = getCurrencySymbol(currency);
  const formatted = amount.toLocaleString(lang === 'ar' ? 'ar-SA' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (lang === 'ar') {
    return `${formatted} ${symbol}`;
  }
  return `${symbol}${formatted}`;
}

export function formatDate(dateStr: string, lang: 'en' | 'ar' = 'en'): string {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toISOString().split('T')[0];
  } catch {
    return dateStr;
  }
}

export function today(): string {
  return new Date().toISOString().split('T')[0];
}

export function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr + 'T00:00:00');
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

export const currencies: Currency[] = ['SAR', 'USD', 'EUR', 'GBP', 'AED', 'KWD', 'QAR', 'BHD', 'OMR', 'JOD', 'EGP'];
