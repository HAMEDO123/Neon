import { useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Edit2, Download, Printer, Trash2, Copy, ArrowLeft, ArrowRight } from 'lucide-react';
import { useInvoiceStore } from '../../store/invoiceStore';
import { useSettingsStore } from '../../store/settingsStore';
import { t } from '../../i18n';
import { Button } from '../../components/ui/Button';
import { InvoicePreview } from '../../components/invoice/InvoicePreview';
import { ConfirmModal } from '../../components/ui/Modal';
import { exportToPDF } from '../../utils/pdf';
import { v4 as uuid } from 'uuid';

export function InvoiceView() {
  const { id } = useParams<{ id: string }>();
  const { invoices, deleteInvoice, addInvoice } = useInvoiceStore();
  const { settings, language, getNextInvoiceNumber, updateSettings } = useSettingsStore();
  const navigate = useNavigate();
  const isRtl = language === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const previewRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const invoice = invoices.find((i) => i.id === id);

  if (!invoice) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-slate-500 text-lg font-medium mb-4">
          {language === 'ar' ? 'الفاتورة غير موجودة' : 'Invoice not found'}
        </p>
        <Button variant="outline" onClick={() => navigate('/invoices')}>
          {t(language, 'back')}
        </Button>
      </div>
    );
  }

  const handleExportPDF = async () => {
    if (!previewRef.current) return;
    setExporting(true);
    try {
      await exportToPDF(previewRef.current, `${invoice.number}.pdf`);
    } catch {}
    setExporting(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDuplicate = () => {
    const newNum = getNextInvoiceNumber();
    const now = new Date().toISOString();
    const newInvoice = {
      ...invoice,
      id: uuid(),
      number: newNum,
      status: 'draft' as const,
      createdAt: now,
      updatedAt: now,
      lineItems: invoice.lineItems.map((item) => ({ ...item, id: uuid() })),
    };
    addInvoice(newInvoice);
    updateSettings({ nextInvoiceNumber: settings.nextInvoiceNumber + 1 });
    navigate(`/invoices/${newInvoice.id}`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Toolbar — no-print */}
      <div className="flex items-center justify-between no-print">
        <button
          onClick={() => navigate('/invoices')}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
        >
          <BackIcon className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" icon={<Copy className="w-4 h-4" />} onClick={handleDuplicate}>
            {t(language, 'duplicate')}
          </Button>
          <Button variant="outline" size="sm" icon={<Edit2 className="w-4 h-4" />} onClick={() => navigate(`/invoices/${id}/edit`)}>
            {t(language, 'edit')}
          </Button>
          <Button variant="outline" size="sm" icon={<Printer className="w-4 h-4" />} onClick={handlePrint}>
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

      {/* Invoice Preview */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden print-area">
        <div ref={previewRef}>
          <InvoicePreview invoice={invoice} settings={settings} language={language} />
        </div>
      </div>

      <ConfirmModal
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={() => { deleteInvoice(invoice.id); navigate('/invoices'); }}
        title={t(language, 'deleteConfirmTitle')}
        message={t(language, 'deleteInvoiceConfirm')}
        confirmLabel={t(language, 'delete')}
        cancelLabel={t(language, 'cancel')}
      />
    </div>
  );
}
