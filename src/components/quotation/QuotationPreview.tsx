import React from 'react';
import type { Quotation, CompanySettings } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { t } from '../../i18n';
import { StatusBadge } from '../ui/Badge';

interface QuotationPreviewProps {
  quotation: Quotation;
  settings: CompanySettings;
  language: 'en' | 'ar';
  previewRef?: React.RefObject<HTMLDivElement | null>;
}

export function QuotationPreview({ quotation, settings, language, previewRef }: QuotationPreviewProps) {
  const isRtl = language === 'ar';

  return (
    <div
      ref={previewRef}
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white w-full print-area"
      style={{ fontFamily: isRtl ? "'Segoe UI', Arial, sans-serif" : "'Segoe UI', system-ui, sans-serif" }}
    >
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #1d4ed8 100%)',
          padding: '40px 48px 32px',
          color: 'white',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            {settings.logo ? (
              <img
                src={settings.logo}
                alt="Company Logo"
                style={{ height: '56px', width: 'auto', objectFit: 'contain', marginBottom: '16px', filter: 'brightness(10)' }}
              />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <div style={{
                  width: '44px', height: '44px', background: 'rgba(255,255,255,0.2)',
                  borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <span style={{ color: 'white', fontSize: '22px', fontWeight: 'bold' }}>N</span>
                </div>
                <div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: 'white' }}>{settings.name}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>{settings.nameAr}</div>
                </div>
              </div>
            )}
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', lineHeight: '1.8' }}>
              <div>{isRtl ? settings.addressAr : settings.address}</div>
              <div>{settings.phone} | {settings.email}</div>
              {settings.website && <div>{settings.website}</div>}
              {settings.vatNumber && (
                <div style={{ marginTop: '4px' }}>
                  {language === 'ar' ? 'الرقم الضريبي:' : 'VAT No:'} {settings.vatNumber}
                </div>
              )}
            </div>
          </div>
          <div style={{ textAlign: isRtl ? 'start' : 'end', minWidth: '220px' }}>
            <div style={{ fontSize: '32px', fontWeight: '800', letterSpacing: '-1px', color: 'white', opacity: 0.9 }}>
              {language === 'ar' ? 'عرض سعر' : 'QUOTATION'}
            </div>
            <div style={{
              display: 'inline-block',
              background: 'rgba(255,255,255,0.15)',
              borderRadius: '8px',
              padding: '4px 12px',
              marginTop: '8px',
              fontSize: '14px',
              fontWeight: '600',
            }}>
              {quotation.number}
            </div>
          </div>
        </div>
      </div>

      {/* Meta */}
      <div style={{
        background: '#f8fafc',
        borderBottom: '1px solid #e2e8f0',
        padding: '20px 48px',
        display: 'flex',
        justifyContent: 'space-between',
        gap: '24px',
      }}>
        {[
          { label: language === 'ar' ? 'تاريخ الإصدار' : 'Issue Date', value: formatDate(quotation.issueDate, language), isStatus: false },
          { label: language === 'ar' ? 'تاريخ الانتهاء' : 'Expiry Date', value: formatDate(quotation.expiryDate, language), isStatus: false },
          { label: language === 'ar' ? 'الحالة' : 'Status', value: quotation.status, isStatus: true },
          { label: language === 'ar' ? 'العملة' : 'Currency', value: quotation.currency, isStatus: false },
        ].map((item, i) => (
          <div key={i} style={{ flex: 1 }}>
            <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
              {item.label}
            </div>
            {item.isStatus ? (
              <StatusBadge status={quotation.status} />
            ) : (
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{item.value}</div>
            )}
          </div>
        ))}
      </div>

      {/* Prepared For */}
      <div style={{ padding: '28px 48px', display: 'flex', gap: '48px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
            {language === 'ar' ? 'مقدم إلى' : 'Prepared For'}
          </div>
          <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>{quotation.clientName}</div>
          {quotation.clientAddress && <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '3px' }}>{quotation.clientAddress}</div>}
          {quotation.clientPhone && <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '3px' }}>{quotation.clientPhone}</div>}
          {quotation.clientEmail && <div style={{ fontSize: '13px', color: '#64748b' }}>{quotation.clientEmail}</div>}
        </div>
        {quotation.projectName && (
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
              {language === 'ar' ? 'المشروع' : 'Project'}
            </div>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b' }}>{quotation.projectName}</div>
          </div>
        )}
      </div>

      {/* Line Items */}
      <div style={{ padding: '0 48px 28px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ background: 'linear-gradient(135deg, #0f172a, #1d4ed8)', color: 'white' }}>
              <th style={{ textAlign: isRtl ? 'right' : 'left', padding: '12px 16px', fontWeight: '600' }}>
                {t(language, 'description')}
              </th>
              <th style={{ textAlign: 'center', padding: '12px 12px', fontWeight: '600', width: '80px' }}>
                {t(language, 'unit')}
              </th>
              <th style={{ textAlign: 'center', padding: '12px 12px', fontWeight: '600', width: '70px' }}>
                {t(language, 'quantity')}
              </th>
              <th style={{ textAlign: isRtl ? 'left' : 'right', padding: '12px 16px', fontWeight: '600', width: '130px' }}>
                {t(language, 'unitPrice')}
              </th>
              <th style={{ textAlign: isRtl ? 'left' : 'right', padding: '12px 16px', fontWeight: '600', width: '130px' }}>
                {t(language, 'total')}
              </th>
            </tr>
          </thead>
          <tbody>
            {quotation.lineItems.map((item, idx) => (
              <tr key={item.id} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 16px', color: '#374151', fontWeight: '500' }}>{item.description}</td>
                <td style={{ padding: '12px 12px', textAlign: 'center', color: '#6b7280' }}>{item.unit}</td>
                <td style={{ padding: '12px 12px', textAlign: 'center', color: '#374151' }}>{item.quantity}</td>
                <td style={{ padding: '12px 16px', textAlign: isRtl ? 'left' : 'right', color: '#374151' }}>
                  {formatCurrency(item.unitPrice, quotation.currency, language)}
                </td>
                <td style={{ padding: '12px 16px', textAlign: isRtl ? 'left' : 'right', fontWeight: '600', color: '#1e293b' }}>
                  {formatCurrency(item.total, quotation.currency, language)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div style={{ padding: '0 48px 28px', display: 'flex', justifyContent: isRtl ? 'flex-start' : 'flex-end' }}>
        <div style={{ width: '320px' }}>
          <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '20px', border: '1px solid #e2e8f0' }}>
            <TotalRow label={t(language, 'subtotal')} value={formatCurrency(quotation.subtotal, quotation.currency, language)} />
            {quotation.discountAmount > 0 && (
              <TotalRow
                label={`${t(language, 'discount')} ${quotation.discountType === 'percentage' ? `(${quotation.discountRate}%)` : ''}`}
                value={`- ${formatCurrency(quotation.discountAmount, quotation.currency, language)}`}
                color="#dc2626"
              />
            )}
            {quotation.taxRate > 0 && (
              <TotalRow
                label={`${t(language, 'tax')} (${quotation.taxRate}%)`}
                value={formatCurrency(quotation.taxAmount, quotation.currency, language)}
              />
            )}
            <div style={{ borderTop: '2px solid #e2e8f0', marginTop: '12px', paddingTop: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b' }}>{t(language, 'grandTotal')}</span>
                <span style={{
                  fontSize: '20px', fontWeight: '800',
                  background: 'linear-gradient(135deg, #0f172a, #1d4ed8)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
                }}>
                  {formatCurrency(quotation.total, quotation.currency, language)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notes & Terms */}
      <div style={{ padding: '0 48px 28px', display: 'flex', gap: '24px' }}>
        {quotation.notes && (
          <div style={{ flex: 1, background: '#fffbeb', border: '1px solid #fef3c7', borderRadius: '10px', padding: '16px' }}>
            <div style={{ fontSize: '11px', color: '#92400e', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              {t(language, 'notes')}
            </div>
            <div style={{ fontSize: '13px', color: '#78350f', lineHeight: '1.6', whiteSpace: 'pre-line' }}>{quotation.notes}</div>
          </div>
        )}
        {quotation.terms && (
          <div style={{ flex: 1, background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '10px', padding: '16px' }}>
            <div style={{ fontSize: '11px', color: '#075985', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              {t(language, 'terms')}
            </div>
            <div style={{ fontSize: '13px', color: '#0c4a6e', lineHeight: '1.6', whiteSpace: 'pre-line' }}>{quotation.terms}</div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        margin: '0 48px',
        borderTop: '1px solid #e2e8f0',
        padding: '16px 0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ fontSize: '12px', color: '#94a3b8' }}>
          {t(language, 'generatedBy')}
        </div>
        <div style={{ fontSize: '12px', color: '#94a3b8' }}>
          {language === 'ar' ? settings.nameAr : settings.name} | {settings.email}
        </div>
      </div>
      <div style={{ height: '16px', background: 'linear-gradient(135deg, #0f172a, #1d4ed8)' }} />
    </div>
  );
}

function TotalRow({ label, value, color = '#374151' }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
      <span style={{ fontSize: '13px', color: '#6b7280' }}>{label}</span>
      <span style={{ fontSize: '13px', fontWeight: '600', color }}>{value}</span>
    </div>
  );
}
