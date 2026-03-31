import { en } from './en';
import { ar } from './ar';

export type TranslationKey = keyof typeof en;
export type Translations = typeof en;

export const translations = { en, ar };

export function t(lang: 'en' | 'ar', key: TranslationKey): string {
  return translations[lang][key] ?? translations['en'][key] ?? key;
}
