import { create } from 'zustand';
import type { Quotation, QuotationStatus } from '../types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { sampleQuotations } from '../utils/sampleData';
import { v4 as uuid } from 'uuid';

interface QuotationStore {
  quotations: Quotation[];
  addQuotation: (quotation: Quotation) => void;
  updateQuotation: (id: string, updates: Partial<Quotation>) => void;
  deleteQuotation: (id: string) => void;
  getQuotation: (id: string) => Quotation | undefined;
  duplicateQuotation: (id: string, newNumber: string) => Quotation | null;
}

function loadQuotations(): Quotation[] {
  const stored = loadFromStorage<Quotation[] | null>(STORAGE_KEYS.QUOTATIONS, null);
  if (stored && stored.length > 0) return stored;
  saveToStorage(STORAGE_KEYS.QUOTATIONS, sampleQuotations);
  return sampleQuotations;
}

export const useQuotationStore = create<QuotationStore>((set, get) => ({
  quotations: loadQuotations(),

  addQuotation: (quotation) => {
    set((state) => {
      const quotations = [quotation, ...state.quotations];
      saveToStorage(STORAGE_KEYS.QUOTATIONS, quotations);
      return { quotations };
    });
  },

  updateQuotation: (id, updates) => {
    set((state) => {
      const quotations = state.quotations.map((q) =>
        q.id === id ? { ...q, ...updates, updatedAt: new Date().toISOString() } : q
      );
      saveToStorage(STORAGE_KEYS.QUOTATIONS, quotations);
      return { quotations };
    });
  },

  deleteQuotation: (id) => {
    set((state) => {
      const quotations = state.quotations.filter((q) => q.id !== id);
      saveToStorage(STORAGE_KEYS.QUOTATIONS, quotations);
      return { quotations };
    });
  },

  getQuotation: (id) => get().quotations.find((q) => q.id === id),

  duplicateQuotation: (id, newNumber) => {
    const { quotations, addQuotation } = get();
    const original = quotations.find((q) => q.id === id);
    if (!original) return null;
    const now = new Date().toISOString();
    const duplicate: Quotation = {
      ...original,
      id: uuid(),
      number: newNumber,
      status: 'draft' as QuotationStatus,
      createdAt: now,
      updatedAt: now,
      convertedToInvoiceId: undefined,
      lineItems: original.lineItems.map((item) => ({ ...item, id: uuid() })),
    };
    addQuotation(duplicate);
    return duplicate;
  },
}));
