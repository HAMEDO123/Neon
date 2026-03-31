import { create } from 'zustand';
import type { Invoice, InvoiceStatus } from '../types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { sampleInvoices } from '../utils/sampleData';
import { v4 as uuid } from 'uuid';

interface InvoiceStore {
  invoices: Invoice[];
  addInvoice: (invoice: Invoice) => void;
  updateInvoice: (id: string, updates: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  getInvoice: (id: string) => Invoice | undefined;
  duplicateInvoice: (id: string, newNumber: string) => Invoice | null;
}

function loadInvoices(): Invoice[] {
  const stored = loadFromStorage<Invoice[] | null>(STORAGE_KEYS.INVOICES, null);
  if (stored && stored.length > 0) return stored;
  saveToStorage(STORAGE_KEYS.INVOICES, sampleInvoices);
  return sampleInvoices;
}

export const useInvoiceStore = create<InvoiceStore>((set, get) => ({
  invoices: loadInvoices(),

  addInvoice: (invoice) => {
    set((state) => {
      const invoices = [invoice, ...state.invoices];
      saveToStorage(STORAGE_KEYS.INVOICES, invoices);
      return { invoices };
    });
  },

  updateInvoice: (id, updates) => {
    set((state) => {
      const invoices = state.invoices.map((inv) =>
        inv.id === id ? { ...inv, ...updates, updatedAt: new Date().toISOString() } : inv
      );
      saveToStorage(STORAGE_KEYS.INVOICES, invoices);
      return { invoices };
    });
  },

  deleteInvoice: (id) => {
    set((state) => {
      const invoices = state.invoices.filter((inv) => inv.id !== id);
      saveToStorage(STORAGE_KEYS.INVOICES, invoices);
      return { invoices };
    });
  },

  getInvoice: (id) => get().invoices.find((inv) => inv.id === id),

  duplicateInvoice: (id, newNumber) => {
    const { invoices, addInvoice } = get();
    const original = invoices.find((inv) => inv.id === id);
    if (!original) return null;
    const now = new Date().toISOString();
    const duplicate: Invoice = {
      ...original,
      id: uuid(),
      number: newNumber,
      status: 'draft' as InvoiceStatus,
      createdAt: now,
      updatedAt: now,
      lineItems: original.lineItems.map((item) => ({ ...item, id: uuid() })),
    };
    addInvoice(duplicate);
    return duplicate;
  },
}));
