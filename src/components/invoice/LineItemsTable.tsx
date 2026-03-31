
import { Trash2, Plus } from 'lucide-react';
import type { LineItem } from '../../types';
import { useSettingsStore } from '../../store/settingsStore';
import { t } from '../../i18n';
import { formatCurrency } from '../../utils/formatters';
import { calcLineItemTotal } from '../../utils/calculations';
import { v4 as uuid } from 'uuid';

interface LineItemsTableProps {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
  currency: any;
  readOnly?: boolean;
}

export function LineItemsTable({ items, onChange, currency, readOnly = false }: LineItemsTableProps) {
  const { language } = useSettingsStore();

  const addItem = () => {
    onChange([
      ...items,
      { id: uuid(), description: '', quantity: 1, unitPrice: 0, unit: '', total: 0 },
    ]);
  };

  const removeItem = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
    onChange(
      items.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'unitPrice') {
          updated.total = calcLineItemTotal(
            field === 'quantity' ? Number(value) : item.quantity,
            field === 'unitPrice' ? Number(value) : item.unitPrice
          );
        }
        return updated;
      })
    );
  };

  if (readOnly) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-start px-4 py-3 font-semibold text-slate-600 w-1/2">{t(language, 'description')}</th>
              <th className="text-center px-3 py-3 font-semibold text-slate-600">{t(language, 'unit')}</th>
              <th className="text-center px-3 py-3 font-semibold text-slate-600">{t(language, 'quantity')}</th>
              <th className="text-end px-4 py-3 font-semibold text-slate-600">{t(language, 'unitPrice')}</th>
              <th className="text-end px-4 py-3 font-semibold text-slate-600">{t(language, 'total')}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={item.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                <td className="px-4 py-3 text-slate-800">{item.description}</td>
                <td className="px-3 py-3 text-center text-slate-600">{item.unit}</td>
                <td className="px-3 py-3 text-center text-slate-800">{item.quantity}</td>
                <td className="px-4 py-3 text-end text-slate-800">{formatCurrency(item.unitPrice, currency, language)}</td>
                <td className="px-4 py-3 text-end font-medium text-slate-800">{formatCurrency(item.total, currency, language)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-sm min-w-[600px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-start px-4 py-3 font-semibold text-slate-600 w-2/5">{t(language, 'description')}</th>
              <th className="text-center px-2 py-3 font-semibold text-slate-600 w-24">{t(language, 'unit')}</th>
              <th className="text-center px-2 py-3 font-semibold text-slate-600 w-20">{t(language, 'quantity')}</th>
              <th className="text-end px-3 py-3 font-semibold text-slate-600 w-32">{t(language, 'unitPrice')}</th>
              <th className="text-end px-4 py-3 font-semibold text-slate-600 w-32">{t(language, 'total')}</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-slate-100 last:border-0">
                <td className="px-3 py-2">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                    placeholder={t(language, 'itemDescription')}
                    className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="text"
                    value={item.unit}
                    onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                    placeholder={language === 'ar' ? 'وحدة' : 'unit'}
                    className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent text-center"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.quantity}
                    onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent text-center"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent text-end"
                  />
                </td>
                <td className="px-3 py-2 text-end">
                  <span className="font-semibold text-slate-800">
                    {formatCurrency(item.total, currency, language)}
                  </span>
                </td>
                <td className="px-2 py-2 text-center">
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors mx-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400 text-sm">
                  {language === 'ar' ? 'لا توجد بنود. اضغط "إضافة بند" لبدء الإضافة.' : 'No items. Click "Add Item" to start.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        onClick={addItem}
        className="flex items-center gap-2 text-sm text-violet-600 hover:text-violet-700 font-medium px-2 py-1.5 rounded-lg hover:bg-violet-50 transition-colors"
      >
        <Plus className="w-4 h-4" />
        {t(language, 'addItem')}
      </button>
    </div>
  );
}
