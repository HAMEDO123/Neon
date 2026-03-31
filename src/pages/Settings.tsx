import React, { useState, useRef } from 'react';
import {
  Save, Upload, X, Building2, Phone, Mail, Globe,
  Percent, Hash, FileText, FileSpreadsheet,
  Landmark, CheckCircle,
} from 'lucide-react';
import { useSettingsStore } from '../store/settingsStore';
import { t } from '../i18n';
import { Button } from '../components/ui/Button';
import { Input, TextArea, Select } from '../components/ui/Input';
import { Card, CardHeader } from '../components/ui/Card';
import { currencies } from '../utils/formatters';

export function Settings() {
  const { settings, updateSettings, language, setLanguage } = useSettingsStore();
  const [form, setForm] = useState({ ...settings });
  const [saved, setSaved] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const set = (field: keyof typeof form, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert(language === 'ar' ? 'حجم الملف يجب أن يكون أقل من 2MB' : 'File must be less than 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      set('logo', ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const currencyOptions = currencies.map((c) => ({ value: c, label: c }));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Success Toast */}
      {saved && (
        <div className="fixed top-4 end-4 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium">
          <CheckCircle className="w-4 h-4" />
          {t(language, 'settingsSaved')}
        </div>
      )}

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">{t(language, 'companySettings')}</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {language === 'ar' ? 'إعدادات الشركة والفواتير' : 'Manage your company and invoice settings'}
          </p>
        </div>
        <Button
          variant="primary"
          icon={<Save className="w-4 h-4" />}
          onClick={handleSave}
        >
          {t(language, 'save')}
        </Button>
      </div>

      {/* Language Toggle */}
      <Card>
        <CardHeader title={t(language, 'language')} icon={<Globe className="w-5 h-5" />} />
        <div className="flex items-center gap-3">
          <button
            onClick={() => setLanguage('en')}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
              language === 'en'
                ? 'border-violet-600 bg-violet-50 text-violet-700'
                : 'border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
          >
            {t(language, 'english')} (English)
          </button>
          <button
            onClick={() => setLanguage('ar')}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
              language === 'ar'
                ? 'border-violet-600 bg-violet-50 text-violet-700'
                : 'border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
          >
            {t(language, 'arabic')} (العربية)
          </button>
        </div>
      </Card>

      {/* Company Logo */}
      <Card>
        <CardHeader title={t(language, 'companyLogo')} icon={<Building2 className="w-5 h-5" />} />
        <div className="flex items-start gap-6">
          <div className="w-48 h-28 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center bg-slate-50 shrink-0 overflow-hidden">
            {form.logo ? (
              <img src={form.logo} alt="Logo" className="w-full h-full object-contain p-3" />
            ) : (
              <div className="text-center text-slate-400">
                <Upload className="w-8 h-8 mx-auto mb-1.5" />
                <p className="text-xs">Logo Preview</p>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-3">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoUpload}
            />
            <Button
              variant="outline"
              size="sm"
              icon={<Upload className="w-4 h-4" />}
              onClick={() => logoInputRef.current?.click()}
            >
              {t(language, 'uploadLogo')}
            </Button>
            {form.logo && (
              <Button
                variant="ghost"
                size="sm"
                icon={<X className="w-4 h-4" />}
                onClick={() => set('logo', '')}
                className="text-red-500 hover:text-red-600 hover:bg-red-50"
              >
                {t(language, 'removeLogo')}
              </Button>
            )}
            <p className="text-xs text-slate-400">{t(language, 'logoHint')}</p>
          </div>
        </div>
      </Card>

      {/* Company Info */}
      <Card>
        <CardHeader title={language === 'ar' ? 'معلومات الشركة' : 'Company Information'} icon={<Building2 className="w-5 h-5" />} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={t(language, 'companyName')}
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            required
          />
          <Input
            label={t(language, 'companyNameAr')}
            value={form.nameAr}
            onChange={(e) => set('nameAr', e.target.value)}
            dir="rtl"
          />
          <Input
            label={t(language, 'companyPhone')}
            value={form.phone}
            onChange={(e) => set('phone', e.target.value)}
            icon={<Phone className="w-4 h-4" />}
            type="tel"
          />
          <Input
            label={t(language, 'companyEmail')}
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            icon={<Mail className="w-4 h-4" />}
            type="email"
          />
          <Input
            label={t(language, 'companyAddress')}
            value={form.address}
            onChange={(e) => set('address', e.target.value)}
          />
          <Input
            label={t(language, 'companyAddressAr')}
            value={form.addressAr}
            onChange={(e) => set('addressAr', e.target.value)}
            dir="rtl"
          />
          <Input
            label={t(language, 'companyWebsite')}
            value={form.website}
            onChange={(e) => set('website', e.target.value)}
            icon={<Globe className="w-4 h-4" />}
            placeholder="www.example.com"
          />
          <Input
            label={t(language, 'vatNumber')}
            value={form.vatNumber}
            onChange={(e) => set('vatNumber', e.target.value)}
            icon={<Hash className="w-4 h-4" />}
          />
        </div>
      </Card>

      {/* Invoice Defaults */}
      <Card>
        <CardHeader title={language === 'ar' ? 'إعدادات الفواتير' : 'Invoice Settings'} icon={<FileText className="w-5 h-5" />} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            label={t(language, 'defaultCurrency')}
            value={form.currency}
            onChange={(e) => set('currency', e.target.value as any)}
            options={currencyOptions}
          />
          <Input
            label={t(language, 'defaultTax')}
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={form.defaultTaxRate}
            onChange={(e) => set('defaultTaxRate', parseFloat(e.target.value) || 0)}
            icon={<Percent className="w-4 h-4" />}
          />
          <div /> {/* spacer */}
          <Input
            label={t(language, 'invoicePrefix')}
            value={form.invoicePrefix}
            onChange={(e) => set('invoicePrefix', e.target.value)}
            placeholder="INV"
          />
          <Input
            label={t(language, 'quotationPrefix')}
            value={form.quotationPrefix}
            onChange={(e) => set('quotationPrefix', e.target.value)}
            placeholder="QUO"
          />
          <div /> {/* spacer */}
          <Input
            label={t(language, 'nextInvoiceNumber')}
            type="number"
            min="1"
            value={form.nextInvoiceNumber}
            onChange={(e) => set('nextInvoiceNumber', parseInt(e.target.value) || 1)}
            hint={language === 'ar' ? `سيكون: ${form.invoicePrefix}-${new Date().getFullYear()}-${String(form.nextInvoiceNumber).padStart(3, '0')}` : `Preview: ${form.invoicePrefix}-${new Date().getFullYear()}-${String(form.nextInvoiceNumber).padStart(3, '0')}`}
          />
          <Input
            label={t(language, 'nextQuotationNumber')}
            type="number"
            min="1"
            value={form.nextQuotationNumber}
            onChange={(e) => set('nextQuotationNumber', parseInt(e.target.value) || 1)}
            hint={language === 'ar' ? `سيكون: ${form.quotationPrefix}-${new Date().getFullYear()}-${String(form.nextQuotationNumber).padStart(3, '0')}` : `Preview: ${form.quotationPrefix}-${new Date().getFullYear()}-${String(form.nextQuotationNumber).padStart(3, '0')}`}
          />
        </div>
      </Card>

      {/* Default Templates */}
      <Card>
        <CardHeader title={language === 'ar' ? 'القوالب الافتراضية' : 'Default Templates'} icon={<FileSpreadsheet className="w-5 h-5" />} />
        <div className="space-y-4">
          <TextArea
            label={t(language, 'defaultNotes')}
            value={form.defaultInvoiceNotes}
            onChange={(e) => set('defaultInvoiceNotes', e.target.value)}
            rows={3}
          />
          <TextArea
            label={t(language, 'defaultQuotationNotes')}
            value={form.defaultQuotationNotes}
            onChange={(e) => set('defaultQuotationNotes', e.target.value)}
            rows={3}
          />
          <TextArea
            label={t(language, 'defaultTerms')}
            value={form.defaultTerms}
            onChange={(e) => set('defaultTerms', e.target.value)}
            rows={4}
          />
        </div>
      </Card>

      {/* Bank Details */}
      <Card>
        <CardHeader title={t(language, 'bankDetails')} icon={<Landmark className="w-5 h-5" />} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label={t(language, 'bankName')}
            value={form.bankName}
            onChange={(e) => set('bankName', e.target.value)}
          />
          <Input
            label={t(language, 'bankAccount')}
            value={form.bankAccount}
            onChange={(e) => set('bankAccount', e.target.value)}
          />
          <Input
            label={t(language, 'bankIban')}
            value={form.bankIban}
            onChange={(e) => set('bankIban', e.target.value)}
          />
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end pb-6">
        <Button variant="primary" size="lg" icon={<Save className="w-5 h-5" />} onClick={handleSave}>
          {t(language, 'save')} {t(language, 'settings')}
        </Button>
      </div>
    </div>
  );
}
