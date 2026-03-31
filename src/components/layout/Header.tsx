
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Globe, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSettingsStore } from '../../store/settingsStore';
import { t } from '../../i18n';
import { Button } from '../ui/Button';

const routeTitles: Record<string, 'dashboard' | 'invoices' | 'quotations' | 'settings'> = {
  '/': 'dashboard',
  '/invoices': 'invoices',
  '/quotations': 'quotations',
  '/settings': 'settings',
};

export function Header() {
  const { language, setLanguage } = useSettingsStore();
  const navigate = useNavigate();
  const location = useLocation();

  const isRtl = language === 'ar';
  const BackIcon = isRtl ? ChevronRight : ChevronLeft;

  const isDetailPage =
    location.pathname.includes('/invoices/') ||
    location.pathname.includes('/quotations/');

  const baseRoute = '/' + location.pathname.split('/')[1];
  const titleKey = routeTitles[baseRoute] ?? 'dashboard';

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {isDetailPage && (
          <button
            onClick={() => navigate(-1)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <BackIcon className="w-4 h-4" />
          </button>
        )}
        <h1 className="text-base font-semibold text-slate-800">
          {t(language, titleKey)}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Quick create buttons */}
        {(baseRoute === '/' || baseRoute === '/invoices') && (
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => navigate('/invoices/new')}
          >
            {t(language, 'newInvoice')}
          </Button>
        )}
        {baseRoute === '/quotations' && (
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => navigate('/quotations/new')}
          >
            {t(language, 'newQuotation')}
          </Button>
        )}

        {/* Language toggle */}
        <button
          onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{language === 'en' ? 'العربية' : 'English'}</span>
        </button>
      </div>
    </header>
  );
}
