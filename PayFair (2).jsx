import { useState, useEffect, useRef } from "react";

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_JOBS = [
  { id: "j1", employer_id: "e1", title: "Brick Laying – 3-Story Building", description: "Need experienced mason for residential construction project in Thamel area. Safety gear provided.", trade_required: "Mason", location: "Kathmandu", hourly_rate: 750, status: "open", worker_id: null, created_at: "2026-02-15T08:00:00Z", employer_name: "Sharma Construction" },
  { id: "j2", employer_id: "e2", title: "Home Rewiring Project", description: "Full rewiring of a 4-bedroom house. Must have 3+ years experience.", trade_required: "Electrician", location: "Lalitpur", hourly_rate: 900, status: "open", worker_id: null, created_at: "2026-02-16T09:00:00Z", employer_name: "Thapa Properties" },
  { id: "j3", employer_id: "e3", title: "Roof Carpentry Work", description: "Roof framework installation for new house. Material provided.", trade_required: "Carpenter", location: "Bhaktapur", hourly_rate: 800, status: "open", worker_id: null, created_at: "2026-02-17T10:00:00Z", employer_name: "Nepal Build Ltd" },
  { id: "j4", employer_id: "e4", title: "Bathroom Plumbing Installation", description: "Full plumbing setup for 3 bathrooms. Premium fittings available.", trade_required: "Plumber", location: "Pokhara", hourly_rate: 850, status: "open", worker_id: null, created_at: "2026-02-17T11:00:00Z", employer_name: "Lakeview Homes" },
  { id: "j5", employer_id: "e5", title: "Interior Painting – Office Complex", description: "2000 sqft office space painting. Premium paints supplied.", trade_required: "Painter", location: "Kathmandu", hourly_rate: 650, status: "in_progress", worker_id: "w1", created_at: "2026-02-10T08:00:00Z", employer_name: "Capital Office Park" },
];

const MOCK_PAYMENTS = [
  { id: "p1", job_id: "j5", worker_id: "w1", employer_id: "e5", amount: 6500, status: "completed", created_at: "2026-02-14T16:00:00Z", paid_at: "2026-02-14T16:05:00Z" },
  { id: "p2", job_id: "j0", worker_id: "w1", employer_id: "e0", amount: 7200, status: "completed", created_at: "2026-02-08T17:00:00Z", paid_at: "2026-02-08T17:02:00Z" },
  { id: "p3", job_id: "j00", worker_id: "w1", employer_id: "e0", amount: 3600, status: "pending", created_at: "2026-02-18T12:00:00Z" },
];

const WAGE_RATES = {
  Mason: { min: 600, max: 950, avg: 750 },
  Carpenter: { min: 650, max: 1000, avg: 800 },
  Electrician: { min: 750, max: 1100, avg: 900 },
  Plumber: { min: 700, max: 1050, avg: 850 },
  Painter: { min: 550, max: 800, avg: 650 },
  "General Labor": { min: 450, max: 700, avg: 580 },
};

const TRADES = ["Mason", "Carpenter", "Electrician", "Plumber", "Painter", "General Labor"];
const LOCATIONS = ["Kathmandu", "Pokhara", "Lalitpur", "Bhaktapur", "Biratnagar", "Hetauda"];

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ path, size = 20, color = "currentColor", strokeWidth = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
);

const Icons = {
  clock: "M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM12 6v6l4 2",
  dollar: "M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
  briefcase: "M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zM16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2",
  trending: "M23 6l-9.5 9.5-5-5L1 18M17 6h6v6",
  logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
  plus: "M12 5v14M5 12h14",
  users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  zap: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  chart: "M18 20V10M12 20V4M6 20v-6",
  phone: "M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z",
  check: "M20 6L9 17l-5-5",
  star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  map: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z M12 10a1 1 0 100-2 1 1 0 000 2z",
  bell: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0",
  search: "M11 17.25a6.25 6.25 0 110-12.5 6.25 6.25 0 010 12.5zM16 16l4.5 4.5",
  close: "M18 6L6 18M6 6l12 12",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 100 6 3 3 0 000-6z",
  award: "M12 15.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17zM8.21 13.89L7 23l5-3 5 3-1.21-9.12",
  calendar: "M19 4H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2zM16 2v4M8 2v4M3 10h18",
  arrowRight: "M5 12h14M12 5l7 7-7 7",
  filter: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z",
  wallet: "M21 12V7H5a2 2 0 010-4h14v4M3 5v14a2 2 0 002 2h16v-5M16 13a2 2 0 100 4 2 2 0 000-4z",
  building: "M6 22V4a2 2 0 012-2h8a2 2 0 012 2v18zM2 22h20M14 11h.01M14 15h.01M10 11h.01M10 15h.01",
  info: "M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM12 16v-4M12 8h.01",
  menu: "M3 12h18M3 6h18M3 18h18",
  chevronDown: "M6 9l6 6 6-6",
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=DM+Sans:wght@400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  :root {
    --brand: #F05A28;
    --brand-dark: #C94415;
    --brand-light: #FFF1EC;
    --brand-mid: #FF7A50;
    --gold: #F5A623;
    --navy: #0F1F3D;
    --navy-mid: #1A2F55;
    --success: #10B981;
    --success-bg: #ECFDF5;
    --warning: #F59E0B;
    --warning-bg: #FFFBEB;
    --danger: #EF4444;
    --danger-bg: #FEF2F2;
    --gray-50: #F9FAFB;
    --gray-100: #F3F4F6;
    --gray-200: #E5E7EB;
    --gray-300: #D1D5DB;
    --gray-400: #9CA3AF;
    --gray-500: #6B7280;
    --gray-600: #4B5563;
    --gray-700: #374151;
    --gray-900: #111827;
    --white: #ffffff;
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04);
    --shadow: 0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04);
    --shadow-lg: 0 10px 30px rgba(0,0,0,0.1), 0 4px 8px rgba(0,0,0,0.06);
    --shadow-xl: 0 20px 60px rgba(0,0,0,0.12);
    --radius-sm: 8px;
    --radius: 12px;
    --radius-lg: 16px;
    --radius-xl: 24px;
    --radius-full: 9999px;
  }

  html { scroll-behavior: smooth; }
  body { 
    font-family: 'DM Sans', sans-serif; 
    background: var(--gray-50);
    color: var(--gray-900);
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }

  h1, h2, h3, h4, h5 { font-family: 'Sora', sans-serif; line-height: 1.2; }

  .brand-text {
    background: linear-gradient(135deg, var(--brand) 0%, var(--brand-mid) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: var(--gray-100); border-radius: 3px; }
  ::-webkit-scrollbar-thumb { background: var(--gray-300); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: var(--gray-400); }

  /* Animations */
  @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
  @keyframes countUp { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
  @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
  @keyframes glow { 0%, 100% { box-shadow: 0 0 20px rgba(240,90,40,0.3); } 50% { box-shadow: 0 0 40px rgba(240,90,40,0.6); } }
  @keyframes clockPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }

  .animate-fadeIn { animation: fadeIn 0.5s ease forwards; }
  .animate-slideUp { animation: slideUp 0.6s ease forwards; }
  .animate-pulse { animation: pulse 2s infinite; }
  .animate-spin { animation: spin 1s linear infinite; }
  .animate-float { animation: float 3s ease-in-out infinite; }
  .animate-glow { animation: glow 2s ease-in-out infinite; }

  /* Components */
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    padding: 10px 20px; border-radius: var(--radius-full); font-family: 'Sora', sans-serif;
    font-size: 14px; font-weight: 600; cursor: pointer; border: none; text-decoration: none;
    transition: all 0.2s ease; white-space: nowrap;
  }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .btn-primary {
    background: linear-gradient(135deg, var(--brand) 0%, var(--brand-dark) 100%);
    color: white; box-shadow: 0 4px 15px rgba(240,90,40,0.35);
  }
  .btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(240,90,40,0.45); }
  .btn-secondary { background: var(--gray-100); color: var(--gray-700); }
  .btn-secondary:hover:not(:disabled) { background: var(--gray-200); }
  .btn-ghost { background: transparent; color: var(--gray-600); }
  .btn-ghost:hover:not(:disabled) { background: var(--gray-100); color: var(--gray-900); }
  .btn-success { background: linear-gradient(135deg, #059669, #10B981); color: white; box-shadow: 0 4px 15px rgba(16,185,129,0.3); }
  .btn-success:hover:not(:disabled) { transform: translateY(-2px); }
  .btn-danger { background: linear-gradient(135deg, #DC2626, #EF4444); color: white; }
  .btn-sm { padding: 6px 14px; font-size: 13px; }
  .btn-lg { padding: 14px 32px; font-size: 16px; }
  .btn-xl { padding: 18px 40px; font-size: 17px; }

  .card {
    background: var(--white); border-radius: var(--radius-lg); 
    box-shadow: var(--shadow-sm); border: 1px solid var(--gray-100);
    transition: all 0.3s ease;
  }
  .card:hover { box-shadow: var(--shadow); }
  .card-hover:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); }

  .badge {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 4px 10px; border-radius: var(--radius-full);
    font-size: 12px; font-weight: 600; font-family: 'Sora', sans-serif;
  }
  .badge-open { background: #DBEAFE; color: #1D4ED8; }
  .badge-progress { background: var(--warning-bg); color: #B45309; }
  .badge-completed { background: var(--success-bg); color: #065F46; }
  .badge-pending { background: #FEF9C3; color: #A16207; }
  .badge-disputed { background: var(--danger-bg); color: #991B1B; }
  .badge-cancelled { background: var(--gray-100); color: var(--gray-500); }

  .input {
    width: 100%; padding: 10px 14px; border: 1.5px solid var(--gray-200);
    border-radius: var(--radius-sm); font-family: 'DM Sans', sans-serif;
    font-size: 15px; background: white; color: var(--gray-900);
    transition: all 0.2s; outline: none;
  }
  .input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px rgba(240,90,40,0.12); }
  .input::placeholder { color: var(--gray-400); }
  .label { display: block; font-size: 13px; font-weight: 600; color: var(--gray-600); margin-bottom: 6px; font-family: 'Sora', sans-serif; }

  .stat-card {
    background: white; border-radius: var(--radius-lg); padding: 20px 24px;
    border: 1px solid var(--gray-100); position: relative; overflow: hidden;
    transition: all 0.3s ease;
  }
  .stat-card::after {
    content: ''; position: absolute; top: 0; left: 0;
    width: 4px; height: 100%; border-radius: 0 2px 2px 0;
  }
  .stat-card.orange::after { background: var(--brand); }
  .stat-card.green::after { background: var(--success); }
  .stat-card.blue::after { background: #3B82F6; }
  .stat-card.purple::after { background: #8B5CF6; }
  .stat-card.gold::after { background: var(--gold); }
  .stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow); }

  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.6);
    backdrop-filter: blur(6px); z-index: 1000;
    display: flex; align-items: center; justify-content: center; padding: 16px;
    animation: fadeIn 0.2s ease;
  }
  .modal {
    background: white; border-radius: var(--radius-xl); max-width: 520px; width: 100%;
    max-height: 90vh; overflow-y: auto; padding: 32px;
    box-shadow: var(--shadow-xl); animation: slideUp 0.3s ease;
  }

  .tab-bar {
    display: flex; gap: 4px; background: var(--gray-100);
    padding: 4px; border-radius: var(--radius);
  }
  .tab {
    flex: 1; padding: 8px 16px; border: none; border-radius: 8px;
    font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 600;
    cursor: pointer; transition: all 0.2s; color: var(--gray-500);
    background: transparent;
  }
  .tab.active { background: white; color: var(--gray-900); box-shadow: var(--shadow-sm); }

  .progress-bar { height: 6px; background: var(--gray-100); border-radius: 3px; overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 3px; transition: width 0.6s ease; }

  .toast {
    position: fixed; bottom: 24px; right: 24px; z-index: 2000;
    background: var(--gray-900); color: white; padding: 14px 20px;
    border-radius: var(--radius); box-shadow: var(--shadow-lg);
    font-size: 14px; font-weight: 500; max-width: 360px;
    animation: slideUp 0.3s ease;
    display: flex; align-items: center; gap: 10px;
  }
  .toast.success { background: #065F46; }
  .toast.error { background: #991B1B; }
  .toast.warning { background: #92400E; }

  .nav-link {
    display: flex; align-items: center; gap: 8px; padding: 8px 14px;
    border-radius: 8px; color: var(--gray-600); font-size: 14px; font-weight: 500;
    cursor: pointer; transition: all 0.2s; border: none; background: none;
    font-family: 'DM Sans', sans-serif;
  }
  .nav-link:hover { background: var(--gray-100); color: var(--gray-900); }
  .nav-link.active { background: var(--brand-light); color: var(--brand); }

  .section-header { margin-bottom: 24px; }
  .section-header h2 { font-size: 20px; font-weight: 700; color: var(--gray-900); }
  .section-header p { font-size: 14px; color: var(--gray-500); margin-top: 4px; }

  .divider { height: 1px; background: var(--gray-100); margin: 20px 0; }

  .avatar {
    width: 40px; height: 40px; border-radius: 50%;
    background: linear-gradient(135deg, var(--brand), var(--brand-mid));
    display: flex; align-items: center; justify-content: center;
    color: white; font-weight: 700; font-family: 'Sora', sans-serif;
    font-size: 15px; flex-shrink: 0;
  }

  /* Landing page specific */
  .hero-bg {
    background: linear-gradient(135deg, var(--navy) 0%, var(--navy-mid) 50%, #1e3a6a 100%);
    position: relative; overflow: hidden;
  }
  .hero-bg::before {
    content: ''; position: absolute; inset: 0;
    background: radial-gradient(circle at 70% 50%, rgba(240,90,40,0.15) 0%, transparent 60%);
  }
  .hero-dots {
    position: absolute; inset: 0;
    background-image: radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px);
    background-size: 32px 32px;
  }

  .feature-card {
    background: white; border-radius: var(--radius-lg); padding: 28px;
    border: 1px solid var(--gray-100); transition: all 0.3s ease;
    position: relative; overflow: hidden;
  }
  .feature-card::before {
    content: ''; position: absolute; top: 0; right: 0;
    width: 80px; height: 80px;
    background: radial-gradient(circle at top right, var(--brand-light), transparent);
    border-radius: 0 var(--radius-lg) 0 100%;
  }
  .feature-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); border-color: var(--brand); }

  .testimonial-card {
    background: white; border-radius: var(--radius-lg); padding: 24px;
    border: 1px solid var(--gray-100); transition: all 0.3s ease;
  }
  .testimonial-card:hover { box-shadow: var(--shadow); }

  /* Clock widget */
  .clock-widget {
    background: linear-gradient(135deg, var(--success) 0%, #059669 100%);
    border-radius: var(--radius-lg); padding: 20px 24px;
    color: white; position: relative; overflow: hidden;
    animation: clockPulse 3s ease-in-out infinite;
  }
  .clock-widget::before {
    content: ''; position: absolute; top: -20px; right: -20px;
    width: 100px; height: 100px; border-radius: 50%;
    background: rgba(255,255,255,0.08);
  }

  /* Earnings chart placeholder */
  .chart-bar { background: var(--brand); border-radius: 4px 4px 0 0; transition: all 0.3s ease; position: relative; }
  .chart-bar:hover { opacity: 0.8; transform: scaleY(1.03); transform-origin: bottom; }

  /* Empty state */
  .empty-state { padding: 40px 20px; text-align: center; }
  .empty-state svg { margin: 0 auto 16px; opacity: 0.3; }
  .empty-state h3 { font-size: 16px; font-weight: 600; color: var(--gray-600); margin-bottom: 8px; }
  .empty-state p { font-size: 14px; color: var(--gray-400); }

  /* Notification dot */
  .notif-dot { width: 8px; height: 8px; background: var(--brand); border-radius: 50%; flex-shrink: 0; }

  /* Rating stars */
  .star-filled { color: var(--gold); fill: var(--gold); }
  .star-empty { color: var(--gray-200); }

  /* Timeline */
  .timeline-item { position: relative; padding-left: 24px; padding-bottom: 20px; }
  .timeline-item::before { content: ''; position: absolute; left: 7px; top: 20px; bottom: 0; width: 2px; background: var(--gray-100); }
  .timeline-item:last-child::before { display: none; }
  .timeline-dot { position: absolute; left: 0; top: 4px; width: 16px; height: 16px; border-radius: 50%; background: var(--brand); border: 3px solid white; box-shadow: 0 0 0 2px var(--brand-light); }

  /* Skeleton loading */
  .skeleton { background: linear-gradient(90deg, var(--gray-100) 25%, var(--gray-50) 50%, var(--gray-100) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: var(--radius-sm); }

  /* Wage meter */
  .wage-meter { position: relative; height: 8px; background: var(--gray-100); border-radius: 4px; overflow: hidden; }
  .wage-meter-fill { position: absolute; left: 0; top: 0; height: 100%; background: linear-gradient(90deg, var(--brand), var(--gold)); border-radius: 4px; transition: width 0.8s ease; }
  .wage-meter-marker { position: absolute; top: -4px; width: 2px; height: 16px; background: var(--gray-900); border-radius: 1px; }

  /* Search */
  .search-input-wrap { position: relative; }
  .search-input-wrap svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--gray-400); }
  .search-input-wrap .input { padding-left: 38px; }

  /* Filter chip */
  .filter-chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: var(--radius-full); font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s; border: 1.5px solid var(--gray-200); background: white; color: var(--gray-600); }
  .filter-chip:hover { border-color: var(--brand); color: var(--brand); }
  .filter-chip.active { background: var(--brand-light); border-color: var(--brand); color: var(--brand); }

  /* Marquee */
  @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  .marquee-track { display: flex; width: max-content; animation: marquee 25s linear infinite; }
  .marquee-track:hover { animation-play-state: paused; }

  /* Glass card */
  .glass-card {
    background: rgba(255,255,255,0.1); backdrop-filter: blur(12px);
    border: 1px solid rgba(255,255,255,0.2); border-radius: var(--radius-lg);
  }

  /* Mobile nav */
  .mobile-nav { display: none; }
  @media (max-width: 768px) {
    .mobile-nav { display: flex; position: fixed; bottom: 0; left: 0; right: 0; background: white; border-top: 1px solid var(--gray-100); padding: 8px 0; z-index: 100; justify-content: space-around; }
    .sidebar { display: none !important; }
    .main-content { margin-left: 0 !important; }
    .hide-mobile { display: none !important; }
    .hero-grid { grid-template-columns: 1fr !important; }
    .stats-grid { grid-template-columns: 1fr 1fr !important; }
  }
`;

// ─── Toast System ─────────────────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = (msg, type = "default") => {
    const id = Date.now();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  };
  return { toasts, show };
}

function ToastContainer({ toasts }) {
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000, display: "flex", flexDirection: "column", gap: 8 }}>
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`} style={{ animation: "slideUp 0.3s ease" }}>
          <span>{t.type === "success" ? "✓" : t.type === "error" ? "✕" : "ℹ"}</span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

// ─── Live Clock ───────────────────────────────────────────────────────────────
function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

// ─── Elapsed Time ─────────────────────────────────────────────────────────────
function ElapsedTime({ since }) {
  const [elapsed, setElapsed] = useState("");
  useEffect(() => {
    const update = () => {
      const diff = Date.now() - new Date(since).getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setElapsed(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [since]);
  return elapsed;
}

// ─── Star Rating ──────────────────────────────────────────────────────────────
function Stars({ rating = 5, size = 14 }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} width={size} height={size} viewBox="0 0 24 24" fill={s <= rating ? "#F5A623" : "none"} stroke={s <= rating ? "#F5A623" : "#D1D5DB"} strokeWidth="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

// ─── Mini Earnings Chart ──────────────────────────────────────────────────────
function EarningsChart({ data }) {
  const max = Math.max(...data.map((d) => d.amount), 1);
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 64 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%" }}>
          <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
            <div
              className="chart-bar"
              style={{ width: "100%", height: `${Math.max(8, (d.amount / max) * 100)}%`, background: d.active ? "var(--brand)" : "var(--gray-200)" }}
              title={`NPR ${d.amount}`}
            />
          </div>
          <span style={{ fontSize: 10, color: "var(--gray-400)", fontWeight: 600 }}>{days[i]}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Wage Rate Meter ──────────────────────────────────────────────────────────
function WageRateMeter({ rate, trade }) {
  const rateInfo = WAGE_RATES[trade] || { min: 500, max: 1000, avg: 700 };
  const pct = ((rate - rateInfo.min) / (rateInfo.max - rateInfo.min)) * 100;
  const avgPct = ((rateInfo.avg - rateInfo.min) / (rateInfo.max - rateInfo.min)) * 100;
  const label = pct >= 75 ? "Above Market" : pct >= 40 ? "Fair Rate" : "Below Market";
  const labelColor = pct >= 75 ? "var(--success)" : pct >= 40 ? "var(--warning)" : "var(--danger)";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: "var(--gray-500)" }}>Wage vs. Market</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: labelColor }}>{label}</span>
      </div>
      <div className="wage-meter">
        <div className="wage-meter-fill" style={{ width: `${Math.min(100, pct)}%` }} />
        <div className="wage-meter-marker" style={{ left: `${avgPct}%` }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        <span style={{ fontSize: 11, color: "var(--gray-400)" }}>Min: {rateInfo.min}</span>
        <span style={{ fontSize: 11, color: "var(--gray-400)" }}>Avg: {rateInfo.avg}</span>
        <span style={{ fontSize: 11, color: "var(--gray-400)" }}>Max: {rateInfo.max}</span>
      </div>
    </div>
  );
}

// ─── Landing Page ─────────────────────────────────────────────────────────────
function LandingPage({ onGetStarted }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => setTimeout(() => setVisible(true), 100), []);

  const stats = [
    { number: "15K+", label: "Active Workers" },
    { number: "98%", label: "On-Time Payments" },
    { number: "NPR 5M+", label: "Processed Monthly" },
    { number: "4.9★", label: "User Rating" },
  ];

  const features = [
    { icon: Icons.zap, title: "Instant Wage Transfers", desc: "Receive payment immediately after work completion — direct to bank or eSewa/Khalti wallet within minutes.", color: "#F05A28" },
    { icon: Icons.chart, title: "Earnings Analytics", desc: "Track daily wages, hours worked, and payment history with visual charts and downloadable reports.", color: "#8B5CF6" },
    { icon: Icons.shield, title: "Escrow Protection", desc: "Smart escrow holds employer payments until work is verified — your wages are guaranteed and insured.", color: "#10B981" },
    { icon: Icons.phone, title: "Nepali Language UI", desc: "Simple interface in Nepali and English. Clock in/out, browse jobs, get paid all from your phone.", color: "#3B82F6" },
    { icon: Icons.dollar, title: "Fair Rate Calculator", desc: "See current market rates for your trade across all districts. Know your worth, negotiate better.", color: "#F5A623" },
    { icon: Icons.award, title: "Verified Work History", desc: "Build a verified digital resume with ratings from employers. Better ratings unlock higher-paying jobs.", color: "#EC4899" },
  ];

  const testimonials = [
    { name: "Ramesh Tamang", trade: "Mason", location: "Kathmandu", rating: 5, text: "PayFair changed my life. I used to wait 15-30 days for payment. Now I get paid same day, every time.", avatar: "R" },
    { name: "Sita Thapa", trade: "Painter", location: "Pokhara", rating: 5, text: "The wage calculator showed me I was being underpaid. I negotiated 35% higher rate and got it!", avatar: "S" },
    { name: "Binod Shrestha", trade: "Electrician", location: "Lalitpur", rating: 5, text: "As an employer, I find skilled workers in minutes. The payment system is completely transparent.", avatar: "B" },
  ];

  const marqueeItems = ["Mason", "Carpenter", "Electrician", "Plumber", "Painter", "General Labor", "Welder", "Tile Layer", "Roofer", "Driver"];

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Nav */}
      <nav style={{ position: "fixed", top: 0, width: "100%", background: "rgba(255,255,255,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--gray-100)", zIndex: 100, padding: "0 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, var(--brand), var(--brand-mid))", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "white", fontSize: 18, fontFamily: "Sora, sans-serif", fontWeight: 800 }}>P</span>
            </div>
            <span style={{ fontFamily: "Sora, sans-serif", fontSize: 22, fontWeight: 800, background: "linear-gradient(135deg, var(--brand), var(--brand-mid))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>PayFair</span>
            <span style={{ background: "#ECFDF5", color: "#065F46", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, fontFamily: "Sora, sans-serif" }}>NEPAL</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span className="hide-mobile" style={{ fontSize: 14, color: "var(--gray-600)", fontWeight: 500 }}>🇳🇵 Made for Nepali Workers</span>
            <button className="btn btn-primary" onClick={onGetStarted}>Get Started Free →</button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero-bg" style={{ paddingTop: 120, paddingBottom: 80 }}>
        <div className="hero-dots" />
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", position: "relative" }}>
          <div className="hero-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
            <div style={{ opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(30px)", transition: "all 0.8s ease" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(240,90,40,0.2)", border: "1px solid rgba(240,90,40,0.4)", borderRadius: 20, padding: "6px 14px", marginBottom: 24 }}>
                <span style={{ width: 8, height: 8, background: "#4ADE80", borderRadius: "50%", animation: "pulse 2s infinite" }} />
                <span style={{ color: "#FED7AA", fontSize: 13, fontWeight: 600, fontFamily: "Sora, sans-serif" }}>Now live across Nepal</span>
              </div>
              <h1 style={{ fontFamily: "Sora, sans-serif", fontSize: "clamp(36px, 5vw, 62px)", fontWeight: 800, color: "white", lineHeight: 1.1, marginBottom: 20 }}>
                Fair Wages.<br />
                <span style={{ background: "linear-gradient(135deg, var(--brand-mid), var(--gold))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>On Time. Every Time.</span>
              </h1>
              <p style={{ fontSize: 18, color: "#CBD5E1", lineHeight: 1.7, marginBottom: 32, maxWidth: 480 }}>
                Empowering Nepali laborers with transparent payments, fair wages, and instant transfers. No more delays. No more disputes. No more uncertainty.
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button className="btn btn-primary btn-xl" onClick={onGetStarted}>
                  Get Started Free →
                </button>
                <button className="btn btn-lg" style={{ background: "rgba(255,255,255,0.1)", color: "white", border: "1px solid rgba(255,255,255,0.2)" }} onClick={onGetStarted}>
                  See How It Works
                </button>
              </div>
              <div style={{ display: "flex", gap: 24, marginTop: 40, flexWrap: "wrap" }}>
                {[{ n: "15K+", l: "Workers" }, { n: "98%", l: "On-time" }, { n: "0 days", l: "Delay" }].map((s) => (
                  <div key={s.l}>
                    <div style={{ fontFamily: "Sora, sans-serif", fontSize: 28, fontWeight: 800, color: "white" }}>{s.n}</div>
                    <div style={{ fontSize: 13, color: "#94A3B8" }}>{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ opacity: visible ? 1 : 0, transition: "all 1s ease 0.3s" }}>
              <div className="glass-card animate-float" style={{ padding: 28 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                  <div style={{ width: 48, height: 48, background: "linear-gradient(135deg, var(--brand), var(--brand-mid))", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ color: "white", fontSize: 24 }}>🏗️</span>
                  </div>
                  <div>
                    <div style={{ color: "white", fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: 16 }}>Wall Construction Work</div>
                    <div style={{ color: "#94A3B8", fontSize: 13 }}>Posted 2 hours ago • Kathmandu</div>
                  </div>
                </div>
                <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 10, padding: 16, marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                    <span style={{ color: "#94A3B8", fontSize: 13 }}>Hourly Rate</span>
                    <span style={{ color: "var(--gold)", fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: 18 }}>NPR 750/hr</span>
                  </div>
                  <div style={{ height: 1, background: "rgba(255,255,255,0.08)", marginBottom: 12 }} />
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#94A3B8", fontSize: 13 }}>Expected Earnings</span>
                    <span style={{ color: "#4ADE80", fontFamily: "Sora, sans-serif", fontWeight: 700 }}>NPR 6,000/day</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                  {["Mason", "8 hrs/day", "₿ Instant Pay"].map((tag) => (
                    <span key={tag} style={{ background: "rgba(255,255,255,0.1)", color: "#E2E8F0", fontSize: 12, padding: "4px 10px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.15)" }}>{tag}</span>
                  ))}
                </div>
                <div style={{ background: "linear-gradient(135deg, var(--success), #059669)", borderRadius: 10, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ color: "white", fontWeight: 700, fontFamily: "Sora, sans-serif" }}>✓ Payment Protected</div>
                    <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 12 }}>Funds held in escrow</div>
                  </div>
                  <span style={{ color: "white", fontSize: 20 }}>🔒</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee Trades */}
      <div style={{ background: "var(--brand)", padding: "14px 0", overflow: "hidden" }}>
        <div className="marquee-track">
          {[...marqueeItems, ...marqueeItems].map((item, i) => (
            <span key={i} style={{ color: "white", fontFamily: "Sora, sans-serif", fontWeight: 600, fontSize: 14, marginRight: 48, whiteSpace: "nowrap" }}>
              ● {item}
            </span>
          ))}
        </div>
      </div>

      {/* Stats */}
      <section style={{ padding: "60px 24px", background: "white" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }} className="stats-grid">
            {stats.map((s) => (
              <div key={s.label} className="card" style={{ padding: 28, textAlign: "center", borderTop: "3px solid var(--brand)" }}>
                <div style={{ fontFamily: "Sora, sans-serif", fontSize: 36, fontWeight: 800, color: "var(--brand)", marginBottom: 6 }}>{s.number}</div>
                <div style={{ fontSize: 14, color: "var(--gray-500)", fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "80px 24px", background: "var(--gray-50)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <span style={{ display: "inline-block", background: "var(--brand-light)", color: "var(--brand)", fontSize: 12, fontWeight: 700, padding: "6px 16px", borderRadius: 20, fontFamily: "Sora, sans-serif", marginBottom: 16 }}>PLATFORM FEATURES</span>
            <h2 style={{ fontFamily: "Sora, sans-serif", fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 800, color: "var(--gray-900)", marginBottom: 16 }}>
              Everything for Fair Pay
            </h2>
            <p style={{ fontSize: 18, color: "var(--gray-500)", maxWidth: 520, margin: "0 auto" }}>
              Comprehensive tools ensuring laborers receive fair wages without delays
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
            {features.map((f) => (
              <div key={f.title} className="feature-card">
                <div style={{ width: 52, height: 52, background: f.color + "15", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                  <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={f.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={f.icon} />
                  </svg>
                </div>
                <h3 style={{ fontFamily: "Sora, sans-serif", fontSize: 18, fontWeight: 700, marginBottom: 10 }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: "var(--gray-500)", lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: "80px 24px", background: "var(--navy)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <span style={{ display: "inline-block", background: "rgba(245,166,35,0.2)", color: "var(--gold)", fontSize: 12, fontWeight: 700, padding: "6px 16px", borderRadius: 20, fontFamily: "Sora, sans-serif", marginBottom: 16 }}>HOW IT WORKS</span>
            <h2 style={{ fontFamily: "Sora, sans-serif", fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 800, color: "white", marginBottom: 16 }}>4 Simple Steps</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 32, position: "relative" }}>
            <div style={{ position: "absolute", top: 40, left: "12.5%", right: "12.5%", height: 2, background: "rgba(240,90,40,0.3)", zIndex: 0 }} className="hide-mobile" />
            {[
              { n: "01", icon: "👤", title: "Register", desc: "Sign up with mobile number. Takes under 2 minutes. Free forever." },
              { n: "02", icon: "🔍", title: "Find Work", desc: "Browse jobs matching your trade, location, and preferred pay rate." },
              { n: "03", icon: "⏰", title: "Track Hours", desc: "GPS-verified clock in/out. Automatic wage calculation. No disputes." },
              { n: "04", icon: "💸", title: "Get Paid", desc: "Instant payment on job completion. Direct to eSewa, Khalti, or bank." },
            ].map((s) => (
              <div key={s.n} style={{ textAlign: "center", position: "relative", zIndex: 1 }}>
                <div style={{ width: 72, height: 72, background: "linear-gradient(135deg, var(--brand), var(--brand-mid))", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 28, boxShadow: "0 8px 25px rgba(240,90,40,0.4)" }}>
                  {s.icon}
                </div>
                <div style={{ color: "var(--brand)", fontFamily: "Sora, sans-serif", fontWeight: 800, fontSize: 12, marginBottom: 8, letterSpacing: 2 }}>STEP {s.n}</div>
                <h3 style={{ fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: 20, color: "white", marginBottom: 10 }}>{s.title}</h3>
                <p style={{ fontSize: 14, color: "#94A3B8", lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: "80px 24px", background: "white" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h2 style={{ fontFamily: "Sora, sans-serif", fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 800, marginBottom: 12 }}>Trusted by Thousands</h2>
            <p style={{ color: "var(--gray-500)", fontSize: 16 }}>Real stories from workers and employers across Nepal</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
            {testimonials.map((t) => (
              <div key={t.name} className="testimonial-card">
                <Stars rating={t.rating} />
                <p style={{ fontSize: 15, color: "var(--gray-700)", lineHeight: 1.7, margin: "16px 0" }}>"{t.text}"</p>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div className="avatar">{t.avatar}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{t.name}</div>
                    <div style={{ fontSize: 13, color: "var(--gray-500)" }}>{t.trade} • {t.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "80px 24px", background: "linear-gradient(135deg, var(--brand) 0%, var(--brand-dark) 100%)" }}>
        <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ fontFamily: "Sora, sans-serif", fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, color: "white", marginBottom: 16 }}>
            Ready to Get Paid Fairly?
          </h2>
          <p style={{ fontSize: 18, color: "rgba(255,255,255,0.85)", marginBottom: 36, lineHeight: 1.7 }}>
            Join thousands of Nepali laborers who trust PayFair for transparent, timely, and guaranteed wage payments.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-xl" style={{ background: "white", color: "var(--brand)" }} onClick={onGetStarted}>
              Start as a Worker →
            </button>
            <button className="btn btn-xl" style={{ background: "rgba(255,255,255,0.15)", color: "white", border: "1px solid rgba(255,255,255,0.3)" }} onClick={onGetStarted}>
              Hire Workers
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: "var(--navy)", padding: "40px 24px 24px", color: "#94A3B8" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div style={{ fontFamily: "Sora, sans-serif", fontSize: 20, fontWeight: 800, background: "linear-gradient(135deg, var(--brand), var(--brand-mid))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>PayFair</div>
          <div style={{ fontSize: 14 }}>🇳🇵 Built with ❤️ for Nepali Workers · © 2026 PayFair</div>
        </div>
      </footer>
    </div>
  );
}

// ─── Auth Modal ───────────────────────────────────────────────────────────────
function AuthModal({ onClose, onAuth }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [userType, setUserType] = useState("worker");
  const [form, setForm] = useState({ email: "", password: "", fullName: "", phone: "", trade: "", location: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    if (!form.email.includes("@")) { setError("Invalid email address"); setLoading(false); return; }
    if (form.password.length < 6) { setError("Password must be at least 6 characters"); setLoading(false); return; }
    onAuth({
      id: "user_" + Date.now(),
      full_name: form.fullName || "Demo User",
      phone: form.phone || "9800000000",
      email: form.email,
      user_type: userType,
      trade: userType === "worker" ? (form.trade || "Mason") : undefined,
      location: form.location || "Kathmandu",
      rating: 4.8,
      hourly_rate: WAGE_RATES[form.trade]?.avg || 700,
      created_at: new Date().toISOString(),
    });
    setLoading(false);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <h2 style={{ fontFamily: "Sora, sans-serif", fontSize: 26, fontWeight: 800, marginBottom: 4 }}>
              {isSignUp ? "Create Account" : "Welcome Back"}
            </h2>
            <p style={{ color: "var(--gray-500)", fontSize: 14 }}>
              {isSignUp ? "Join PayFair and get paid fairly" : "Sign in to your PayFair account"}
            </p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ width: 32, height: 32, padding: 0, borderRadius: "50%" }}>
            <Icon path={Icons.close} size={16} />
          </button>
        </div>

        {error && (
          <div style={{ background: "var(--danger-bg)", border: "1px solid #FCA5A5", borderRadius: 8, padding: "10px 14px", marginBottom: 16, color: "var(--danger)", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
            <Icon path={Icons.info} size={14} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {isSignUp && (
            <>
              <div>
                <label className="label">Account Type</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {[{ v: "worker", l: "👷 I'm a Worker", d: "Find jobs & get paid" }, { v: "employer", l: "🏢 I'm an Employer", d: "Post jobs & hire" }].map((t) => (
                    <button key={t.v} type="button" onClick={() => setUserType(t.v)}
                      style={{ padding: "14px", border: `2px solid ${userType === t.v ? "var(--brand)" : "var(--gray-200)"}`, borderRadius: 10, cursor: "pointer", background: userType === t.v ? "var(--brand-light)" : "white", transition: "all 0.2s", textAlign: "left" }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: userType === t.v ? "var(--brand)" : "var(--gray-700)", marginBottom: 2 }}>{t.l}</div>
                      <div style={{ fontSize: 12, color: "var(--gray-400)" }}>{t.d}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label className="label">Full Name</label>
                  <input className="input" type="text" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="Ramesh Tamang" required />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input className="input" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="98XXXXXXXX" required />
                </div>
              </div>
              {userType === "worker" && (
                <div>
                  <label className="label">Your Trade / Skill</label>
                  <select className="input" value={form.trade} onChange={(e) => set("trade", e.target.value)} required>
                    <option value="">Select your trade</option>
                    {TRADES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="label">Location</label>
                <select className="input" value={form.location} onChange={(e) => set("location", e.target.value)} required>
                  <option value="">Select location</option>
                  {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </>
          )}
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" required />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="Min 6 characters" required />
          </div>
          <button className="btn btn-primary btn-lg" type="submit" disabled={loading} style={{ marginTop: 4 }}>
            {loading ? <><span className="animate-spin" style={{ display: "inline-block", width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%" }} /> Processing...</> : isSignUp ? "Create Account →" : "Sign In →"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: 20, paddingTop: 20, borderTop: "1px solid var(--gray-100)" }}>
          <button style={{ background: "none", border: "none", color: "var(--brand)", fontWeight: 600, cursor: "pointer", fontSize: 14 }} onClick={() => { setIsSignUp(!isSignUp); setError(""); }}>
            {isSignUp ? "Already have an account? Sign in" : "Don't have an account? Sign up free"}
          </button>
        </div>

        <div style={{ marginTop: 20, background: "var(--gray-50)", borderRadius: 10, padding: "14px 16px" }}>
          <p style={{ fontSize: 12, color: "var(--gray-500)", textAlign: "center" }}>
            🚀 Demo mode: Any email/password works
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard Shell ──────────────────────────────────────────────────────────
function DashboardShell({ profile, onSignOut, children, activeTab, onTabChange, tabs }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const initials = profile.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--gray-50)" }}>
      {/* Top Nav */}
      <header style={{ background: "white", borderBottom: "1px solid var(--gray-100)", position: "sticky", top: 0, zIndex: 100, height: 64 }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 32, height: 32, background: "linear-gradient(135deg, var(--brand), var(--brand-mid))", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ color: "white", fontSize: 16, fontFamily: "Sora, sans-serif", fontWeight: 800 }}>P</span>
              </div>
              <span style={{ fontFamily: "Sora, sans-serif", fontSize: 20, fontWeight: 800 }} className="brand-text">PayFair</span>
            </div>
            <div className="hide-mobile" style={{ display: "flex", gap: 4 }}>
              {tabs.map((t) => (
                <button key={t.id} className={`nav-link ${activeTab === t.id ? "active" : ""}`} onClick={() => onTabChange(t.id)}>
                  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={t.icon} /></svg>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="hide-mobile" style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: "var(--gray-900)" }}>{profile.full_name}</div>
              <div style={{ fontSize: 12, color: "var(--gray-500)" }}>{profile.trade || (profile.user_type === "employer" ? "Employer" : "Worker")} • {profile.location}</div>
            </div>
            <div className="avatar" style={{ cursor: "pointer" }}>{initials}</div>
            <button className="btn btn-ghost btn-sm" onClick={onSignOut} title="Sign Out">
              <Icon path={Icons.logout} size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main style={{ flex: 1, maxWidth: 1400, margin: "0 auto", width: "100%", padding: "28px 24px 80px" }}>
        {children}
      </main>

      {/* Mobile Nav */}
      <div className="mobile-nav">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => onTabChange(t.id)} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "6px 4px", border: "none", background: "none", cursor: "pointer", color: activeTab === t.id ? "var(--brand)" : "var(--gray-400)" }}>
            <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={t.icon} /></svg>
            <span style={{ fontSize: 10, fontWeight: 600, fontFamily: "Sora, sans-serif" }}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Worker Dashboard ─────────────────────────────────────────────────────────
function WorkerDashboard({ profile, onSignOut, toast }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [jobs, setJobs] = useState(MOCK_JOBS.filter((j) => j.status === "open"));
  const [myJobs, setMyJobs] = useState([MOCK_JOBS[4]]);
  const [payments, setPayments] = useState(MOCK_PAYMENTS);
  const [clockedIn, setClockedIn] = useState(null);
  const [search, setSearch] = useState("");
  const [tradeFilter, setTradeFilter] = useState("All");
  const [showRateModal, setShowRateModal] = useState(null);
  const [profileEdit, setProfileEdit] = useState(false);
  const [editableProfile, setEditableProfile] = useState(profile);

  const totalEarnings = payments.filter((p) => p.status === "completed").reduce((s, p) => s + p.amount, 0);
  const pendingEarnings = payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0);
  const rateInfo = WAGE_RATES[profile.trade] || { min: 500, max: 900, avg: 700 };

  const chartData = [
    { amount: 2800, active: false }, { amount: 0, active: false }, { amount: 3600, active: false },
    { amount: 4200, active: false }, { amount: 1800, active: false }, { amount: 5400, active: false },
    { amount: clockedIn ? 2100 : 0, active: true },
  ];

  const filteredJobs = jobs.filter((j) => {
    const matchSearch = j.title.toLowerCase().includes(search.toLowerCase()) || j.location.toLowerCase().includes(search.toLowerCase());
    const matchTrade = tradeFilter === "All" || j.trade_required === tradeFilter;
    return matchSearch && matchTrade;
  });

  const acceptJob = (job) => {
    setJobs((j) => j.filter((x) => x.id !== job.id));
    setMyJobs((j) => [...j, { ...job, status: "in_progress", worker_id: profile.id }]);
    toast.show(`Job accepted: ${job.title}`, "success");
  };

  const clockIn = (job) => {
    setClockedIn({ jobId: job.id, jobTitle: job.title, since: new Date().toISOString(), rate: job.hourly_rate });
    toast.show("Clocked in successfully!", "success");
  };

  const clockOut = () => {
    const elapsed = (Date.now() - new Date(clockedIn.since).getTime()) / 3600000;
    const earned = Math.round(elapsed * clockedIn.rate);
    setPayments((p) => [{ id: "p" + Date.now(), amount: earned, status: "pending", created_at: new Date().toISOString() }, ...p]);
    toast.show(`Clocked out! Earned NPR ${earned} — payment initiated`, "success");
    setClockedIn(null);
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: Icons.chart },
    { id: "jobs", label: "Browse Jobs", icon: Icons.briefcase },
    { id: "myjobs", label: "My Jobs", icon: Icons.trending },
    { id: "payments", label: "Payments", icon: Icons.wallet },
    { id: "profile", label: "Profile", icon: Icons.users },
  ];

  return (
    <DashboardShell profile={profile} onSignOut={onSignOut} activeTab={activeTab} onTabChange={setActiveTab} tabs={tabs}>
      {/* ── Overview ── */}
      {activeTab === "overview" && (
        <div style={{ animation: "fadeIn 0.4s ease" }}>
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontFamily: "Sora, sans-serif", fontSize: 26, fontWeight: 800, marginBottom: 4 }}>
              Welcome back, {profile.full_name.split(" ")[0]} 👋
            </h1>
            <p style={{ color: "var(--gray-500)", fontSize: 15 }}>
              <LiveClock /> · {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>

          {/* Clock In Widget */}
          {clockedIn ? (
            <div className="clock-widget animate-glow" style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 4, fontFamily: "Sora, sans-serif", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" }}>⏱ Currently Clocked In</div>
                  <div style={{ fontFamily: "Sora, sans-serif", fontSize: 22, fontWeight: 800 }}><ElapsedTime since={clockedIn.since} /></div>
                  <div style={{ fontSize: 14, opacity: 0.85, marginTop: 4 }}>{clockedIn.jobTitle} · NPR {clockedIn.rate}/hr</div>
                </div>
                <button className="btn btn-lg" style={{ background: "rgba(0,0,0,0.2)", color: "white", border: "1px solid rgba(255,255,255,0.3)" }} onClick={clockOut}>
                  <Icon path={Icons.clock} size={16} /> Clock Out
                </button>
              </div>
            </div>
          ) : (
            myJobs.filter((j) => j.status === "in_progress").length > 0 && (
              <div style={{ background: "var(--brand-light)", border: "1.5px dashed var(--brand)", borderRadius: 12, padding: "16px 20px", marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 700, color: "var(--brand)", fontFamily: "Sora, sans-serif" }}>Ready to start working?</div>
                  <div style={{ fontSize: 13, color: "var(--gray-500)", marginTop: 2 }}>Clock in on your active job to start tracking hours</div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => clockIn(myJobs[0])}>Clock In Now</button>
              </div>
            )
          )}

          {/* Stat Cards */}
          <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
            {[
              { label: "Total Earned", value: `NPR ${totalEarnings.toLocaleString()}`, sub: "All time", color: "orange", icon: Icons.dollar },
              { label: "Pending Pay", value: `NPR ${pendingEarnings.toLocaleString()}`, sub: "Processing", color: "gold", icon: Icons.clock },
              { label: "Active Jobs", value: myJobs.filter((j) => j.status === "in_progress").length.toString(), sub: "In progress", color: "blue", icon: Icons.briefcase },
              { label: "Your Rate", value: `NPR ${rateInfo.avg}/hr`, sub: "Market avg", color: "green", icon: Icons.trending },
            ].map((s) => (
              <div key={s.label} className={`stat-card ${s.color}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div style={{ fontSize: 13, color: "var(--gray-500)", fontWeight: 500 }}>{s.label}</div>
                  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="var(--gray-300)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={s.icon} /></svg>
                </div>
                <div style={{ fontFamily: "Sora, sans-serif", fontSize: 22, fontWeight: 800, color: "var(--gray-900)", marginBottom: 4 }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "var(--gray-400)" }}>{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Charts row */}
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <div>
                  <h3 style={{ fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: 16 }}>Earnings This Week</h3>
                  <p style={{ fontSize: 13, color: "var(--gray-500)", marginTop: 2 }}>Daily wage breakdown</p>
                </div>
                <span style={{ fontFamily: "Sora, sans-serif", fontSize: 20, fontWeight: 800, color: "var(--brand)" }}>
                  NPR {chartData.reduce((s, d) => s + d.amount, 0).toLocaleString()}
                </span>
              </div>
              <EarningsChart data={chartData} />
            </div>
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Your Rate vs Market</h3>
              <p style={{ fontSize: 13, color: "var(--gray-500)", marginBottom: 20 }}>{profile.trade} in {profile.location}</p>
              <WageRateMeter rate={rateInfo.avg} trade={profile.trade} />
              <div style={{ marginTop: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: "var(--gray-500)" }}>Your Rating</span>
                  <Stars rating={profile.rating || 4} size={14} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 13, color: "var(--gray-500)" }}>Jobs Completed</span>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{payments.filter((p) => p.status === "completed").length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent activity timeline */}
          <div className="card" style={{ padding: 24, marginTop: 20 }}>
            <h3 style={{ fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Recent Activity</h3>
            {[
              { icon: "💰", title: "Payment Received", desc: "NPR 6,500 from Capital Office Park", time: "Today 4:05 PM", color: "var(--success)" },
              { icon: "✅", title: "Job Completed", desc: "Interior Painting at Office Complex", time: "Today 4:00 PM", color: "var(--brand)" },
              { icon: "⏰", title: "Clocked Out", desc: "8 hours tracked for painting job", time: "Yesterday 6:00 PM", color: "var(--warning)" },
              { icon: "🤝", title: "Job Accepted", desc: "Interior Painting – Office Complex", time: "5 days ago", color: "var(--gray-400)" },
            ].map((item, i) => (
              <div key={i} className="timeline-item">
                <div className="timeline-dot" style={{ background: item.color }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{item.icon} {item.title}</div>
                    <div style={{ fontSize: 13, color: "var(--gray-500)", marginTop: 2 }}>{item.desc}</div>
                  </div>
                  <span style={{ fontSize: 12, color: "var(--gray-400)", whiteSpace: "nowrap", marginLeft: 16 }}>{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Browse Jobs ── */}
      {activeTab === "jobs" && (
        <div style={{ animation: "fadeIn 0.4s ease" }}>
          <div className="section-header">
            <h2>Browse Available Jobs</h2>
            <p>{filteredJobs.length} jobs matching your criteria in Nepal</p>
          </div>

          {/* Search & Filter */}
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            <div className="search-input-wrap" style={{ flex: 1, minWidth: 200 }}>
              <Icon path={Icons.search} size={16} />
              <input className="input" type="text" placeholder="Search jobs, location..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["All", ...TRADES].map((t) => (
                <button key={t} className={`filter-chip ${tradeFilter === t ? "active" : ""}`} onClick={() => setTradeFilter(t)}>{t}</button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gap: 16 }}>
            {filteredJobs.length === 0 ? (
              <div className="card empty-state">
                <svg width={48} height={48} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={Icons.briefcase} /></svg>
                <h3>No jobs found</h3>
                <p>Try adjusting your search or filters</p>
              </div>
            ) : filteredJobs.map((job) => (
              <div key={job.id} className="card card-hover" style={{ padding: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                      <h3 style={{ fontFamily: "Sora, sans-serif", fontSize: 17, fontWeight: 700 }}>{job.title}</h3>
                      <span className="badge badge-open">Open</span>
                    </div>
                    <p style={{ fontSize: 14, color: "var(--gray-500)", lineHeight: 1.6 }}>{job.description}</p>
                  </div>
                  <div style={{ textAlign: "right", marginLeft: 20, flexShrink: 0 }}>
                    <div style={{ fontFamily: "Sora, sans-serif", fontSize: 22, fontWeight: 800, color: "var(--brand)" }}>NPR {job.hourly_rate}</div>
                    <div style={{ fontSize: 12, color: "var(--gray-400)" }}>per hour</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "var(--gray-600)" }}>
                    <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={Icons.map} /></svg>
                    {job.location}
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "var(--gray-600)" }}>
                    <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={Icons.briefcase} /></svg>
                    {job.trade_required}
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "var(--gray-600)" }}>
                    <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={Icons.building} /></svg>
                    {job.employer_name}
                  </span>
                </div>
                <WageRateMeter rate={job.hourly_rate} trade={job.trade_required} />
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
                  <button className="btn btn-primary" onClick={() => acceptJob(job)}>
                    <Icon path={Icons.check} size={15} /> Accept Job
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── My Jobs ── */}
      {activeTab === "myjobs" && (
        <div style={{ animation: "fadeIn 0.4s ease" }}>
          <div className="section-header">
            <h2>My Jobs</h2>
            <p>Track and manage your current work assignments</p>
          </div>
          {myJobs.length === 0 ? (
            <div className="card empty-state">
              <svg width={48} height={48} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={Icons.briefcase} /></svg>
              <h3>No active jobs</h3>
              <p>Browse available jobs to get started</p>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 16 }} onClick={() => setActiveTab("jobs")}>Browse Jobs</button>
            </div>
          ) : myJobs.map((job) => (
            <div key={job.id} className="card" style={{ padding: 24, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                    <h3 style={{ fontFamily: "Sora, sans-serif", fontSize: 18, fontWeight: 700 }}>{job.title}</h3>
                    <span className={`badge badge-${job.status === "in_progress" ? "progress" : "completed"}`}>
                      {job.status === "in_progress" ? "In Progress" : "Completed"}
                    </span>
                  </div>
                  <p style={{ fontSize: 14, color: "var(--gray-500)" }}>{job.location} · NPR {job.hourly_rate}/hr</p>
                </div>
                <div style={{ fontFamily: "Sora, sans-serif", fontSize: 24, fontWeight: 800, color: "var(--brand)" }}>
                  NPR {job.hourly_rate}/hr
                </div>
              </div>
              {clockedIn?.jobId === job.id ? (
                <div className="clock-widget" style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 2, fontFamily: "Sora, sans-serif", fontWeight: 600 }}>ELAPSED TIME</div>
                      <div style={{ fontFamily: "Sora, sans-serif", fontSize: 28, fontWeight: 800 }}><ElapsedTime since={clockedIn.since} /></div>
                    </div>
                    <button className="btn" style={{ background: "rgba(255,255,255,0.2)", color: "white" }} onClick={clockOut}>
                      Stop & Clock Out
                    </button>
                  </div>
                </div>
              ) : job.status === "in_progress" && !clockedIn ? (
                <button className="btn btn-primary" onClick={() => clockIn(job)}>
                  <Icon path={Icons.clock} size={15} /> Clock In
                </button>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {/* ── Payments ── */}
      {activeTab === "payments" && (
        <div style={{ animation: "fadeIn 0.4s ease" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div>
              <h2 style={{ fontFamily: "Sora, sans-serif", fontSize: 22, fontWeight: 800 }}>Payment History</h2>
              <p style={{ color: "var(--gray-500)", fontSize: 14 }}>All your earnings and pending payments</p>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <div style={{ background: "var(--success-bg)", border: "1px solid #A7F3D0", borderRadius: 10, padding: "12px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 12, color: "var(--gray-500)", marginBottom: 2 }}>Received</div>
                <div style={{ fontFamily: "Sora, sans-serif", fontWeight: 800, fontSize: 18, color: "var(--success)" }}>NPR {totalEarnings.toLocaleString()}</div>
              </div>
              <div style={{ background: "var(--warning-bg)", border: "1px solid #FCD34D", borderRadius: 10, padding: "12px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 12, color: "var(--gray-500)", marginBottom: 2 }}>Pending</div>
                <div style={{ fontFamily: "Sora, sans-serif", fontWeight: 800, fontSize: 18, color: "var(--warning)" }}>NPR {pendingEarnings.toLocaleString()}</div>
              </div>
            </div>
          </div>
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "16px 24px", borderBottom: "1px solid var(--gray-100)", display: "grid", gridTemplateColumns: "1fr auto auto", gap: 16, fontFamily: "Sora, sans-serif", fontSize: 12, fontWeight: 700, color: "var(--gray-400)", textTransform: "uppercase", letterSpacing: 1 }}>
              <span>Date & Description</span>
              <span>Amount</span>
              <span>Status</span>
            </div>
            {payments.map((p, i) => (
              <div key={p.id} style={{ padding: "16px 24px", borderBottom: i < payments.length - 1 ? "1px solid var(--gray-50)" : "none", display: "grid", gridTemplateColumns: "1fr auto auto", gap: 16, alignItems: "center", transition: "background 0.2s" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Wage Payment</div>
                  <div style={{ fontSize: 13, color: "var(--gray-500)", marginTop: 2 }}>{new Date(p.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</div>
                </div>
                <div style={{ fontFamily: "Sora, sans-serif", fontWeight: 800, fontSize: 17, color: p.status === "completed" ? "var(--success)" : "var(--warning)" }}>
                  {p.status === "completed" ? "+" : "~"} NPR {p.amount.toLocaleString()}
                </div>
                <span className={`badge badge-${p.status}`}>{p.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Profile ── */}
      {activeTab === "profile" && (
        <div style={{ animation: "fadeIn 0.4s ease", maxWidth: 640, margin: "0 auto" }}>
          <div className="section-header">
            <h2>My Profile</h2>
            <p>Manage your worker profile and preferences</p>
          </div>
          <div className="card" style={{ padding: 32, marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 28 }}>
              <div className="avatar" style={{ width: 64, height: 64, fontSize: 24 }}>
                {profile.full_name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 style={{ fontFamily: "Sora, sans-serif", fontWeight: 800, fontSize: 20 }}>{profile.full_name}</h3>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                  <span style={{ background: "var(--brand-light)", color: "var(--brand)", fontSize: 13, fontWeight: 600, padding: "3px 10px", borderRadius: 20 }}>{profile.trade}</span>
                  <span style={{ fontSize: 13, color: "var(--gray-500)" }}>• {profile.location}</span>
                </div>
                <Stars rating={profile.rating || 4} size={15} />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {[
                { label: "Full Name", value: profile.full_name },
                { label: "Phone", value: profile.phone },
                { label: "Trade", value: profile.trade },
                { label: "Location", value: profile.location },
                { label: "Member Since", value: new Date(profile.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" }) },
                { label: "Rating", value: `${profile.rating || 4.8} / 5.0 ⭐` },
              ].map((f) => (
                <div key={f.label}>
                  <div style={{ fontSize: 12, color: "var(--gray-400)", fontWeight: 600, fontFamily: "Sora, sans-serif", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>{f.label}</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "var(--gray-800)" }}>{f.value}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Market Rate for {profile.trade}</h3>
            <WageRateMeter rate={rateInfo.avg} trade={profile.trade} />
            <p style={{ fontSize: 13, color: "var(--gray-500)", marginTop: 12 }}>
              Based on {LOCATIONS.length} locations across Nepal. Updated daily.
            </p>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

// ─── Employer Dashboard ───────────────────────────────────────────────────────
function EmployerDashboard({ profile, onSignOut, toast }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [jobs, setJobs] = useState([
    ...MOCK_JOBS.slice(0, 2).map((j) => ({ ...j, employer_id: profile.id, employer_name: profile.full_name || "My Company" })),
    MOCK_JOBS[4],
  ]);
  const [payments, setPayments] = useState(MOCK_PAYMENTS);
  const [showCreateJob, setShowCreateJob] = useState(false);
  const [newJob, setNewJob] = useState({ title: "", description: "", trade_required: "", location: "", hourly_rate: "", estimated_hours: "" });

  const totalSpent = payments.filter((p) => p.status === "completed").reduce((s, p) => s + p.amount, 0);
  const activeCount = jobs.filter((j) => j.status === "in_progress").length;
  const openCount = jobs.filter((j) => j.status === "open").length;
  const completedCount = jobs.filter((j) => j.status === "completed").length;

  const tabs = [
    { id: "overview", label: "Overview", icon: Icons.chart },
    { id: "jobs", label: "My Jobs", icon: Icons.briefcase },
    { id: "payments", label: "Payments", icon: Icons.wallet },
    { id: "workers", label: "Workers", icon: Icons.users },
    { id: "profile", label: "Company", icon: Icons.building },
  ];

  const createJob = (e) => {
    e.preventDefault();
    const job = {
      id: "j" + Date.now(), employer_id: profile.id, ...newJob,
      hourly_rate: parseFloat(newJob.hourly_rate), status: "open",
      worker_id: null, created_at: new Date().toISOString(), employer_name: profile.full_name,
    };
    setJobs((j) => [job, ...j]);
    setNewJob({ title: "", description: "", trade_required: "", location: "", hourly_rate: "", estimated_hours: "" });
    setShowCreateJob(false);
    toast.show("Job posted successfully!", "success");
  };

  const completeJob = (jobId) => {
    const job = jobs.find((j) => j.id === jobId);
    const hrs = 8; const pay = Math.round(hrs * job.hourly_rate);
    setJobs((j) => j.map((x) => x.id === jobId ? { ...x, status: "completed" } : x));
    setPayments((p) => [{ id: "p" + Date.now(), job_id: jobId, worker_id: job.worker_id, employer_id: profile.id, amount: pay, status: "completed", created_at: new Date().toISOString(), paid_at: new Date().toISOString() }, ...p]);
    toast.show(`Job completed & worker paid NPR ${pay.toLocaleString()}`, "success");
  };

  return (
    <DashboardShell profile={profile} onSignOut={onSignOut} activeTab={activeTab} onTabChange={setActiveTab} tabs={tabs}>

      {/* ── Overview ── */}
      {activeTab === "overview" && (
        <div style={{ animation: "fadeIn 0.4s ease" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
            <div>
              <h1 style={{ fontFamily: "Sora, sans-serif", fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Employer Dashboard</h1>
              <p style={{ color: "var(--gray-500)", fontSize: 15 }}>Manage your workforce and payments</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowCreateJob(true)}>
              <Icon path={Icons.plus} size={16} /> Post New Job
            </button>
          </div>

          <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
            {[
              { label: "Total Jobs", value: jobs.length.toString(), sub: "All time", color: "blue", icon: Icons.briefcase },
              { label: "Active Jobs", value: activeCount.toString(), sub: "In progress", color: "orange", icon: Icons.trending },
              { label: "Completed", value: completedCount.toString(), sub: "Finished", color: "green", icon: Icons.check },
              { label: "Total Spent", value: `NPR ${totalSpent.toLocaleString()}`, sub: "Wages paid", color: "purple", icon: Icons.dollar },
            ].map((s) => (
              <div key={s.label} className={`stat-card ${s.color}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div style={{ fontSize: 13, color: "var(--gray-500)", fontWeight: 500 }}>{s.label}</div>
                  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="var(--gray-300)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={s.icon} /></svg>
                </div>
                <div style={{ fontFamily: "Sora, sans-serif", fontSize: 22, fontWeight: 800, color: "var(--gray-900)", marginBottom: 4 }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "var(--gray-400)" }}>{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Quick stats */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontFamily: "Sora, sans-serif", fontWeight: 700, marginBottom: 16, fontSize: 16 }}>Job Status Breakdown</h3>
              {[
                { label: "Open", count: openCount, total: jobs.length, color: "#3B82F6" },
                { label: "In Progress", count: activeCount, total: jobs.length, color: "var(--brand)" },
                { label: "Completed", count: completedCount, total: jobs.length, color: "var(--success)" },
              ].map((s) => (
                <div key={s.label} style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 500 }}>{s.label}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: s.color }}>{s.count}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${jobs.length ? (s.count / jobs.length) * 100 : 0}%`, background: s.color }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontFamily: "Sora, sans-serif", fontWeight: 700, marginBottom: 16, fontSize: 16 }}>Recent Payments</h3>
              {payments.slice(0, 4).map((p) => (
                <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottom: "1px solid var(--gray-50)", marginBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Wage Payment</div>
                    <div style={{ fontSize: 12, color: "var(--gray-400)" }}>{new Date(p.created_at).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <div style={{ fontFamily: "Sora, sans-serif", fontWeight: 700, color: "var(--success)", textAlign: "right" }}>NPR {p.amount.toLocaleString()}</div>
                    <span className={`badge badge-${p.status}`}>{p.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── My Jobs ── */}
      {activeTab === "jobs" && (
        <div style={{ animation: "fadeIn 0.4s ease" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
            <div>
              <h2 style={{ fontFamily: "Sora, sans-serif", fontSize: 22, fontWeight: 800 }}>Posted Jobs</h2>
              <p style={{ color: "var(--gray-500)", fontSize: 14 }}>{jobs.length} total jobs</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowCreateJob(true)}>
              <Icon path={Icons.plus} size={16} /> Post New Job
            </button>
          </div>
          <div style={{ display: "grid", gap: 16 }}>
            {jobs.map((job) => (
              <div key={job.id} className="card" style={{ padding: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                      <h3 style={{ fontFamily: "Sora, sans-serif", fontSize: 17, fontWeight: 700 }}>{job.title}</h3>
                      <span className={`badge badge-${job.status === "in_progress" ? "progress" : job.status}`}>
                        {job.status === "in_progress" ? "In Progress" : job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                      </span>
                    </div>
                    <p style={{ fontSize: 14, color: "var(--gray-500)" }}>{job.description}</p>
                  </div>
                  <div style={{ textAlign: "right", marginLeft: 16, flexShrink: 0 }}>
                    <div style={{ fontFamily: "Sora, sans-serif", fontSize: 22, fontWeight: 800, color: "var(--brand)" }}>NPR {job.hourly_rate}</div>
                    <div style={{ fontSize: 12, color: "var(--gray-400)" }}>per hour</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
                  {[job.trade_required, job.location, `Posted ${new Date(job.created_at).toLocaleDateString()}`].map((t, i) => (
                    <span key={i} style={{ fontSize: 13, color: "var(--gray-500)", display: "flex", alignItems: "center", gap: 4 }}>• {t}</span>
                  ))}
                </div>
                {job.status === "in_progress" && (
                  <button className="btn btn-success" onClick={() => completeJob(job.id)}>
                    <Icon path={Icons.check} size={15} /> Complete Job & Pay Worker
                  </button>
                )}
                {job.status === "open" && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "#DBEAFE", borderRadius: 8 }}>
                    <span className="animate-pulse" style={{ width: 8, height: 8, background: "#3B82F6", borderRadius: "50%", flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: "#1D4ED8", fontWeight: 500 }}>Waiting for a worker to accept this job</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Payments ── */}
      {activeTab === "payments" && (
        <div style={{ animation: "fadeIn 0.4s ease" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
            <div>
              <h2 style={{ fontFamily: "Sora, sans-serif", fontSize: 22, fontWeight: 800 }}>Payment History</h2>
              <p style={{ color: "var(--gray-500)", fontSize: 14 }}>All wages paid to workers</p>
            </div>
            <div style={{ background: "var(--brand-light)", border: "1px solid var(--brand)", borderRadius: 10, padding: "12px 20px" }}>
              <div style={{ fontSize: 12, color: "var(--gray-500)", marginBottom: 2 }}>Total Spent</div>
              <div style={{ fontFamily: "Sora, sans-serif", fontWeight: 800, fontSize: 20, color: "var(--brand)" }}>NPR {totalSpent.toLocaleString()}</div>
            </div>
          </div>
          <div className="card" style={{ overflow: "hidden" }}>
            {payments.length === 0 ? (
              <div className="empty-state">
                <h3>No payments yet</h3>
                <p>Payments will appear here after completing jobs</p>
              </div>
            ) : payments.map((p, i) => (
              <div key={p.id} style={{ padding: "16px 24px", borderBottom: i < payments.length - 1 ? "1px solid var(--gray-50)" : "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Worker Wage Payment</div>
                  <div style={{ fontSize: 13, color: "var(--gray-400)", marginTop: 2 }}>{new Date(p.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <span style={{ fontFamily: "Sora, sans-serif", fontWeight: 800, fontSize: 17, color: "var(--gray-900)" }}>NPR {p.amount.toLocaleString()}</span>
                  <span className={`badge badge-${p.status}`}>{p.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Workers ── */}
      {activeTab === "workers" && (
        <div style={{ animation: "fadeIn 0.4s ease" }}>
          <div className="section-header">
            <h2>Worker Directory</h2>
            <p>Browse available skilled workers across Nepal</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
            {[
              { name: "Ramesh Tamang", trade: "Mason", location: "Kathmandu", rate: 750, rating: 4.9, jobs: 47 },
              { name: "Sita KC", trade: "Painter", location: "Lalitpur", rate: 650, rating: 4.7, jobs: 23 },
              { name: "Bikram Rai", trade: "Carpenter", location: "Bhaktapur", rate: 800, rating: 5.0, jobs: 61 },
              { name: "Mina Gurung", trade: "Plumber", location: "Pokhara", rate: 850, rating: 4.8, jobs: 35 },
              { name: "Raju Lama", trade: "Electrician", location: "Kathmandu", rate: 900, rating: 4.9, jobs: 29 },
              { name: "Puja Shrestha", trade: "General Labor", location: "Biratnagar", rate: 580, rating: 4.6, jobs: 18 },
            ].map((w) => (
              <div key={w.name} className="card card-hover" style={{ padding: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                  <div className="avatar" style={{ width: 48, height: 48, fontSize: 18 }}>{w.name[0]}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{w.name}</div>
                    <div style={{ fontSize: 13, color: "var(--gray-500)" }}>{w.trade} • {w.location}</div>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div>
                    <Stars rating={Math.round(w.rating)} size={13} />
                    <span style={{ fontSize: 12, color: "var(--gray-500)", marginLeft: 4 }}>{w.rating} ({w.jobs} jobs)</span>
                  </div>
                  <span style={{ fontFamily: "Sora, sans-serif", fontWeight: 800, color: "var(--brand)", fontSize: 17 }}>NPR {w.rate}/hr</span>
                </div>
                <button className="btn btn-secondary btn-sm" style={{ width: "100%" }}>
                  <Icon path={Icons.phone} size={13} /> Contact Worker
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Company Profile ── */}
      {activeTab === "profile" && (
        <div style={{ animation: "fadeIn 0.4s ease", maxWidth: 640, margin: "0 auto" }}>
          <div className="section-header">
            <h2>Company Profile</h2>
            <p>Your employer account details</p>
          </div>
          <div className="card" style={{ padding: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 28 }}>
              <div style={{ width: 64, height: 64, background: "linear-gradient(135deg, var(--navy), var(--navy-mid))", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>🏢</div>
              <div>
                <h3 style={{ fontFamily: "Sora, sans-serif", fontWeight: 800, fontSize: 22 }}>{profile.full_name}</h3>
                <p style={{ color: "var(--gray-500)", fontSize: 14 }}>{profile.location} · Employer</p>
                <span style={{ background: "#DBEAFE", color: "#1D4ED8", fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>Verified Employer</span>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {[
                { label: "Account Type", value: "Employer" },
                { label: "Location", value: profile.location },
                { label: "Total Jobs Posted", value: jobs.length.toString() },
                { label: "Total Wages Paid", value: `NPR ${totalSpent.toLocaleString()}` },
                { label: "Member Since", value: new Date(profile.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" }) },
                { label: "Workers Hired", value: "6" },
              ].map((f) => (
                <div key={f.label}>
                  <div style={{ fontSize: 12, color: "var(--gray-400)", fontWeight: 600, fontFamily: "Sora, sans-serif", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>{f.label}</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "var(--gray-800)" }}>{f.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Job Modal */}
      {showCreateJob && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowCreateJob(false)}>
          <div className="modal">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontFamily: "Sora, sans-serif", fontSize: 24, fontWeight: 800 }}>Post New Job</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowCreateJob(false)} style={{ width: 32, height: 32, padding: 0, borderRadius: "50%" }}>
                <Icon path={Icons.close} size={16} />
              </button>
            </div>
            <form onSubmit={createJob} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label className="label">Job Title</label>
                <input className="input" type="text" placeholder="e.g. Brick Laying for 3-Story Building" value={newJob.title} onChange={(e) => setNewJob((j) => ({ ...j, title: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea className="input" rows={3} placeholder="Describe the work in detail..." value={newJob.description} onChange={(e) => setNewJob((j) => ({ ...j, description: e.target.value }))} required style={{ resize: "vertical" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label className="label">Trade Required</label>
                  <select className="input" value={newJob.trade_required} onChange={(e) => setNewJob((j) => ({ ...j, trade_required: e.target.value }))} required>
                    <option value="">Select trade</option>
                    {TRADES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Location</label>
                  <select className="input" value={newJob.location} onChange={(e) => setNewJob((j) => ({ ...j, location: e.target.value }))} required>
                    <option value="">Select location</option>
                    {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label className="label">Hourly Rate (NPR)</label>
                  <input className="input" type="number" placeholder="750" value={newJob.hourly_rate} onChange={(e) => setNewJob((j) => ({ ...j, hourly_rate: e.target.value }))} required min={100} />
                </div>
                <div>
                  <label className="label">Est. Hours</label>
                  <input className="input" type="number" placeholder="8" value={newJob.estimated_hours} onChange={(e) => setNewJob((j) => ({ ...j, estimated_hours: e.target.value }))} />
                </div>
              </div>
              {newJob.trade_required && newJob.hourly_rate && (
                <div style={{ background: "var(--gray-50)", borderRadius: 10, padding: 14 }}>
                  <WageRateMeter rate={parseFloat(newJob.hourly_rate)} trade={newJob.trade_required} />
                </div>
              )}
              <button className="btn btn-primary btn-lg" type="submit" style={{ marginTop: 4 }}>
                <Icon path={Icons.plus} size={16} /> Post Job
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("landing"); // landing | app
  const [showAuth, setShowAuth] = useState(false);
  const [profile, setProfile] = useState(null);
  const toast = useToast();

  const handleAuth = (p) => {
    setProfile(p);
    setView("app");
    toast.show(`Welcome, ${p.full_name}! 🎉`, "success");
  };

  const handleSignOut = () => {
    setProfile(null);
    setView("landing");
  };

  return (
    <>
      <style>{styles}</style>
      <ToastContainer toasts={toast.toasts} />

      {view === "landing" && (
        <>
          <LandingPage onGetStarted={() => setShowAuth(true)} />
          {showAuth && <AuthModal onClose={() => setShowAuth(false)} onAuth={handleAuth} />}
        </>
      )}

      {view === "app" && profile && (
        profile.user_type === "worker"
          ? <WorkerDashboard profile={profile} onSignOut={handleSignOut} toast={toast} />
          : <EmployerDashboard profile={profile} onSignOut={handleSignOut} toast={toast} />
      )}
    </>
  );
}
