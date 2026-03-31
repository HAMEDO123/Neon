# NEON Invoice & Quotation Generator
### نيون للتصميم والبرمجة — نظام الفواتير وعروض الأسعار

A complete, production-ready Invoice and Quotation management system built for **NEON Design & Programming**.

---

## Features

### Dashboard
- Summary cards: total invoices, quotations, values
- Invoice status breakdown (Draft, Sent, Paid, Overdue)
- Recent invoices and quotations at a glance
- Quick action buttons

### Invoices
- Auto-generated invoice numbers (e.g. `INV-2025-001`)
- Full client details, project name, issue/due dates
- Dynamic line items table with auto-calculation
- Discount (percentage or fixed) + Tax/VAT support
- Status tracking: Draft → Sent → Paid / Overdue
- Duplicate, Edit, Delete, View, Export PDF

### Quotations
- Separate system from invoices with own numbering
- Expiry date, Terms & Conditions field
- Status: Draft → Sent → Accepted / Rejected / Expired
- **One-click Convert to Invoice** feature
- Duplicate, Edit, Delete, View, Export PDF

### PDF Export
- Exact visual match to the on-screen preview
- Professional branded design with company logo
- No buttons included in the PDF output
- Print support via browser

### Company Settings
- Upload logo (PNG/JPG/SVG)
- Company name (English + Arabic)
- Contact info, address, website, VAT number
- Default currency, tax rate
- Invoice and quotation number prefixes
- Default notes and terms templates
- Bank account details

### Arabic / English Support
- Full RTL layout for Arabic
- Full LTR layout for English
- Toggle language at any time

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 19 + Vite | UI framework + build tool |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling |
| React Router v6 | Navigation |
| Zustand | State management |
| html2canvas + jsPDF | Exact PDF export |
| Lucide React | Icons |
| UUID | Unique IDs |

---

## Setup & Run

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
# Navigate to the project directory
cd Neon

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## Data Persistence

All data is saved to **localStorage** automatically. No backend required to run locally.

The architecture is structured so that the `utils/storage.ts` functions can be easily replaced with API calls when a backend is added.

### Storage Keys
- `neon_invoices` — Invoice data
- `neon_quotations` — Quotation data
- `neon_settings` — Company settings
- `neon_language` — Selected language

---

## Folder Structure

```
src/
├── components/
│   ├── invoice/          # Invoice preview + line items table
│   ├── quotation/        # Quotation preview
│   ├── layout/           # Sidebar, Header, Layout wrapper
│   └── ui/               # Button, Card, Input, Badge, Modal
├── i18n/                 # English & Arabic translations
├── pages/
│   ├── Dashboard.tsx
│   ├── invoices/         # List, Form (create/edit), View
│   ├── quotations/       # List, Form (create/edit), View
│   └── Settings.tsx
├── store/                # Zustand stores (invoices, quotations, settings)
├── types/                # TypeScript type definitions
└── utils/                # calculations, formatters, pdf, storage, sample data
```

---

## Sample Data

The app loads sample invoices and quotations on first run so you can explore immediately.
Data is stored in localStorage, so refreshing the browser preserves your data.

To reset to sample data, clear localStorage in your browser's DevTools:
1. Open DevTools (F12)
2. Go to Application → Local Storage
3. Delete all `neon_*` keys

---

## License

Private — NEON Design & Programming © 2025
