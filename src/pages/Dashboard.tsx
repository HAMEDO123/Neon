
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  FileSpreadsheet,
  TrendingUp,
  DollarSign,
  Plus,
  ArrowRight,
  ArrowLeft,
  Eye,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { useInvoiceStore } from '../store/invoiceStore';
import { useQuotationStore } from '../store/quotationStore';
import { useSettingsStore } from '../store/settingsStore';
import { t } from '../i18n';
import { formatCurrency } from '../utils/formatters';
import { StatCard } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import type { Invoice, Quotation } from '../types';

export function Dashboard() {
  const { invoices } = useInvoiceStore();
  const { quotations } = useQuotationStore();
  const { settings, language } = useSettingsStore();
  const navigate = useNavigate();
  const isRtl = language === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  // Stats
  const totalInvoiceValue = invoices.reduce((sum, inv) => sum + inv.total, 0);
  const totalQuotationValue = quotations.reduce((sum, q) => sum + q.total, 0);
  const paidInvoices = invoices.filter((i) => i.status === 'paid');
  const overdueInvoices = invoices.filter((i) => i.status === 'overdue');
  const paidValue = paidInvoices.reduce((sum, i) => sum + i.total, 0);

  const recentInvoices = [...invoices]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const recentQuotations = [...quotations]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const greeting = language === 'ar'
    ? `${t(language, 'welcome')}، نيون`
    : `${t(language, 'welcome')}, NEON`;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-violet-600 to-violet-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 end-0 w-64 h-64 rounded-full bg-white transform translate-x-1/3 -translate-y-1/3" />
          <div className="absolute bottom-0 start-0 w-40 h-40 rounded-full bg-white transform -translate-x-1/3 translate-y-1/3" />
        </div>
        <div className="relative">
          <h2 className="text-2xl font-bold mb-1">{greeting}</h2>
          <p className="text-violet-200 text-sm">
            {language === 'ar'
              ? `لديك ${invoices.length} فاتورة و ${quotations.length} عرض سعر`
              : `You have ${invoices.length} invoices and ${quotations.length} quotations`}
          </p>
          <div className="flex gap-3 mt-5">
            <Button
              variant="secondary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => navigate('/invoices/new')}
              className="bg-white text-violet-700 hover:bg-violet-50"
            >
              {t(language, 'newInvoice')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => navigate('/quotations/new')}
              className="border-white/40 text-white hover:bg-white/10"
            >
              {t(language, 'newQuotation')}
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t(language, 'totalInvoices')}
          value={String(invoices.length)}
          subtitle={`${paidInvoices.length} ${language === 'ar' ? 'مدفوعة' : 'paid'}`}
          icon={<FileText className="w-6 h-6" />}
          color="violet"
        />
        <StatCard
          title={t(language, 'totalQuotations')}
          value={String(quotations.length)}
          subtitle={`${quotations.filter((q) => q.status === 'accepted').length} ${language === 'ar' ? 'مقبولة' : 'accepted'}`}
          icon={<FileSpreadsheet className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title={t(language, 'totalInvoiceValue')}
          value={formatCurrency(totalInvoiceValue, settings.currency, language)}
          subtitle={`${formatCurrency(paidValue, settings.currency, language)} ${language === 'ar' ? 'محصلة' : 'collected'}`}
          icon={<TrendingUp className="w-6 h-6" />}
          color="emerald"
        />
        <StatCard
          title={t(language, 'totalQuotationValue')}
          value={formatCurrency(totalQuotationValue, settings.currency, language)}
          subtitle={`${overdueInvoices.length} ${language === 'ar' ? 'متأخرة' : 'overdue'}`}
          icon={<DollarSign className="w-6 h-6" />}
          color="amber"
        />
      </div>

      {/* Quick Status Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: language === 'ar' ? 'مسودة' : 'Draft', count: invoices.filter(i => i.status === 'draft').length, icon: <Clock className="w-4 h-4" />, color: 'text-slate-500 bg-slate-100' },
          { label: language === 'ar' ? 'مُرسلة' : 'Sent', count: invoices.filter(i => i.status === 'sent').length, icon: <ArrowRight className="w-4 h-4" />, color: 'text-blue-600 bg-blue-50' },
          { label: language === 'ar' ? 'مدفوعة' : 'Paid', count: paidInvoices.length, icon: <CheckCircle className="w-4 h-4" />, color: 'text-emerald-600 bg-emerald-50' },
          { label: language === 'ar' ? 'متأخرة' : 'Overdue', count: overdueInvoices.length, icon: <AlertCircle className="w-4 h-4" />, color: 'text-red-600 bg-red-50' },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.color}`}>
              {item.icon}
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800">{item.count}</p>
              <p className="text-xs text-slate-500">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Invoices */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center">
                <FileText className="w-4 h-4 text-violet-600" />
              </div>
              <h3 className="font-semibold text-slate-800 text-sm">{t(language, 'recentInvoices')}</h3>
            </div>
            <button
              onClick={() => navigate('/invoices')}
              className="flex items-center gap-1 text-xs text-violet-600 hover:text-violet-700 font-medium"
            >
              {t(language, 'viewAllInvoices')}
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {recentInvoices.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">{t(language, 'noRecentInvoices')}</p>
            ) : (
              recentInvoices.map((inv) => (
                <RecentInvoiceRow
                  key={inv.id}
                  invoice={inv}
                  onView={() => navigate(`/invoices/${inv.id}`)}
                  language={language}
                  currency={settings.currency}
                />
              ))
            )}
          </div>
        </div>

        {/* Recent Quotations */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center">
                <FileSpreadsheet className="w-4 h-4 text-blue-600" />
              </div>
              <h3 className="font-semibold text-slate-800 text-sm">{t(language, 'recentQuotations')}</h3>
            </div>
            <button
              onClick={() => navigate('/quotations')}
              className="flex items-center gap-1 text-xs text-violet-600 hover:text-violet-700 font-medium"
            >
              {t(language, 'viewAllQuotations')}
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {recentQuotations.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">{t(language, 'noRecentQuotations')}</p>
            ) : (
              recentQuotations.map((q) => (
                <RecentQuotationRow
                  key={q.id}
                  quotation={q}
                  onView={() => navigate(`/quotations/${q.id}`)}
                  language={language}
                  currency={settings.currency}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function RecentInvoiceRow({
  invoice,
  onView,
  language,
}: {
  invoice: Invoice;
  onView: () => void;
  language: 'en' | 'ar';
  currency?: any;
}) {
  return (
    <div
      className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 cursor-pointer transition-colors group"
      onClick={onView}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
          <FileText className="w-4 h-4 text-violet-500" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-700 truncate">{invoice.clientName}</p>
          <p className="text-xs text-slate-400">{invoice.number}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <StatusBadge status={invoice.status} />
        <p className="text-sm font-semibold text-slate-800">
          {formatCurrency(invoice.total, invoice.currency, language)}
        </p>
        <Eye className="w-4 h-4 text-slate-300 group-hover:text-violet-500 transition-colors" />
      </div>
    </div>
  );
}

function RecentQuotationRow({
  quotation,
  onView,
  language,
}: {
  quotation: Quotation;
  onView: () => void;
  language: 'en' | 'ar';
  currency?: any;
}) {
  return (
    <div
      className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 cursor-pointer transition-colors group"
      onClick={onView}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
          <FileSpreadsheet className="w-4 h-4 text-blue-500" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-700 truncate">{quotation.clientName}</p>
          <p className="text-xs text-slate-400">{quotation.number}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <StatusBadge status={quotation.status} />
        <p className="text-sm font-semibold text-slate-800">
          {formatCurrency(quotation.total, quotation.currency, language)}
        </p>
        <Eye className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
      </div>
    </div>
  );
}
