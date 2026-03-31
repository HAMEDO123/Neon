export type Currency = 'SAR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'KWD' | 'QAR' | 'BHD' | 'OMR' | 'JOD' | 'EGP';

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';
export type QuotationStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  unit: string;
  total: number;
}

export interface Invoice {
  id: string;
  number: string;
  issueDate: string;
  dueDate: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  clientAddress: string;
  projectName: string;
  notes: string;
  currency: Currency;
  taxRate: number;
  discountRate: number;
  discountType: 'percentage' | 'fixed';
  status: InvoiceStatus;
  lineItems: LineItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface Quotation {
  id: string;
  number: string;
  issueDate: string;
  expiryDate: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  clientAddress: string;
  projectName: string;
  notes: string;
  terms: string;
  currency: Currency;
  taxRate: number;
  discountRate: number;
  discountType: 'percentage' | 'fixed';
  status: QuotationStatus;
  lineItems: LineItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  convertedToInvoiceId?: string;
}

export interface CompanySettings {
  name: string;
  nameAr: string;
  logo: string;
  phone: string;
  email: string;
  address: string;
  addressAr: string;
  website: string;
  vatNumber: string;
  currency: Currency;
  defaultTaxRate: number;
  invoicePrefix: string;
  quotationPrefix: string;
  nextInvoiceNumber: number;
  nextQuotationNumber: number;
  defaultInvoiceNotes: string;
  defaultQuotationNotes: string;
  defaultTerms: string;
  bankName: string;
  bankAccount: string;
  bankIban: string;
}

export type Language = 'en' | 'ar';

export interface AppState {
  language: Language;
}
