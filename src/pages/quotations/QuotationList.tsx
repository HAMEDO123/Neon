import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Eye, Edit2, Trash2, Copy, Download,
  FileSpreadsheet, ChevronUp, ChevronDown, RefreshCw,
} from 'lucide-react';
import { useQuotationStore } from '../../store/quotationStore';
import { useInvoiceStore } from '../../store/invoiceStore';
import { useSettingsStore } from '../../store/settingsStore';
import { t } from '../../i18n';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ConfirmModal } from '../../components/ui/Modal';
import type { QuotationStatus, Quotation, Invoice } from '../../types';
import { QuotationPreview } from '../../components/quotation/QuotationPreview';
import { exportToPDF } from '../../utils/pdf';
import { v4 as uuid } from 'uuid';
import { recalculate } from '../../utils/calculations';

type SortKey = 'date' | 'client' | 'total' | 'status';
type SortDir = 'asc' | 'desc';

const statusOptions: QuotationStatus[] = ['draft', 'sent', 'accepted', 'rejected', 'expired'];

export function QuotationList() {
  const { quotations, deleteQuotation, addQuotation, updateQuotation } = useQuotationStore();
  const { addInvoice } = useInvoiceStore();
  const { settings, language, getNextInvoiceNumber, getNextQuotationNumber, updateSettings } = useSettingsStore();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<QuotationStatus | 'all'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [convertId, setConvertId] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [exportQuotation, setExportQuotation] = useState<Quotation | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  // Trigger PDF export after hidden element mounts
  useEffect(() => {
    if (!exportQuotation || !exportRef.current) return;
    exportToPDF(exportRef.current, `${exportQuotation.number}.pdf`)
      .catch(() => {})
      .finally(() => {
        setExportingId(null);
        setExportQuotation(null);
      });
  }, [exportQuotation]);

  const filtered = useMemo(() => {
    let data = [...quotations];
    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (item) =>
          item.clientName.toLowerCase().includes(q) ||
          item.number.toLowerCase().includes(q) ||
          item.projectName.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'all') data = data.filter((item) => item.status === statusFilter);
    data.sort((a, b) => {
      let av: any, bv: any;
      if (sortKey === 'date') { av = a.issueDate; bv = b.issueDate; }
      else if (sortKey === 'client') { av = a.clientName.toLowerCase(); bv = b.clientName.toLowerCase(); }
      else if (sortKey === 'total') { av = a.total; bv = b.total; }
      else { av = a.status; bv = b.status; }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return data;
  }, [quotations, search, statusFilter, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (
      sortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 opacity-30" />
    );

  const handleDuplicate = (q: Quotation) => {
    const newNum = getNextQuotationNumber();
    const now = new Date().toISOString();
    addQuotation({
      ...q,
      id: uuid(),
      number: newNum,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
      convertedToInvoiceId: undefined,
      lineItems: q.lineItems.map((item) => ({ ...item, id: uuid() })),
    });
    updateSettings({ nextQuotationNumber: settings.nextQuotationNumber + 1 });
  };

  const handleConvertToInvoice = (quotation: Quotation) => {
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

  const handleExportPDF = (q: Quotation) => {
    setExportingId(q.id);
    setExportQuotation(q); // triggers useEffect after DOM renders
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'ar' ? 'بحث في العروض...' : 'Search quotations...'}
            className="w-full ps-9 pe-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg p-1 flex-wrap">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${statusFilter === 'all' ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            {t(language, 'all')}
          </button>
          {statusOptions.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${statusFilter === s ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {t(language, s)}
            </button>
          ))}
        </div>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => navigate('/quotations/new')}
        >
          {t(language, 'newQuotation')}
        </Button>
      </div>

      <p className="text-xs text-slate-500">
        {language === 'ar'
          ? `عرض ${filtered.length} من ${quotations.length} عرض سعر`
          : `Showing ${filtered.length} of ${quotations.length} quotations`}
      </p>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-3">
              <FileSpreadsheet className="w-7 h-7 text-slate-400" />
            </div>
            <p className="text-slate-500 font-medium">{t(language, 'noQuotations')}</p>
            <p className="text-slate-400 text-sm mt-1">
              {language === 'ar' ? 'أنشئ عرضك الأول للبدء' : 'Create your first quotation to get started'}
            </p>
            <Button
              variant="primary"
              size="sm"
              className="mt-4"
              onClick={() => navigate('/quotations/new')}
              icon={<Plus className="w-4 h-4" />}
            >
              {t(language, 'newQuotation')}
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-4 py-3 text-start text-xs font-semibold text-slate-500 uppercase tracking-wide">{language === 'ar' ? 'الرقم' : 'Number'}</th>
                  <SortableTh label={t(language, 'client')} col="client" current={sortKey} onClick={toggleSort} SortIcon={SortIcon} />
                  <th className="px-4 py-3 text-start text-xs font-semibold text-slate-500 uppercase tracking-wide">{t(language, 'project')}</th>
                  <SortableTh label={t(language, 'issueDate')} col="date" current={sortKey} onClick={toggleSort} SortIcon={SortIcon} />
                  <th className="px-4 py-3 text-start text-xs font-semibold text-slate-500 uppercase tracking-wide">{t(language, 'expiryDate')}</th>
                  <SortableTh label={t(language, 'status')} col="status" current={sortKey} onClick={toggleSort} SortIcon={SortIcon} />
                  <SortableTh label={t(language, 'amount')} col="total" current={sortKey} onClick={toggleSort} SortIcon={SortIcon} align="end" />
                  <th className="px-4 py-3 text-end text-xs font-semibold text-slate-500 uppercase tracking-wide">{t(language, 'actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-4 py-3.5">
                      <span className="font-semibold text-blue-700 text-xs">{q.number}</span>
                      {q.convertedToInvoiceId && (
                        <span className="ms-2 text-xs text-emerald-600 font-medium bg-emerald-50 px-1.5 py-0.5 rounded">
                          {t(language, 'converted')}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800 truncate max-w-[160px]">{q.clientName}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-500 truncate max-w-[140px] text-xs">{q.projectName || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 text-xs whitespace-nowrap">{formatDate(q.issueDate)}</td>
                    <td className="px-4 py-3.5 text-slate-600 text-xs whitespace-nowrap">{formatDate(q.expiryDate)}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={q.status} /></td>
                    <td className="px-4 py-3.5 text-end">
                      <span className="font-bold text-slate-800">{formatCurrency(q.total, q.currency, language)}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <ActionBtn icon={<Eye className="w-4 h-4" />} title="View" onClick={() => navigate(`/quotations/${q.id}`)} color="text-slate-400 hover:text-violet-600 hover:bg-violet-50" />
                        <ActionBtn icon={<Edit2 className="w-4 h-4" />} title="Edit" onClick={() => navigate(`/quotations/${q.id}/edit`)} color="text-slate-400 hover:text-blue-600 hover:bg-blue-50" />
                        {!q.convertedToInvoiceId && (
                          <ActionBtn icon={<RefreshCw className="w-4 h-4" />} title="Convert to Invoice" onClick={() => setConvertId(q.id)} color="text-slate-400 hover:text-emerald-600 hover:bg-emerald-50" />
                        )}
                        <ActionBtn icon={<Copy className="w-4 h-4" />} title="Duplicate" onClick={() => handleDuplicate(q)} color="text-slate-400 hover:text-slate-600 hover:bg-slate-100" />
                        <ActionBtn
                          icon={exportingId === q.id ? <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                          title="PDF"
                          onClick={() => handleExportPDF(q)}
                          color="text-slate-400 hover:text-amber-600 hover:bg-amber-50"
                        />
                        <ActionBtn icon={<Trash2 className="w-4 h-4" />} title="Delete" onClick={() => setDeleteId(q.id)} color="text-slate-400 hover:text-red-600 hover:bg-red-50" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Hidden PDF render target */}
      {exportQuotation && (
        <div
          ref={exportRef}
          style={{
            position: 'fixed', left: '-9999px', top: 0,
            width: '794px', background: '#fff', zIndex: -1,
          }}
        >
          <QuotationPreview quotation={exportQuotation} settings={settings} language={language} />
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId) deleteQuotation(deleteId); }}
        title={t(language, 'deleteConfirmTitle')}
        message={t(language, 'deleteQuotationConfirm')}
        confirmLabel={t(language, 'delete')}
        cancelLabel={t(language, 'cancel')}
      />

      <ConfirmModal
        isOpen={!!convertId}
        onClose={() => setConvertId(null)}
        onConfirm={() => {
          const q = quotations.find((item) => item.id === convertId);
          if (q) handleConvertToInvoice(q);
        }}
        title={t(language, 'convertConfirmTitle')}
        message={t(language, 'convertConfirmMessage')}
        confirmLabel={t(language, 'convertToInvoice')}
        cancelLabel={t(language, 'cancel')}
        variant="primary"
      />
    </div>
  );
}

function SortableTh({ label, col, onClick, SortIcon, align = 'start' }: any) {
  return (
    <th
      className={`px-4 py-3 text-${align} text-xs font-semibold text-slate-500 uppercase tracking-wide cursor-pointer select-none hover:text-slate-700`}
      onClick={() => onClick(col)}
    >
      <div className={`flex items-center gap-1 ${align === 'end' ? 'justify-end' : ''}`}>
        {label}
        <SortIcon col={col} />
      </div>
    </th>
  );
}

function ActionBtn({ icon, title, onClick, color }: any) {
  return (
    <button title={title} onClick={onClick} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${color}`}>
      {icon}
    </button>
  );
}
