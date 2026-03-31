import React from 'react';
import type { InvoiceStatus, QuotationStatus } from '../../types';
import { useSettingsStore } from '../../store/settingsStore';
import { t } from '../../i18n';

type Status = InvoiceStatus | QuotationStatus;

const statusConfig: Record<Status, { bg: string; text: string; dot: string }> = {
  draft: { bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400' },
  sent: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
  paid: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  overdue: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
  accepted: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  rejected: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
  expired: { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500' },
};

interface BadgeProps {
  status: Status;
}

export function StatusBadge({ status }: BadgeProps) {
  const { language } = useSettingsStore();
  const cfg = statusConfig[status] || statusConfig.draft;
  const label = t(language, status as any);

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {label}
    </span>
  );
}

interface GenericBadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  className?: string;
}

export function Badge({ children, variant = 'default', className = '' }: GenericBadgeProps) {
  const variants = {
    default: 'bg-slate-100 text-slate-600',
    primary: 'bg-violet-100 text-violet-700',
    success: 'bg-emerald-50 text-emerald-700',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-red-50 text-red-700',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}
