import React, { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip,
  CartesianGrid, LineChart, Line
} from 'recharts';
import {
  LayoutDashboard, FileText, Receipt, Landmark, Briefcase, Package,
  BarChart3, FileSpreadsheet, Settings, ArrowUpRight,
  AlertCircle, Plus, ArrowRight, Clock, Search, Bell, ChevronDown,
  Sparkles, TrendingUp, Wallet, Smartphone, MapPin, LogOut,
  ShieldCheck, X, RefreshCw, Users
} from 'lucide-react';

// ---------- FX rates (mock — pulled from ExchangeRate-API daily in prod) ----------
const fxRates = {
  GHS: { rate: 1,      symbol: 'GH₵', code: 'GHS', name: 'Ghana Cedi' },
  USD: { rate: 0.0886, symbol: '$',   code: 'USD', name: 'US Dollar' },
  EUR: { rate: 0.0814, symbol: '€',   code: 'EUR', name: 'Euro' },
  GBP: { rate: 0.0696, symbol: '£',   code: 'GBP', name: 'British Pound' },
  NGN: { rate: 14.52,  symbol: '₦',   code: 'NGN', name: 'Nigerian Naira' },
};

// ---------- sample data (stored natively in GHS) ----------
const revenueData = [
  { month: 'Jun', revenue: 435000, expenses: 250000 },
  { month: 'Jul', revenue: 465000, expenses: 277000 },
  { month: 'Aug', revenue: 518000, expenses: 296000 },
  { month: 'Sep', revenue: 588000, expenses: 327000 },
  { month: 'Oct', revenue: 550000, expenses: 309000 },
  { month: 'Nov', revenue: 636000, expenses: 352000 },
  { month: 'Dec', revenue: 695000, expenses: 382000 },
  { month: 'Jan', revenue: 657000, expenses: 363000 },
  { month: 'Feb', revenue: 733000, expenses: 400000 },
  { month: 'Mar', revenue: 804000, expenses: 436000 },
  { month: 'Apr', revenue: 772000, expenses: 417000 },
  { month: 'May', revenue: 886000, expenses: 465000 },
];

const cashForecast = [
  { day: 'W1', actual: 1400000, forecast: 1400000 },
  { day: 'W2', actual: 1485000, forecast: 1485000 },
  { day: 'W3', actual: 1450000, forecast: 1450000 },
  { day: 'W4', actual: 1612000, forecast: 1612000 },
  { day: 'W5', actual: null,    forecast: 1763000 },
  { day: 'W6', actual: null,    forecast: 1822000 },
  { day: 'W7', actual: null,    forecast: 1794000 },
  { day: 'W8', actual: null,    forecast: 1968000 },
];

const recentTxns = [
  { id: 1, date: 'May 14', payee: 'GoldStar Trading Ltd',     category: 'Consulting Revenue',  amount: 141000,  status: 'cleared', account: 'GCB ••4471' },
  { id: 2, date: 'May 13', payee: 'AWS',                       category: 'Software & Hosting',  amount: -9562,   status: 'cleared', account: 'Stanbic ••2003', native: { amount: -847.32, currency: 'USD' } },
  { id: 3, date: 'May 13', payee: 'Paystack Settlement',       category: 'Sales Revenue',       amount: 48300,   status: 'cleared', account: 'GCB ••4471' },
  { id: 4, date: 'May 12', payee: 'Volta Logistics',           category: 'Consulting Revenue',  amount: 94800,   status: 'pending', account: 'GCB ••4471' },
  { id: 5, date: 'May 11', payee: 'Office Lease — East Legon', category: 'Rent',                 amount: -36100,  status: 'cleared', account: 'GCB ••4471' },
  { id: 6, date: 'May 10', payee: 'Adobe Creative Cloud',      category: 'Uncategorized',       amount: -1015,   status: 'review',  account: 'Stanbic ••2003', native: { amount: -89.99, currency: 'USD' } },
];

const outstandingInvoices = [
  { id: 'INV-2047', client: 'GoldStar Trading Ltd',       amount: 163700, daysOverdue: 0,  dueIn: 8,  status: 'sent' },
  { id: 'INV-2045', client: 'Korle Bu Medical Supplies',  amount: 92500,  daysOverdue: 12,            status: 'overdue' },
  { id: 'INV-2042', client: 'Densu Capital Partners',     amount: 248400, daysOverdue: 0,  dueIn: 21, status: 'sent' },
  { id: 'INV-2038', client: 'Achimota Holdings',          amount: 72300,  daysOverdue: 47,            status: 'overdue' },
];

const projects = [
  { name: 'GoldStar Q2 Engagement', client: 'GoldStar Trading Ltd',   revenue: 316000, costs: 126000, margin: 60, hours: 142 },
  { name: 'Volta Integration',       client: 'Volta Logistics',        revenue: 209000, costs: 110000, margin: 47, hours: 98 },
  { name: 'Densu Capital Advisory',  client: 'Densu Capital Partners', revenue: 395000, costs: 137000, margin: 65, hours: 187 },
];

const workerPunches = [
  { time: '07:58 AM', type: 'in',  location: 'GoldStar HQ, East Legon' },
  { time: '12:30 PM', type: 'out', location: 'GoldStar HQ, East Legon', note: 'Lunch' },
  { time: '01:15 PM', type: 'in',  location: 'GoldStar HQ, East Legon' },
];

// ---------- formatting helpers ----------
const formatMoney = (ghsAmount, currency, decimals = 0) => {
  const fx = fxRates[currency];
  const converted = ghsAmount * fx.rate;
  const abs = Math.abs(converted);
  const sign = converted < 0 ? '-' : '';
  const locale = currency === 'GHS' ? 'en-GH' : 'en-US';
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(abs);
  return `${sign}${fx.symbol}${currency === 'GHS' ? '' : ''}${formatted}`;
};

export default function KCEDashboard() {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [period] = useState('Last 12 months');
  const [currency, setCurrency] = useState('GHS');
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [showWorkerView, setShowWorkerView] = useState(false);
  const [clockedIn, setClockedIn] = useState(true);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard',  icon: LayoutDashboard },
    { id: 'invoices',  label: 'Invoices',   icon: FileText,        badge: 4 },
    { id: 'expenses',  label: 'Expenses',   icon: Receipt },
    { id: 'banking',   label: 'Banking',    icon: Landmark,        badge: 12 },
    { id: 'projects',  label: 'Projects',   icon: Briefcase },
    { id: 'inventory', label: 'Inventory',  icon: Package },
    { id: 'reports',   label: 'Reports',    icon: BarChart3 },
    { id: 'tax',       label: 'Tax Center', icon: FileSpreadsheet },
    { id: 'workforce', label: 'Workforce',  icon: Users,           badge: 8 },
  ];

  const totalRevenue = revenueData.reduce((s, m) => s + m.revenue, 0);
  const totalExpenses = revenueData.reduce((s, m) => s + m.expenses, 0);
  const netProfit = totalRevenue - totalExpenses;
  const cashOnHand = 1612000;
  const usdGhs = (1 / fxRates.USD.rate).toFixed(2);

  return (
    <div className="kce-app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

        .kce-app {
          --bg: #F8F5EE; --surface: #FFFFFF;
          --ink: #1A1817; --ink-soft: #4A4641; --ink-muted: #8B857C;
          --line: #E8E2D4; --line-soft: #F0EBDD;
          --accent: #2F5D50; --accent-soft: #E7EFEA;
          --positive: #2F5D50; --negative: #B8472C; --warning: #C97B30;
          --sidebar-bg: #1A1817; --sidebar-text: #A8A095;
          --sidebar-active-bg: #2A2724; --sidebar-active-text: #F8F5EE;
          font-family: 'Manrope', sans-serif;
          color: var(--ink); background: var(--bg);
          min-height: 100vh; display: flex;
          font-size: 14px; line-height: 1.5;
          -webkit-font-smoothing: antialiased;
        }
        .kce-app * { box-sizing: border-box; }
        .mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }

        .sidebar { width: 232px; background: var(--sidebar-bg); color: var(--sidebar-text); padding: 24px 16px; display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; flex-shrink: 0; }
        .brand { display: flex; align-items: center; gap: 10px; padding: 8px 12px 24px; border-bottom: 1px solid #2A2724; margin-bottom: 16px; }
        .brand-mark { width: 32px; height: 32px; border-radius: 8px; background: var(--bg); color: var(--sidebar-bg); display: grid; place-items: center; font-family: 'Fraunces', serif; font-weight: 600; font-size: 16px; letter-spacing: -0.04em; }
        .brand-name { color: var(--sidebar-active-text); font-weight: 600; font-size: 15px; letter-spacing: -0.01em; }
        .brand-sub { font-size: 11px; color: var(--ink-muted); margin-top: 1px; }
        .nav-section { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #6B6660; padding: 16px 12px 8px; }
        .nav-item { display: flex; align-items: center; gap: 11px; padding: 9px 12px; border-radius: 7px; color: var(--sidebar-text); cursor: pointer; font-size: 13.5px; font-weight: 500; transition: all 0.15s ease; margin-bottom: 1px; }
        .nav-item:hover { background: #232220; color: var(--sidebar-active-text); }
        .nav-item.active { background: var(--sidebar-active-bg); color: var(--sidebar-active-text); }
        .nav-badge { margin-left: auto; font-size: 11px; padding: 1px 7px; background: var(--accent); color: white; border-radius: 10px; font-weight: 600; }
        .nav-item.active .nav-badge { background: var(--bg); color: var(--sidebar-bg); }
        .sidebar-foot { margin-top: auto; padding-top: 16px; border-top: 1px solid #2A2724; }

        .main { flex: 1; min-width: 0; }
        .topbar { padding: 14px 32px; display: flex; align-items: center; border-bottom: 1px solid var(--line); background: var(--bg); position: sticky; top: 0; z-index: 10; gap: 12px; }
        .search { display: flex; align-items: center; gap: 8px; background: var(--surface); border: 1px solid var(--line); padding: 7px 12px; border-radius: 8px; width: 300px; font-size: 13px; color: var(--ink-muted); }
        .top-actions { margin-left: auto; display: flex; align-items: center; gap: 8px; }

        .currency-picker { position: relative; }
        .currency-btn { display: flex; align-items: center; gap: 8px; padding: 7px 12px; border: 1px solid var(--line); background: var(--surface); border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }
        .currency-menu { position: absolute; top: calc(100% + 6px); right: 0; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 6px; min-width: 290px; box-shadow: 0 8px 24px rgba(0,0,0,0.08); z-index: 50; }
        .currency-menu-head { padding: 12px 12px 10px; border-bottom: 1px solid var(--line-soft); margin-bottom: 6px; }
        .currency-menu-title { font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-muted); font-weight: 700; margin-bottom: 8px; }
        .rate-display { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--ink-soft); }
        .live-dot { width: 7px; height: 7px; background: var(--positive); border-radius: 4px; animation: pulse 2s infinite; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }
        .currency-option { display: flex; align-items: center; gap: 10px; padding: 9px 10px; border-radius: 6px; cursor: pointer; font-size: 13px; }
        .currency-option:hover { background: var(--bg); }
        .currency-option.active { background: var(--accent-soft); color: var(--accent); font-weight: 600; }
        .currency-option-code { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--ink-muted); margin-left: auto; }
        .currency-option.active .currency-option-code { color: var(--accent); }

        .icon-btn { width: 34px; height: 34px; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); display: grid; place-items: center; cursor: pointer; color: var(--ink-soft); }
        .preview-btn { display: flex; align-items: center; gap: 6px; padding: 7px 12px; border: 1px solid var(--accent); background: var(--accent-soft); color: var(--accent); border-radius: 8px; font-size: 12.5px; font-weight: 600; cursor: pointer; }
        .user-chip { display: flex; align-items: center; gap: 10px; padding: 4px 10px 4px 4px; border: 1px solid var(--line); background: var(--surface); border-radius: 22px; cursor: pointer; font-size: 13px; font-weight: 500; }
        .avatar { width: 28px; height: 28px; border-radius: 14px; background: var(--accent); color: white; display: grid; place-items: center; font-size: 12px; font-weight: 600; }
        .role-chip { font-size: 10px; padding: 2px 7px; border-radius: 4px; background: var(--ink); color: var(--bg); font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }

        .page { padding: 28px 32px; max-width: 1400px; }
        .page-head { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 28px; }
        .page-title { font-family: 'Fraunces', serif; font-weight: 500; font-size: 36px; letter-spacing: -0.025em; line-height: 1.05; }
        .page-sub { color: var(--ink-muted); font-size: 14px; margin-top: 6px; }
        .period-picker { display: flex; align-items: center; gap: 8px; padding: 9px 14px; border: 1px solid var(--line); background: var(--surface); border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer; }

        .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 20px; }
        .kpi { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 20px; position: relative; overflow: hidden; }
        .kpi-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-muted); font-weight: 600; }
        .kpi-value { font-family: 'Fraunces', serif; font-weight: 500; font-size: 28px; letter-spacing: -0.02em; margin-top: 10px; line-height: 1.05; font-variant-numeric: tabular-nums; }
        .kpi-delta { margin-top: 14px; display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; padding: 3px 8px; border-radius: 12px; }
        .kpi-delta.up { background: var(--accent-soft); color: var(--accent); }
        .kpi-delta.down { background: #F7E5DE; color: var(--negative); }
        .kpi-sub { font-size: 12px; color: var(--ink-muted); margin-left: 8px; }
        .kpi-glyph { position: absolute; top: 18px; right: 18px; width: 30px; height: 30px; border-radius: 8px; background: var(--line-soft); color: var(--ink-soft); display: grid; place-items: center; }

        .grid-2 { display: grid; grid-template-columns: 2fr 1fr; gap: 14px; margin-bottom: 20px; }
        .grid-split { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px; }
        .card { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 20px; }
        .card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .card-title { font-family: 'Fraunces', serif; font-weight: 500; font-size: 19px; letter-spacing: -0.015em; }
        .card-sub { font-size: 12px; color: var(--ink-muted); margin-top: 2px; }
        .card-link { font-size: 12px; color: var(--accent); font-weight: 600; display: inline-flex; align-items: center; gap: 4px; cursor: pointer; }
        .legend { display: flex; gap: 16px; }
        .legend-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--ink-soft); }
        .legend-dot { width: 8px; height: 8px; border-radius: 4px; }

        .insight { background: linear-gradient(135deg, #2F5D50 0%, #244A40 100%); color: #F5F1E6; border-radius: 14px; padding: 20px; margin-bottom: 20px; display: flex; gap: 16px; align-items: flex-start; position: relative; overflow: hidden; }
        .insight::before { content: ''; position: absolute; top: -40px; right: -40px; width: 160px; height: 160px; border-radius: 50%; background: radial-gradient(circle, rgba(245,241,230,0.08), transparent 70%); }
        .insight-icon { background: rgba(245,241,230,0.15); width: 34px; height: 34px; border-radius: 8px; display: grid; place-items: center; flex-shrink: 0; }
        .insight-title { font-family: 'Fraunces', serif; font-size: 17px; font-weight: 500; margin-bottom: 4px; }
        .insight-body { font-size: 13px; color: #C8C0B0; line-height: 1.55; }
        .insight-actions { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
        .insight-btn { background: rgba(245,241,230,0.12); color: #F5F1E6; border: 1px solid rgba(245,241,230,0.18); padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; }
        .insight-btn.primary { background: var(--bg); color: var(--sidebar-bg); border-color: var(--bg); }

        .txn-row { display: grid; grid-template-columns: 56px 1fr 130px 90px 140px; align-items: center; gap: 10px; padding: 11px 0; border-top: 1px solid var(--line-soft); font-size: 13px; }
        .txn-row:first-of-type { border-top: 0; }
        .txn-date { color: var(--ink-muted); font-size: 12px; }
        .txn-payee { font-weight: 600; }
        .txn-account { color: var(--ink-muted); font-size: 11px; margin-top: 1px; }
        .txn-cat { color: var(--ink-soft); font-size: 12px; }
        .txn-amount { text-align: right; font-weight: 600; }
        .txn-amount.in { color: var(--positive); }
        .txn-native { font-size: 10px; color: var(--ink-muted); margin-top: 1px; text-align: right; }
        .pill { display: inline-block; font-size: 11px; padding: 2px 8px; border-radius: 10px; font-weight: 600; text-align: center; }
        .pill.cleared { background: var(--accent-soft); color: var(--accent); }
        .pill.pending { background: #FBF1DD; color: var(--warning); }
        .pill.review { background: #F7E5DE; color: var(--negative); }
        .pill.sent { background: #EDE7F5; color: #5A4A7A; }
        .pill.overdue { background: #F7E5DE; color: var(--negative); }

        .inv-row { display: grid; grid-template-columns: 1fr auto; padding: 13px 0; border-top: 1px solid var(--line-soft); gap: 12px; }
        .inv-row:first-of-type { border-top: 0; }
        .inv-id { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--ink-muted); }
        .inv-client { font-weight: 600; margin-top: 1px; }
        .inv-meta { font-size: 11px; color: var(--ink-muted); margin-top: 2px; }
        .inv-amt { font-family: 'Fraunces', serif; font-size: 18px; text-align: right; font-weight: 500; font-variant-numeric: tabular-nums; }

        .project-bar { height: 6px; border-radius: 3px; background: var(--line-soft); overflow: hidden; margin-top: 8px; }
        .project-fill { height: 100%; background: var(--accent); }
        .project-card { border-top: 1px solid var(--line-soft); padding: 14px 0; }
        .project-card:first-of-type { border-top: 0; padding-top: 0; }

        .empty-state { padding: 60px 20px; text-align: center; color: var(--ink-muted); }
        .empty-title { font-family: 'Fraunces', serif; font-size: 24px; color: var(--ink); margin-bottom: 6px; }

        .recharts-cartesian-axis-tick-value { font-family: 'JetBrains Mono', monospace !important; font-size: 11px !important; }
        .recharts-tooltip-wrapper { outline: none !important; }

        /* WORKER MOBILE PREVIEW */
        .worker-overlay { position: fixed; inset: 0; background: rgba(26, 24, 23, 0.75); backdrop-filter: blur(8px); display: grid; place-items: center; z-index: 100; padding: 24px; }
        .worker-shell { display: flex; align-items: center; gap: 48px; max-width: 880px; }
        .worker-info { color: #F5F1E6; max-width: 320px; }
        .worker-info-tag { display: inline-block; padding: 4px 10px; background: rgba(245,241,230,0.12); border: 1px solid rgba(245,241,230,0.22); border-radius: 6px; font-size: 11px; color: #F5F1E6; font-weight: 600; margin-bottom: 16px; font-family: 'JetBrains Mono', monospace; }
        .worker-info-title { font-family: 'Fraunces', serif; font-size: 30px; font-weight: 500; line-height: 1.1; margin-bottom: 12px; letter-spacing: -0.02em; }
        .worker-info-body { color: #C8C0B0; font-size: 14px; line-height: 1.6; margin-bottom: 18px; }
        .worker-feature-list { list-style: none; padding: 0; margin: 0; }
        .worker-feature-list li { font-size: 13px; color: #D8D2C2; padding: 5px 0; display: flex; align-items: flex-start; gap: 10px; }
        .worker-feature-list li::before { content: ''; width: 5px; height: 5px; background: #5AD49E; border-radius: 3px; margin-top: 8px; flex-shrink: 0; }
        .worker-close { position: fixed; top: 24px; right: 24px; width: 40px; height: 40px; border-radius: 20px; background: rgba(245,241,230,0.1); border: 1px solid rgba(245,241,230,0.2); display: grid; place-items: center; cursor: pointer; color: #F5F1E6; z-index: 110; }

        .phone { width: 358px; height: 720px; background: #1A1817; border-radius: 44px; padding: 11px; box-shadow: 0 30px 60px rgba(0,0,0,0.5), 0 0 0 1.5px #2A2724; position: relative; }
        .phone-notch { position: absolute; top: 22px; left: 50%; transform: translateX(-50%); width: 96px; height: 24px; background: #1A1817; border-radius: 12px; z-index: 2; }
        .phone-screen { width: 100%; height: 100%; background: var(--bg); border-radius: 33px; overflow: hidden; display: flex; flex-direction: column; position: relative; }
        .phone-status { padding: 18px 24px 4px; display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 600; }
        .phone-content { flex: 1; padding: 16px 22px; overflow-y: auto; display: flex; flex-direction: column; }
        .worker-header { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
        .worker-avatar { width: 38px; height: 38px; border-radius: 19px; background: var(--accent); color: white; display: grid; place-items: center; font-weight: 700; font-size: 13px; }
        .worker-name { font-weight: 700; font-size: 14px; line-height: 1.2; }
        .worker-sub { font-size: 11px; color: var(--ink-muted); margin-top: 1px; }
        .worker-role-chip { background: var(--ink); color: var(--bg); font-size: 9px; padding: 2px 6px; border-radius: 3px; font-weight: 700; letter-spacing: 0.06em; margin-left: auto; }

        .status-card { background: var(--ink); color: var(--bg); border-radius: 18px; padding: 20px; margin-bottom: 14px; position: relative; overflow: hidden; }
        .status-card::before { content: ''; position: absolute; top: -20px; right: -20px; width: 120px; height: 120px; border-radius: 50%; background: radial-gradient(circle, rgba(47,93,80,0.4), transparent 70%); }
        .status-label { font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(245,241,230,0.6); font-weight: 600; position: relative; z-index: 1; }
        .status-indicator { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; margin-top: 4px; }
        .status-dot { width: 8px; height: 8px; border-radius: 4px; background: #5AD49E; box-shadow: 0 0 8px #5AD49E; animation: pulse 2s infinite; }
        .status-time { font-family: 'Fraunces', serif; font-size: 40px; font-weight: 500; margin-top: 8px; letter-spacing: -0.02em; line-height: 1; position: relative; z-index: 1; }
        .status-meta { font-size: 11px; color: rgba(245,241,230,0.7); margin-top: 8px; position: relative; z-index: 1; }

        .clock-btn { width: 100%; padding: 16px; border-radius: 14px; background: var(--accent); color: white; border: none; font-family: 'Manrope', sans-serif; font-size: 15px; font-weight: 700; cursor: pointer; margin-bottom: 12px; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 14px rgba(47,93,80,0.3); }
        .clock-btn.out { background: var(--negative); box-shadow: 0 4px 14px rgba(184,71,44,0.3); }

        .location-card { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 12px; margin-bottom: 12px; display: flex; align-items: center; gap: 10px; }
        .location-icon { width: 32px; height: 32px; border-radius: 16px; background: var(--accent-soft); color: var(--accent); display: grid; place-items: center; flex-shrink: 0; }
        .location-text { flex: 1; font-size: 12px; }
        .location-place { font-weight: 600; }
        .location-coords { color: var(--ink-muted); font-size: 10.5px; margin-top: 1px; font-family: 'JetBrains Mono', monospace; }
        .geofence-ok { font-size: 10px; color: var(--positive); font-weight: 700; display: flex; align-items: center; gap: 3px; }

        .punches-title { font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-muted); font-weight: 700; margin: 4px 0 8px; }
        .punch-row { display: flex; align-items: center; gap: 8px; padding: 7px 0; font-size: 12px; }
        .punch-time { font-family: 'JetBrains Mono', monospace; font-weight: 600; width: 76px; }
        .punch-type { font-size: 10px; padding: 2px 6px; border-radius: 4px; font-weight: 700; letter-spacing: 0.04em; }
        .punch-type.in { background: var(--accent-soft); color: var(--accent); }
        .punch-type.out { background: #FBF1DD; color: var(--warning); }
        .punch-loc { color: var(--ink-muted); font-size: 11px; flex: 1; text-align: right; }

        .phone-foot { padding: 12px 22px; border-top: 1px solid var(--line); font-size: 11px; color: var(--ink-muted); display: flex; justify-content: space-between; align-items: center; }
        .phone-foot-logout { color: var(--negative); font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 4px; }
      `}</style>

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">K</div>
          <div>
            <div className="brand-name">KCE Dynamics</div>
            <div className="brand-sub">Fiscal Year 2026 · GHS</div>
          </div>
        </div>
        <div className="nav-section">Workspace</div>
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <div key={item.id} className={`nav-item ${activeNav === item.id ? 'active' : ''}`} onClick={() => setActiveNav(item.id)}>
              <Icon size={16} strokeWidth={2} />
              <span>{item.label}</span>
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </div>
          );
        })}
        <div className="sidebar-foot">
          <div className="nav-item" onClick={() => setActiveNav('settings')}>
            <Settings size={16} />
            <span>Settings</span>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className="main">
        <div className="topbar">
          <div className="search">
            <Search size={14} />
            <span>Search transactions, invoices, contacts…</span>
          </div>
          <div className="top-actions">
            <button className="preview-btn" onClick={() => setShowWorkerView(true)}>
              <Smartphone size={14} />
              <span>Preview worker app</span>
            </button>

            <div className="currency-picker">
              <button className="currency-btn" onClick={() => setCurrencyOpen(!currencyOpen)}>
                <span className="mono">{fxRates[currency].symbol} {currency}</span>
                <ChevronDown size={13} />
              </button>
              {currencyOpen && (
                <div className="currency-menu">
                  <div className="currency-menu-head">
                    <div className="currency-menu-title">Display currency</div>
                    <div className="rate-display">
                      <span className="live-dot"></span>
                      <span className="mono" style={{fontWeight: 600, color: 'var(--ink)'}}>1 USD = GH₵{usdGhs}</span>
                      <RefreshCw size={11} style={{color: 'var(--ink-muted)', cursor: 'pointer', marginLeft: 'auto'}} />
                    </div>
                  </div>
                  {Object.entries(fxRates).map(([code, fx]) => (
                    <div
                      key={code}
                      className={`currency-option ${currency === code ? 'active' : ''}`}
                      onClick={() => { setCurrency(code); setCurrencyOpen(false); }}
                    >
                      <span className="mono" style={{fontSize: 13, width: 28}}>{fx.symbol}</span>
                      <span>{fx.name}</span>
                      <span className="currency-option-code">{code}</span>
                    </div>
                  ))}
                  <div style={{padding: '10px 12px', fontSize: 11, color: 'var(--ink-muted)', borderTop: '1px solid var(--line-soft)', marginTop: 6, lineHeight: 1.5}}>
                    Books recorded in GHS. Other currencies are display-only conversions.
                  </div>
                </div>
              )}
            </div>

            <div className="icon-btn"><Bell size={16} /></div>
            <div className="icon-btn"><Plus size={16} /></div>
            <div className="user-chip">
              <div className="avatar">KE</div>
              <span>K. Edwards</span>
              <span className="role-chip">Owner</span>
              <ChevronDown size={14} />
            </div>
          </div>
        </div>

        {activeNav === 'dashboard' ? (
          <div className="page">
            <div className="page-head">
              <div>
                <h1 className="page-title">Good afternoon, Kevin.</h1>
                <div className="page-sub">Where KCE Dynamics stands today — Thursday, 14 May 2026 · Accra time</div>
              </div>
              <div className="period-picker">
                <span>{period}</span>
                <ChevronDown size={14} />
              </div>
            </div>

            <div className="insight">
              <div className="insight-icon"><Sparkles size={18} /></div>
              <div style={{flex: 1, position: 'relative', zIndex: 1}}>
                <div className="insight-title">3 things worth your attention</div>
                <div className="insight-body">
                  Achimota Holdings' invoice (INV-2038) is now <strong style={{color: '#F5F1E6'}}>47 days overdue</strong> — your slowest-paying client. AWS spend is up <strong style={{color: '#F5F1E6'}}>34%</strong> vs last quarter, mostly from the new staging environment. The cedi weakened <strong style={{color: '#F5F1E6'}}>2.5%</strong> against USD this month — your dollar-billed clients (GoldStar, Densu) are quietly delivering a {formatMoney(38400, currency)} FX gain.
                </div>
                <div className="insight-actions">
                  <button className="insight-btn primary">Send reminder to Achimota</button>
                  <button className="insight-btn">Review AWS spike</button>
                  <button className="insight-btn">Dismiss</button>
                </div>
              </div>
            </div>

            <div className="kpi-grid">
              <div className="kpi">
                <div className="kpi-glyph"><Wallet size={15} /></div>
                <div className="kpi-label">Cash on hand</div>
                <div className="kpi-value">{formatMoney(cashOnHand, currency)}</div>
                <div>
                  <span className="kpi-delta up"><ArrowUpRight size={12}/> 11.2%</span>
                  <span className="kpi-sub">vs last month</span>
                </div>
              </div>
              <div className="kpi">
                <div className="kpi-glyph"><TrendingUp size={15} /></div>
                <div className="kpi-label">Revenue (12mo)</div>
                <div className="kpi-value">{formatMoney(totalRevenue, currency)}</div>
                <div>
                  <span className="kpi-delta up"><ArrowUpRight size={12}/> 22.4%</span>
                  <span className="kpi-sub">YoY</span>
                </div>
              </div>
              <div className="kpi">
                <div className="kpi-glyph"><Receipt size={15} /></div>
                <div className="kpi-label">Expenses (12mo)</div>
                <div className="kpi-value">{formatMoney(totalExpenses, currency)}</div>
                <div>
                  <span className="kpi-delta down"><ArrowUpRight size={12}/> 18.1%</span>
                  <span className="kpi-sub">YoY</span>
                </div>
              </div>
              <div className="kpi">
                <div className="kpi-glyph"><BarChart3 size={15} /></div>
                <div className="kpi-label">Net profit</div>
                <div className="kpi-value">{formatMoney(netProfit, currency)}</div>
                <div>
                  <span className="kpi-delta up"><ArrowUpRight size={12}/> 29.7%</span>
                  <span className="kpi-sub">YoY</span>
                </div>
              </div>
            </div>

            <div className="grid-2">
              <div className="card">
                <div className="card-head">
                  <div>
                    <div className="card-title">Revenue vs. expenses</div>
                    <div className="card-sub">Monthly · {currency === 'GHS' ? 'amounts in cedis' : `displayed in ${currency}`}</div>
                  </div>
                  <div className="legend">
                    <div className="legend-item"><div className="legend-dot" style={{background: '#2F5D50'}}/>Revenue</div>
                    <div className="legend-item"><div className="legend-dot" style={{background: '#B8472C'}}/>Expenses</div>
                  </div>
                </div>
                <div style={{height: 260}}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueData.map(d => ({...d, revenue: d.revenue * fxRates[currency].rate, expenses: d.expenses * fxRates[currency].rate}))} margin={{top: 5, right: 10, left: 0, bottom: 0}}>
                      <defs>
                        <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2F5D50" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#2F5D50" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#B8472C" stopOpacity={0.18}/>
                          <stop offset="95%" stopColor="#B8472C" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#F0EBDD" vertical={false} />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#8B857C'}}/>
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#8B857C'}} tickFormatter={(v) => `${fxRates[currency].symbol}${v >= 1000 ? (v/1000).toFixed(0) + 'k' : Math.round(v)}`}/>
                      <Tooltip
                        contentStyle={{background: '#1A1817', border: 'none', borderRadius: 8, color: '#F8F5EE', fontSize: 12, fontFamily: 'JetBrains Mono'}}
                        formatter={(v) => `${fxRates[currency].symbol}${new Intl.NumberFormat('en-US', {maximumFractionDigits: 0}).format(v)}`}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#2F5D50" strokeWidth={2} fill="url(#revGrad)"/>
                      <Area type="monotone" dataKey="expenses" stroke="#B8472C" strokeWidth={2} fill="url(#expGrad)"/>
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card">
                <div className="card-head">
                  <div>
                    <div className="card-title">Cash forecast</div>
                    <div className="card-sub">8-week projection</div>
                  </div>
                </div>
                <div style={{height: 200}}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={cashForecast.map(d => ({...d, actual: d.actual ? d.actual * fxRates[currency].rate : null, forecast: d.forecast * fxRates[currency].rate}))} margin={{top: 5, right: 10, left: 0, bottom: 0}}>
                      <CartesianGrid stroke="#F0EBDD" vertical={false}/>
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#8B857C', fontSize: 11}}/>
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#8B857C', fontSize: 11}} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`}/>
                      <Tooltip
                        contentStyle={{background: '#1A1817', border: 'none', borderRadius: 8, color: '#F8F5EE', fontSize: 12, fontFamily: 'JetBrains Mono'}}
                        formatter={(v) => v ? `${fxRates[currency].symbol}${new Intl.NumberFormat('en-US', {maximumFractionDigits: 0}).format(v)}` : '—'}
                      />
                      <Line type="monotone" dataKey="actual" stroke="#1A1817" strokeWidth={2.5} dot={{r: 3, fill: '#1A1817'}}/>
                      <Line type="monotone" dataKey="forecast" stroke="#2F5D50" strokeWidth={2} strokeDasharray="4 4" dot={{r: 3, fill: '#2F5D50'}}/>
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div style={{marginTop: 14, padding: 12, background: 'var(--bg)', borderRadius: 10, fontSize: 12}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 6}}>
                    <span style={{color: 'var(--ink-muted)'}}>Projected EOQ</span>
                    <span className="mono" style={{fontWeight: 600}}>{formatMoney(1968000, currency)}</span>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <span style={{color: 'var(--ink-muted)'}}>Runway (current burn)</span>
                    <span className="mono" style={{fontWeight: 600, color: 'var(--positive)'}}>14.2 months</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid-split">
              <div className="card">
                <div className="card-head">
                  <div>
                    <div className="card-title">Recent activity</div>
                    <div className="card-sub">GCB ••4471 and Stanbic ••2003</div>
                  </div>
                  <div className="card-link">View all <ArrowRight size={12}/></div>
                </div>
                <div>
                  {recentTxns.map(t => (
                    <div key={t.id} className="txn-row">
                      <div className="txn-date mono">{t.date}</div>
                      <div>
                        <div className="txn-payee">{t.payee}</div>
                        <div className="txn-account">{t.account}</div>
                      </div>
                      <div className="txn-cat">{t.category}</div>
                      <div><span className={`pill ${t.status}`}>{t.status}</span></div>
                      <div>
                        <div className={`txn-amount mono ${t.amount > 0 ? 'in' : ''}`}>
                          {t.amount > 0 ? '+' : ''}{formatMoney(t.amount, currency, 2)}
                        </div>
                        {t.native && (
                          <div className="txn-native mono">
                            originally {t.native.currency} {Math.abs(t.native.amount).toFixed(2)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-head">
                  <div>
                    <div className="card-title">Outstanding invoices</div>
                    <div className="card-sub">{formatMoney(outstandingInvoices.reduce((s,i)=>s+i.amount,0), currency)} in receivables</div>
                  </div>
                  <div className="card-link">New invoice <Plus size={12}/></div>
                </div>
                <div>
                  {outstandingInvoices.map(inv => (
                    <div key={inv.id} className="inv-row">
                      <div>
                        <div className="inv-id">{inv.id}</div>
                        <div className="inv-client">{inv.client}</div>
                        <div className="inv-meta">
                          {inv.status === 'overdue' ? (
                            <span style={{color: 'var(--negative)'}}><AlertCircle size={10} style={{display: 'inline', marginRight: 3, verticalAlign: -1}}/>{inv.daysOverdue} days overdue</span>
                          ) : (
                            <span><Clock size={10} style={{display: 'inline', marginRight: 3, verticalAlign: -1}}/>Due in {inv.dueIn} days</span>
                          )}
                        </div>
                      </div>
                      <div style={{textAlign: 'right'}}>
                        <div className="inv-amt">{formatMoney(inv.amount, currency)}</div>
                        <span className={`pill ${inv.status}`} style={{marginTop: 6}}>{inv.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-head">
                <div>
                  <div className="card-title">Project profitability</div>
                  <div className="card-sub">Active engagements — where QuickBooks falls short</div>
                </div>
                <div className="card-link">All projects <ArrowRight size={12}/></div>
              </div>
              <div>
                {projects.map((p, i) => (
                  <div key={i} className="project-card">
                    <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: 16, alignItems: 'center'}}>
                      <div>
                        <div style={{fontWeight: 600, fontSize: 14}}>{p.name}</div>
                        <div style={{color: 'var(--ink-muted)', fontSize: 12, marginTop: 2}}>{p.client} · {p.hours}h logged</div>
                      </div>
                      <div>
                        <div style={{fontSize: 11, color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600}}>Revenue</div>
                        <div className="mono" style={{fontSize: 15, fontWeight: 600, marginTop: 2}}>{formatMoney(p.revenue, currency)}</div>
                      </div>
                      <div>
                        <div style={{fontSize: 11, color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600}}>Costs</div>
                        <div className="mono" style={{fontSize: 15, fontWeight: 600, marginTop: 2}}>{formatMoney(p.costs, currency)}</div>
                      </div>
                      <div>
                        <div style={{fontSize: 11, color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600}}>Margin</div>
                        <div style={{fontSize: 15, fontWeight: 600, marginTop: 2, color: 'var(--positive)'}} className="mono">{p.margin}%</div>
                      </div>
                      <div>
                        <div className="project-bar">
                          <div className="project-fill" style={{width: `${p.margin}%`}}/>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="page">
            <div className="empty-state">
              <div className="empty-title">{navItems.find(n => n.id === activeNav)?.label || 'Settings'}</div>
              <div style={{fontSize: 14, maxWidth: 420, margin: '0 auto'}}>
                This section is part of the full build. Click <strong>Dashboard</strong> on the left to return to the working prototype.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* WORKER MOBILE PREVIEW */}
      {showWorkerView && (
        <div className="worker-overlay" onClick={(e) => { if (e.target.classList.contains('worker-overlay')) setShowWorkerView(false); }}>
          <button className="worker-close" onClick={() => setShowWorkerView(false)}>
            <X size={18} />
          </button>

          <div className="worker-shell">
            <div className="worker-info">
              <div className="worker-info-tag">clock.kcedynamics.com</div>
              <h2 className="worker-info-title">What workers see — and only this.</h2>
              <p className="worker-info-body">
                Phone-only login via Arkesel SMS code. Zero access to bookkeeping, payroll, or other workers' data — enforced by Postgres row-level security, not just the UI.
              </p>
              <ul className="worker-feature-list">
                <li>Phone-only login (no email needed)</li>
                <li>GPS captured at punch, not continuously</li>
                <li>Geofence validates against assigned site</li>
                <li>Optional selfie verification</li>
                <li>Works offline · syncs when reconnected</li>
                <li>"Add to Home Screen" — no app store</li>
              </ul>
            </div>

            <div className="phone">
              <div className="phone-notch"></div>
              <div className="phone-screen">
                <div className="phone-status">
                  <span className="mono">2:42</span>
                  <span style={{fontSize: 11, color: 'var(--ink-muted)'}}>●●● MTN 5G</span>
                </div>

                <div className="phone-content">
                  <div className="worker-header">
                    <div className="worker-avatar">AM</div>
                    <div>
                      <div className="worker-name">Ama Mensah</div>
                      <div className="worker-sub">Field Tech · KCE-0142</div>
                    </div>
                    <span className="worker-role-chip">Worker</span>
                  </div>

                  <div className="status-card">
                    <div className="status-label">Currently</div>
                    <div className="status-indicator">
                      <span className="status-dot"></span>
                      <span>{clockedIn ? 'Clocked in since 01:15 PM' : 'Clocked out'}</span>
                    </div>
                    <div className="status-time">{clockedIn ? '2h 07m' : '0h 00m'}</div>
                    <div className="status-meta">{clockedIn ? 'on GoldStar Q2 Engagement · 6h 34m total today' : 'Tap below to start your shift'}</div>
                  </div>

                  <button className={`clock-btn ${clockedIn ? 'out' : ''}`} onClick={() => setClockedIn(!clockedIn)}>
                    <Clock size={18} />
                    <span>{clockedIn ? 'Clock Out' : 'Clock In'}</span>
                  </button>

                  <div className="location-card">
                    <div className="location-icon"><MapPin size={16} /></div>
                    <div className="location-text">
                      <div className="location-place">GoldStar HQ — East Legon</div>
                      <div className="location-coords">5.6512°N, 0.1715°W</div>
                    </div>
                    <div className="geofence-ok">
                      <ShieldCheck size={11} />
                      <span>In zone</span>
                    </div>
                  </div>

                  <div className="punches-title">Today's punches</div>
                  {workerPunches.map((p, i) => (
                    <div key={i} className="punch-row">
                      <span className="punch-time">{p.time}</span>
                      <span className={`punch-type ${p.type}`}>{p.type === 'in' ? 'IN' : 'OUT'}</span>
                      <span className="punch-loc">{p.note || p.location}</span>
                    </div>
                  ))}
                </div>

                <div className="phone-foot">
                  <span>v1.0 · Synced 2m ago</span>
                  <span className="phone-foot-logout">
                    <LogOut size={11} />
                    <span>Log out</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
