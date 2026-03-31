import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, Eye, ArrowLeft, ArrowRight } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import { useInvoiceStore } from '../../store/invoiceStore';
import { useSettingsStore } from '../../store/settingsStore';
import { t } from '../../i18n';
import type { Invoice, InvoiceStatus, Currency } from '../../types';
import { recalculate } from '../../utils/calculations';
import { today, addDays, currencies } from '../../utils/formatters';
import { Button } from '../../components/ui/Button';
import { Input, TextArea, Select } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { LineItemsTable } from '../../components/invoice/LineItemsTable';
import { InvoicePreview } from '../../components/invoice/InvoicePreview';
import { exportToPDF } from '../../utils/pdf';

const statusOptions: { value: InvoiceStatus; label: string }[] = [
  { value: 'draft', label: 'Draft / مسودة' },
  { value: 'sent', label: 'Sent / مُرسلة' },
  { value: 'paid', label: 'Paid / مدفوعة' },
  { value: 'overdue', label: 'Overdue / متأخرة' },
];

function emptyInvoice(num: string, settings: any): Invoice {
  const t = today();
  return {
    id: uuid(),
    number: num,
    issueDate: t,
    dueDate: addDays(t, 30),
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    clientAddress: '',
    projectName: '',
    notes: settings.defaultInvoiceNotes || '',
    currency: settings.currency as Currency,
    taxRate: settings.defaultTaxRate ?? 15,
    discountRate: 0,
    discountType: 'percentage',
    status: 'draft' as InvoiceStatus,
    lineItems: [],
    subtotal: 0,
    discountAmount: 0,
    taxAmount: 0,
    total: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function InvoiceForm() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === 'new';
  const { invoices, addInvoice, updateInvoice } = useInvoiceStore();
  const { settings, language, getNextInvoiceNumber, updateSettings } = useSettingsStore();
  const navigate = useNavigate();
  const isRtl = language === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [form, setForm] = useState<Invoice>(() =>
    isNew
      ? emptyInvoice(getNextInvoiceNumber(), settings)
      : invoices.find((i) => i.id === id) ?? emptyInvoice(getNextInvoiceNumber(), settings)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPreview, setShowPreview] = useState(false);
  const [exporting, setExporting] = useState(false);
  const previewRef = React.useRef<HTMLDivElement>(null);

  // Recalculate totals when line items or rates change
  useEffect(() => {
    const calc = recalculate(form.lineItems, form.taxRate, form.discountRate, form.discountType);
    setForm((prev) => ({ ...prev, ...calc }));
  }, [form.lineItems, form.taxRate, form.discountRate, form.discountType]);

  const set = (field: keyof Invoice, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => { const e = { ...prev }; delete e[field]; return e; });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.clientName.trim()) e.clientName = t(language, 'required');
    if (!form.issueDate) e.issueDate = t(language, 'required');
    if (!form.dueDate) e.dueDate = t(language, 'required');
    if (form.lineItems.length === 0) e.lineItems = language === 'ar' ? 'أضف بنداً واحداً على الأقل' : 'Add at least one item';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const now = new Date().toISOString();
    if (isNew) {
      addInvoice({ ...form, createdAt: now, updatedAt: now });
      updateSettings({ nextInvoiceNumber: settings.nextInvoiceNumber + 1 });
    } else {
      updateInvoice(form.id, { ...form, updatedAt: now });
    }
    navigate('/invoices');
  };

  const handleExportPDF = async () => {
    if (!previewRef.current) return;
    setExporting(true);
    try {
      await exportToPDF(previewRef.current, `${form.number}.pdf`);
    } catch {}
    setExporting(false);
  };

  const currencyOptions = currencies.map((c) => ({ value: c, label: c }));

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/invoices')}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
          >
            <BackIcon className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {isNew ? t(language, 'createInvoice') : t(language, 'editInvoice')}
            </h2>
            <p className="text-xs text-slate-500">{form.number}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<Eye className="w-4 h-4" />}
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview
              ? (language === 'ar' ? 'إخفاء المعاينة' : 'Hide Preview')
              : (language === 'ar' ? 'معاينة' : 'Preview')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Save className="w-4 h-4" />}
            onClick={handleSave}
          >
            {t(language, 'save')}
          </Button>
        </div>
      </div>

      {showPreview ? (
        // Preview Mode
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <InvoicePreview invoice={form} settings={settings} language={language} previewRef={previewRef} />
          </div>
          <div className="flex items-center gap-3 justify-end no-print">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              {t(language, 'print')}
            </Button>
            <Button variant="primary" size="sm" loading={exporting} onClick={handleExportPDF}>
              {t(language, 'download')}
            </Button>
          </div>
        </div>
      ) : (
        // Edit Mode
        <div className="space-y-5">
          {/* Invoice Details */}
          <Card>
            <h3 className="text-sm font-semibold text-slate-700 mb-4 pb-2 border-b border-slate-100">
              {t(language, 'invoiceDetails')}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <Input
                label={t(language, 'invoiceNumber')}
                value={form.number}
                onChange={(e) => set('number', e.target.value)}
                required
              />
              <Input
                label={t(language, 'invoiceDate')}
                type="date"
                value={form.issueDate}
                onChange={(e) => set('issueDate', e.target.value)}
                error={errors.issueDate}
                required
              />
              <Input
                label={t(language, 'dueDate')}
                type="date"
                value={form.dueDate}
                onChange={(e) => set('dueDate', e.target.value)}
                error={errors.dueDate}
                required
              />
              <Select
                label={t(language, 'status')}
                value={form.status}
                onChange={(e) => set('status', e.target.value as InvoiceStatus)}
                options={statusOptions}
              />
              <Select
                label={t(language, 'currency')}
                value={form.currency}
                onChange={(e) => set('currency', e.target.value as Currency)}
                options={currencyOptions}
              />
              <Input
                label={t(language, 'projectName')}
                value={form.projectName}
                onChange={(e) => set('projectName', e.target.value)}
                placeholder={language === 'ar' ? 'اسم المشروع' : 'Project name'}
              />
            </div>
          </Card>

          {/* Client Details */}
          <Card>
            <h3 className="text-sm font-semibold text-slate-700 mb-4 pb-2 border-b border-slate-100">
              {t(language, 'clientDetails')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t(language, 'clientName')}
                value={form.clientName}
                onChange={(e) => set('clientName', e.target.value)}
                error={errors.clientName}
                required
                placeholder={language === 'ar' ? 'اسم العميل أو الشركة' : 'Client or company name'}
              />
              <Input
                label={t(language, 'clientPhone')}
                value={form.clientPhone}
                onChange={(e) => set('clientPhone', e.target.value)}
                placeholder="+966 5x xxx xxxx"
                type="tel"
              />
              <Input
                label={t(language, 'clientEmail')}
                value={form.clientEmail}
                onChange={(e) => set('clientEmail', e.target.value)}
                placeholder="email@example.com"
                type="email"
              />
              <Input
                label={t(language, 'clientAddress')}
                value={form.clientAddress}
                onChange={(e) => set('clientAddress', e.target.value)}
                placeholder={language === 'ar' ? 'عنوان العميل' : 'Client address'}
              />
            </div>
          </Card>

          {/* Line Items */}
          <Card>
            <h3 className="text-sm font-semibold text-slate-700 mb-4 pb-2 border-b border-slate-100">
              {t(language, 'lineItems')}
            </h3>
            <LineItemsTable
              items={form.lineItems}
              onChange={(items) => set('lineItems', items)}
              currency={form.currency}
            />
            {errors.lineItems && <p className="text-xs text-red-500 mt-2">{errors.lineItems}</p>}
          </Card>

          {/* Pricing */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Card>
              <h3 className="text-sm font-semibold text-slate-700 mb-4 pb-2 border-b border-slate-100">
                {language === 'ar' ? 'الخصم والضريبة' : 'Discount & Tax'}
              </h3>
              <div className="space-y-4">
                <Select
                  label={t(language, 'discountType')}
                  value={form.discountType}
                  onChange={(e) => set('discountType', e.target.value as 'percentage' | 'fixed')}
                  options={[
                    { value: 'percentage', label: t(language, 'percentage') },
                    { value: 'fixed', label: t(language, 'fixedAmount') },
                  ]}
                />
                <Input
                  label={t(language, 'discountRate')}
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.discountRate}
                  onChange={(e) => set('discountRate', parseFloat(e.target.value) || 0)}
                />
                <Input
                  label={t(language, 'taxRate')}
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.taxRate}
                  onChange={(e) => set('taxRate', parseFloat(e.target.value) || 0)}
                />
              </div>
            </Card>

            {/* Totals Summary */}
            <Card>
              <h3 className="text-sm font-semibold text-slate-700 mb-4 pb-2 border-b border-slate-100">
                {language === 'ar' ? 'ملخص المبالغ' : 'Summary'}
              </h3>
              <div className="space-y-3">
                <SummaryRow label={t(language, 'subtotal')} value={form.subtotal} currency={form.currency} lang={language} />
                {form.discountAmount > 0 && (
                  <SummaryRow label={t(language, 'discount')} value={-form.discountAmount} currency={form.currency} lang={language} red />
                )}
                {form.taxRate > 0 && (
                  <SummaryRow label={`${t(language, 'tax')} (${form.taxRate}%)`} value={form.taxAmount} currency={form.currency} lang={language} />
                )}
                <div className="border-t border-slate-200 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-800">{t(language, 'grandTotal')}</span>
                    <span className="text-xl font-extrabold text-violet-700">
                      {new Intl.NumberFormat().format(form.total)} {form.currency}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Notes */}
          <Card>
            <TextArea
              label={t(language, 'notes')}
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              rows={3}
              placeholder={language === 'ar' ? 'ملاحظات للعميل...' : 'Notes for the client...'}
            />
          </Card>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3">
            <Button variant="outline" onClick={() => navigate('/invoices')}>{t(language, 'cancel')}</Button>
            <Button variant="primary" icon={<Save className="w-4 h-4" />} onClick={handleSave}>
              {t(language, 'save')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryRow({ label, value, currency, red }: { label: string; value: number; currency: string; lang?: 'en' | 'ar'; red?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-slate-500">{label}</span>
      <span className={`text-sm font-semibold ${red ? 'text-red-600' : 'text-slate-700'}`}>
        {value < 0 ? '- ' : ''}{Math.abs(value).toLocaleString()} {currency}
      </span>
    </div>
  );
}
