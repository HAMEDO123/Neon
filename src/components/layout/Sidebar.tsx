import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  FileSpreadsheet,
  Settings,
  Zap,
} from 'lucide-react';
import { useSettingsStore } from '../../store/settingsStore';
import { t } from '../../i18n';

interface NavItem {
  path: string;
  icon: React.ReactNode;
  labelKey: 'dashboard' | 'invoices' | 'quotations' | 'settings';
}

const navItems: NavItem[] = [
  { path: '/', icon: <LayoutDashboard className="w-5 h-5" />, labelKey: 'dashboard' },
  { path: '/invoices', icon: <FileText className="w-5 h-5" />, labelKey: 'invoices' },
  { path: '/quotations', icon: <FileSpreadsheet className="w-5 h-5" />, labelKey: 'quotations' },
  { path: '/settings', icon: <Settings className="w-5 h-5" />, labelKey: 'settings' },
];

export function Sidebar() {
  const { settings, language } = useSettingsStore();

  return (
    <aside className="fixed inset-y-0 start-0 w-64 bg-slate-900 flex flex-col z-30">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-slate-700/60">
        <div className="flex items-center gap-3">
          {settings.logo ? (
            <img
              src={settings.logo}
              alt="logo"
              className="h-8 w-auto object-contain filter brightness-200"
            />
          ) : (
            <div className="w-9 h-9 bg-violet-600 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
          )}
          <div>
            <p className="text-white font-bold text-sm leading-tight">NEON</p>
            <p className="text-slate-400 text-xs">Design & Programming</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            {item.icon}
            <span>{t(language, item.labelKey)}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-slate-700/60">
        <div className="flex items-center gap-2 px-2">
          <div className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">N</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-300 truncate">
              {language === 'ar' ? settings.nameAr : settings.name}
            </p>
            <p className="text-xs text-slate-500 truncate">{settings.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
