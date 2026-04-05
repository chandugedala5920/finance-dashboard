# FinanceOS — Personal Finance Dashboard

A clean, modern finance dashboard built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, **Recharts**, and **Zustand**.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm / yarn / pnpm

### Installation

```bash
# 1. Clone / unzip the project
cd finance-dashboard

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
finance-dashboard/
├── app/
│   ├── layout.tsx          # Root layout (theme, sidebar, header)
│   ├── globals.css         # Design tokens (CSS vars), Tailwind base
│   ├── page.tsx            # Dashboard Overview
│   ├── transactions/
│   │   └── page.tsx        # Transactions (filter, sort, search, CRUD)
│   └── insights/
│       └── page.tsx        # Insights & analytics
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx     # Navigation sidebar
│   │   └── Header.tsx      # Top bar (role switcher, theme toggle)
│   ├── charts/
│   │   ├── BalanceTrendChart.tsx   # Area chart (income/expense/balance)
│   │   ├── SpendingPieChart.tsx    # Donut chart (category breakdown)
│   │   └── MonthlyBarChart.tsx     # Grouped bar chart (monthly comparison)
│   └── ui/
│       ├── SummaryCard.tsx         # KPI stat card
│       ├── TransactionRow.tsx      # Single transaction row
│       ├── TransactionModal.tsx    # Add/edit modal form
│       └── EmptyState.tsx          # Empty/no results state
├── lib/
│   ├── mock-data.ts        # 200+ auto-generated mock transactions
│   └── utils.ts            # Formatters, aggregation helpers, filter logic
├── store/
│   └── index.ts            # Zustand store (persisted to localStorage)
└── types/
    └── index.ts            # TypeScript interfaces
```

---

## ✅ Features

### Dashboard Overview
- Summary KPI cards: Total Balance, Income, Expenses, Savings Rate — with MoM % change
- Balance trend area chart (6 months of income / expenses / balance)
- Spending breakdown donut chart (top 8 categories)
- Monthly comparison grouped bar chart
- Recent activity feed

### Transactions
- Paginated list with emoji category icons and color-coded amounts
- **Search** by description, category, or merchant
- **Filter** by type (income/expense), category, and date range
- **Sort** by date, amount, or category (ascending/descending)
- **Export to CSV** (one-click download)
- Hover-reveal Edit/Delete buttons (Admin only)
- Live count + income/expense summary strip

### Insights
- Highest spending category with percentage
- Overall savings rate with contextual advice
- Daily average spend (30-day window)
- MoM expense change (positive/negative with color)
- Savings rate trend area chart
- Category breakdown with progress bars
- 4 auto-generated key observations based on live data

### Role-Based UI
Toggle between roles in the top-right header:
| Role    | Behaviour                                   |
|---------|---------------------------------------------|
| **Admin**  | Can add, edit, and delete transactions   |
| **Viewer** | Read-only — all mutation buttons hidden  |

### Dark Mode
Click the moon/sun icon in the header to toggle dark/light theme.  
Preference is persisted to `localStorage`.

### State Management (Zustand + `persist`)
- All transactions, role, theme, and filter state live in a single Zustand store
- `persist` middleware syncs state to `localStorage` automatically
- Filters are local to the store, not the URL, so they survive navigation

---

## 🎨 Design Decisions

- **Typography**: Playfair Display (headings) + DM Sans (body) + DM Mono (numbers) — intentional pairing for financial readability
- **Color system**: CSS custom properties (`hsl(var(--*))`) with separate light/dark tokens — no Tailwind color classes for theme colors
- **Indian locale**: Currency formatted as ₹ with Indian numbering; city-appropriate merchant names (Swiggy, Zomato, Zerodha, etc.)
- **Animations**: `animate-slide-up` with staggered `animation-delay` on cards to create a cascade entrance effect
- **Responsiveness**: 2-column on mobile → 4-column on desktop; sidebar hidden on mobile with overlay

---

## 🔧 Tech Stack

| Layer           | Choice              | Reason                                      |
|-----------------|---------------------|---------------------------------------------|
| Framework       | Next.js 14 (App Router) | Server-ready, file-based routing        |
| Language        | TypeScript          | Type-safe data models and state             |
| Styling         | Tailwind CSS        | Utility-first with CSS variable theming     |
| Charts          | Recharts            | Composable, React-native SVG charts         |
| State           | Zustand + persist   | Lightweight, no-boilerplate global state    |
| Date utils      | date-fns            | Lightweight, tree-shakable date helpers     |
| Icons           | Lucide React        | Consistent, minimal icon set                |

---

## 📊 Mock Data

`lib/mock-data.ts` generates ~200 realistic transactions covering 6 months:
- Fixed monthly salary + variable freelance/investment income
- Realistic expense distributions across 10 categories
- Indian merchant names and INR amounts
- Data regenerates on each cold start (no seed) — saved to `localStorage` after first load
