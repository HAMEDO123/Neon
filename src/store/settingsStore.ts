import { create } from 'zustand';
import type { CompanySettings, Language } from '../types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';

const defaultSettings: CompanySettings = {
  name: 'NEON Design & Programming',
  nameAr: 'شركة نيون للتصميم والبرمجة',
  logo: '',
  phone: '+966 50 000 0000',
  email: 'info@neon.sa',
  address: 'Riyadh, Saudi Arabia',
  addressAr: 'الرياض، المملكة العربية السعودية',
  website: 'www.neon.sa',
  vatNumber: '310000000000003',
  currency: 'SAR',
  defaultTaxRate: 15,
  invoicePrefix: 'INV',
  quotationPrefix: 'QUO',
  nextInvoiceNumber: 5,
  nextQuotationNumber: 4,
  defaultInvoiceNotes: 'Thank you for your business. Please make payment within the due date.',
  defaultQuotationNotes: 'This quotation is valid for 30 days from the issue date.',
  defaultTerms: 'Payment Terms: 50% upfront, 50% on delivery.\nAll prices are inclusive of VAT.\nAdditional revisions beyond scope will be quoted separately.',
  bankName: 'Al Rajhi Bank',
  bankAccount: '12345678901234',
  bankIban: 'SA0380000000608010167519',
};

interface SettingsStore {
  settings: CompanySettings;
  language: Language;
  updateSettings: (updates: Partial<CompanySettings>) => void;
  setLanguage: (lang: Language) => void;
  getNextInvoiceNumber: () => string;
  getNextQuotationNumber: () => string;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: loadFromStorage(STORAGE_KEYS.SETTINGS, defaultSettings),
  language: loadFromStorage(STORAGE_KEYS.LANGUAGE, 'ar' as Language),

  updateSettings: (updates) => {
    set((state) => {
      const newSettings = { ...state.settings, ...updates };
      saveToStorage(STORAGE_KEYS.SETTINGS, newSettings);
      return { settings: newSettings };
    });
  },

  setLanguage: (lang) => {
    saveToStorage(STORAGE_KEYS.LANGUAGE, lang);
    set({ language: lang });
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  },

  getNextInvoiceNumber: () => {
    const { settings } = get();
    const num = settings.nextInvoiceNumber;
    const year = new Date().getFullYear();
    const numStr = String(num).padStart(3, '0');
    return `${settings.invoicePrefix}-${year}-${numStr}`;
  },

  getNextQuotationNumber: () => {
    const { settings } = get();
    const num = settings.nextQuotationNumber;
    const year = new Date().getFullYear();
    const numStr = String(num).padStart(3, '0');
    return `${settings.quotationPrefix}-${year}-${numStr}`;
  },
}));
