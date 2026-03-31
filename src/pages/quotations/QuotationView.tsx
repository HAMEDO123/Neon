import { useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Edit2, Download, Printer, Trash2, Copy, ArrowLeft, ArrowRight, RefreshCw } from 'lucide-react';
import { useQuotationStore } from '../../store/quotationStore';
import { useInvoiceStore } from '../../store/invoiceStore';
import { useSettingsStore } from '../../store/settingsStore';
import { t } from '../../i18n';
import { Button } from '../../components/ui/Button';
import { QuotationPreview } from '../../components/quotation/QuotationPreview';
import { ConfirmModal } from '../../components/ui/Modal';
import { exportToPDF } from '../../utils/pdf';
import { v4 as uuid } from 'uuid';
import { recalculate } from '../../utils/calculations';
import type { Invoice } from '../../types';

export function QuotationView() {
  const { id } = useParams<{ id: string }>();
  const { quotations, deleteQuotation, addQuotation, updateQuotation } = useQuotationStore();
  const { addInvoice } = useInvoiceStore();
  const { settings, language, getNextInvoiceNumber, getNextQuotationNumber, updateSettings } = useSettingsStore();
  const navigate = useNavigate();
  const isRtl = language === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const previewRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showConvert, setShowConvert] = useState(false);

  const quotation = quotations.find((q) => q.id === id);

  if (!quotation) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-slate-500 text-lg font-medium mb-4">
          {language === 'ar' ? 'عرض السعر غير موجود' : 'Quotation not found'}
        </p>
        <Button variant="outline" onClick={() => navigate('/quotations')}>{t(language, 'back')}</Button>
      </div>
    );
  }

  const handleExportPDF = async () => {
    if (!previewRef.current) return;
    setExporting(true);
    try {
      await exportToPDF(previewRef.current, `${quotation.number}.pdf`);
    } catch {}
    setExporting(false);
  };

  const handleDuplicate = () => {
    const newNum = getNextQuotationNumber();
    const now = new Date().toISOString();
    const newQ = {
      ...quotation,
      id: uuid(),
      number: newNum,
      status: 'draft' as const,
      createdAt: now,
      updatedAt: now,
      convertedToInvoiceId: undefined,
      lineItems: quotation.lineItems.map((item) => ({ ...item, id: uuid() })),
    };
    addQuotation(newQ);
    updateSettings({ nextQuotationNumber: settings.nextQuotationNumber + 1 });
    navigate(`/quotations/${newQ.id}`);
  };

  const handleConvert = () => {
    const invNum = getNextInvoiceNumber();
    const now = new Date().toISOString();
    const calc = recalculate(quotation.lineItems, quotation.taxRate, quotation.discountRate, quotation.discountType);
    const newInvoice: Invoice = {
      id: uuid(),
      number: invNum,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      clientName: quotation.clientName,
      clientPhone: quotation.clientPhone,
      clientEmail: quotation.clientEmail,
      clientAddress: quotation.clientAddress,
      projectName: quotation.projectName,
      notes: quotation.notes,
      currency: quotation.currency,
      taxRate: quotation.taxRate,
      discountRate: quotation.discountRate,
      discountType: quotation.discountType,
      status: 'draft',
      lineItems: quotation.lineItems.map((item) => ({ ...item, id: uuid() })),
      ...calc,
      createdAt: now,
      updatedAt: now,
    };
    addInvoice(newInvoice);
    updateQuotation(quotation.id, { status: 'accepted', convertedToInvoiceId: newInvoice.id });
    updateSettings({ nextInvoiceNumber: settings.nextInvoiceNumber + 1 });
    navigate(`/invoices/${newInvoice.id}`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between no-print">
        <button
          onClick={() => navigate('/quotations')}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
        >
          <BackIcon className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          {!quotation.convertedToInvoiceId && (
            <Button variant="success" size="sm" icon={<RefreshCw className="w-4 h-4" />} onClick={() => setShowConvert(true)}>
              {t(language, 'convertToInvoice')}
            </Button>
          )}
          <Button variant="outline" size="sm" icon={<Copy className="w-4 h-4" />} onClick={handleDuplicate}>
            {t(language, 'duplicate')}
          </Button>
          <Button variant="outline" size="sm" icon={<Edit2 className="w-4 h-4" />} onClick={() => navigate(`/quotations/${id}/edit`)}>
            {t(language, 'edit')}
          </Button>
          <Button variant="outline" size="sm" icon={<Printer className="w-4 h-4" />} onClick={() => window.print()}>
            {t(language, 'print')}
          </Button>
          <Button variant="primary" size="sm" loading={exporting} icon={<Download className="w-4 h-4" />} onClick={handleExportPDF}>
            {t(language, 'download')}
          </Button>
          <Button variant="danger" size="sm" icon={<Trash2 className="w-4 h-4" />} onClick={() => setShowDelete(true)}>
            {t(language, 'delete')}
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden print-area">
        <div ref={previewRef}>
          <QuotationPreview quotation={quotation} settings={settings} language={language} />
        </div>
      </div>

      <ConfirmModal
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={() => { deleteQuotation(quotation.id); navigate('/quotations'); }}
        title={t(language, 'deleteConfirmTitle')}
        message={t(language, 'deleteQuotationConfirm')}
        confirmLabel={t(language, 'delete')}
        cancelLabel={t(language, 'cancel')}
      />

      <ConfirmModal
        isOpen={showConvert}
        onClose={() => setShowConvert(false)}
        onConfirm={handleConvert}
        title={t(language, 'convertConfirmTitle')}
        message={t(language, 'convertConfirmMessage')}
        confirmLabel={t(language, 'convertToInvoice')}
        cancelLabel={t(language, 'cancel')}
        variant="primary"
      />
    </div>
  );
}
