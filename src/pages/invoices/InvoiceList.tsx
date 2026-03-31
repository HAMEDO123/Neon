import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Eye, Edit2, Trash2, Copy, Download,
  FileText, ChevronUp, ChevronDown,
} from 'lucide-react';
import { useInvoiceStore } from '../../store/invoiceStore';
import { useSettingsStore } from '../../store/settingsStore';
import { t } from '../../i18n';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ConfirmModal } from '../../components/ui/Modal';
import type { InvoiceStatus, Invoice } from '../../types';
import { InvoicePreview } from '../../components/invoice/InvoicePreview';
import { exportToPDF } from '../../utils/pdf';
import { v4 as uuid } from 'uuid';

type SortKey = 'date' | 'client' | 'total' | 'status';
type SortDir = 'asc' | 'desc';

const statusOptions: InvoiceStatus[] = ['draft', 'sent', 'paid', 'overdue'];

export function InvoiceList() {
  const { invoices, deleteInvoice, addInvoice } = useInvoiceStore();
  const { settings, language, getNextInvoiceNumber, updateSettings } = useSettingsStore();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [exportInvoice, setExportInvoice] = useState<Invoice | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  // Trigger PDF export after the hidden element is mounted in the DOM
  useEffect(() => {
    if (!exportInvoice || !exportRef.current) return;
    exportToPDF(exportRef.current, `${exportInvoice.number}.pdf`)
      .catch(() => {})
      .finally(() => {
        setExportingId(null);
        setExportInvoice(null);
      });
  }, [exportInvoice]);

  const filtered = useMemo(() => {
    let data = [...invoices];
    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (inv) =>
          inv.clientName.toLowerCase().includes(q) ||
          inv.number.toLowerCase().includes(q) ||
          inv.projectName.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'all') {
      data = data.filter((inv) => inv.status === statusFilter);
    }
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
  }, [invoices, search, statusFilter, sortKey, sortDir]);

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

  const handleDuplicate = (inv: Invoice) => {
    const newNum = getNextInvoiceNumber();
    const now = new Date().toISOString();
    const newInvoice: Invoice = {
      ...inv,
      id: uuid(),
      number: newNum,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
      lineItems: inv.lineItems.map((item) => ({ ...item, id: uuid() })),
    };
    addInvoice(newInvoice);
    updateSettings({ nextInvoiceNumber: settings.nextInvoiceNumber + 1 });
  };

  const handleExportPDF = (inv: Invoice) => {
    setExportingId(inv.id);
    setExportInvoice(inv); // triggers useEffect after DOM renders
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'ar' ? 'بحث في الفواتير...' : 'Search invoices...'}
            className="w-full ps-9 pe-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg p-1">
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
          onClick={() => navigate('/invoices/new')}
        >
          {t(language, 'newInvoice')}
        </Button>
      </div>

      {/* Summary */}
      <p className="text-xs text-slate-500">
        {language === 'ar'
          ? `عرض ${filtered.length} من ${invoices.length} فاتورة`
          : `Showing ${filtered.length} of ${invoices.length} invoices`}
      </p>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-3">
              <FileText className="w-7 h-7 text-slate-400" />
            </div>
            <p className="text-slate-500 font-medium">{t(language, 'noInvoices')}</p>
            <p className="text-slate-400 text-sm mt-1">
              {language === 'ar' ? 'أنشئ فاتورتك الأولى للبدء' : 'Create your first invoice to get started'}
            </p>
            <Button
              variant="primary"
              size="sm"
              className="mt-4"
              onClick={() => navigate('/invoices/new')}
              icon={<Plus className="w-4 h-4" />}
            >
              {t(language, 'newInvoice')}
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <SortableHeader label={language === 'ar' ? 'الرقم' : 'Number'} col="date" current={sortKey} onClick={toggleSort} SortIcon={SortIcon} />
                  <SortableHeader label={t(language, 'client')} col="client" current={sortKey} onClick={toggleSort} SortIcon={SortIcon} />
                  <th className="px-4 py-3 text-start text-xs font-semibold text-slate-500 uppercase tracking-wide">{t(language, 'project')}</th>
                  <SortableHeader label={t(language, 'date')} col="date" current={sortKey} onClick={toggleSort} SortIcon={SortIcon} />
                  <th className="px-4 py-3 text-start text-xs font-semibold text-slate-500 uppercase tracking-wide">{t(language, 'dueDate')}</th>
                  <SortableHeader label={t(language, 'status')} col="status" current={sortKey} onClick={toggleSort} SortIcon={SortIcon} />
                  <SortableHeader label={t(language, 'amount')} col="total" current={sortKey} onClick={toggleSort} SortIcon={SortIcon} align="end" />
                  <th className="px-4 py-3 text-end text-xs font-semibold text-slate-500 uppercase tracking-wide">{t(language, 'actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-4 py-3.5">
                      <span className="font-semibold text-violet-700 text-xs">{inv.number}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800 truncate max-w-[160px]">{inv.clientName}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-500 truncate max-w-[140px] text-xs">{inv.projectName || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 text-xs whitespace-nowrap">{formatDate(inv.issueDate)}</td>
                    <td className="px-4 py-3.5 text-slate-600 text-xs whitespace-nowrap">{formatDate(inv.dueDate)}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={inv.status} /></td>
                    <td className="px-4 py-3.5 text-end">
                      <span className="font-bold text-slate-800">{formatCurrency(inv.total, inv.currency, language)}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <ActionBtn icon={<Eye className="w-4 h-4" />} title="View" onClick={() => navigate(`/invoices/${inv.id}`)} color="text-slate-400 hover:text-violet-600 hover:bg-violet-50" />
                        <ActionBtn icon={<Edit2 className="w-4 h-4" />} title="Edit" onClick={() => navigate(`/invoices/${inv.id}/edit`)} color="text-slate-400 hover:text-blue-600 hover:bg-blue-50" />
                        <ActionBtn icon={<Copy className="w-4 h-4" />} title="Duplicate" onClick={() => handleDuplicate(inv)} color="text-slate-400 hover:text-emerald-600 hover:bg-emerald-50" />
                        <ActionBtn
                          icon={exportingId === inv.id ? <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                          title="PDF"
                          onClick={() => handleExportPDF(inv)}
                          color="text-slate-400 hover:text-amber-600 hover:bg-amber-50"
                        />
                        <ActionBtn icon={<Trash2 className="w-4 h-4" />} title="Delete" onClick={() => setDeleteId(inv.id)} color="text-slate-400 hover:text-red-600 hover:bg-red-50" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Hidden PDF render target — off-screen, fixed so html2canvas can capture it */}
      {exportInvoice && (
        <div
          ref={exportRef}
          style={{
            position: 'fixed', left: '-9999px', top: 0,
            width: '794px', background: '#fff', zIndex: -1,
          }}
        >
          <InvoicePreview invoice={exportInvoice} settings={settings} language={language} />
        </div>
      )}

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId) deleteInvoice(deleteId); }}
        title={t(language, 'deleteConfirmTitle')}
        message={t(language, 'deleteInvoiceConfirm')}
        confirmLabel={t(language, 'delete')}
        cancelLabel={t(language, 'cancel')}
      />
    </div>
  );
}

function SortableHeader({
  label, col, onClick, SortIcon, align = 'start',
}: {
  label: string; col: SortKey; current?: SortKey;
  onClick: (c: SortKey) => void; SortIcon: React.FC<{ col: SortKey }>;
  align?: 'start' | 'end';
}) {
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

function ActionBtn({ icon, title, onClick, color }: { icon: React.ReactNode; title: string; onClick: () => void; color: string }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${color}`}
    >
      {icon}
    </button>
  );
}
