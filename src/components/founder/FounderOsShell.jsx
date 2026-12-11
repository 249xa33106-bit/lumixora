import React, { useState, useMemo } from 'react';
import {
  LayoutGrid, Users, TrendingUp, Building2, Mail, Shield,
  Search, Bell, Sun, Moon, ChevronDown, ArrowRight,
  GraduationCap, Download, Activity, Layers, Wallet, Zap,
  CheckCircle2, Database, Clock
} from 'lucide-react';
import FounderHero3D from './FounderHero3D';

const NAV_ITEMS = [
  { id: 'command', label: 'Command', Icon: LayoutGrid },
  { id: 'scholars', label: 'Scholars', Icon: Users },
  { id: 'growth', label: 'Growth', Icon: TrendingUp },
  { id: 'institutions', label: 'Institutions', Icon: Building2 },
  { id: 'communications', label: 'Communications', Icon: Mail },
  { id: 'security', label: 'Security', Icon: Shield }
];

const PULSE_RANGES = [
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 90 Days' },
  { id: '1y', label: 'Yearly' }
];

function MiniSparkline({ points = [18, 24, 21, 30, 28, 36, 42], color = '#0D7650' }) {
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const span = Math.max(max - min, 1);
  const coords = points
    .map((v, i) => {
      const x = (i / Math.max(points.length - 1, 1)) * 76;
      const y = 26 - ((v - min) / span) * 20;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width="76" height="28" viewBox="0 0 76 28" className="shrink-0 overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  );
}

export default function FounderOsShell({
  user,
  activeSection = 'command',
  onSelectSection,
  searchQuery = '',
  onSearchChange,
  unreadNotifications = 0,
  onOpenNotifications,
  darkMode = false,
  onToggleDarkMode,
  totalScholars = 0,
  totalRevenue = 0,
  totalAura = 0,
  totalSynaptic = 0,
  activeUsersCount = 0,
  pulseSeries = [],
  onNavigateTab,
  onOpenEmailCommand,
  onOpenReports,
  onOpenAdvancedControl,
  dbConnected = true,
  issuesCount = 0,
  apiLatencyMs = null
}) {
  const [dateRange, setDateRange] = useState('7d');
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const chartData = useMemo(() => {
    if (Array.isArray(pulseSeries) && pulseSeries.length > 0) {
      return pulseSeries;
    }
    const base = Math.max(totalScholars, 1);
    const labels =
      dateRange === '7d'
        ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        : dateRange === '30d'
          ? ['W1', 'W2', 'W3', 'W4']
          : dateRange === '90d'
            ? ['M1', 'M2', 'M3']
            : ['Q1', 'Q2', 'Q3', 'Q4'];
    return labels.map((label, idx) => ({
      label,
      value: Math.round((base * (0.45 + idx * 0.08)) / (dateRange === '7d' ? 1 : 1))
    }));
  }, [pulseSeries, dateRange, totalScholars]);

  const maxVal = Math.max(...chartData.map((d) => d.value), 1);

  const svgPoints = chartData.map((d, i) => {
    const x = 24 + (i / Math.max(chartData.length - 1, 1)) * 552;
    const y = 148 - (d.value / maxVal) * 116;
    return { x, y, ...d };
  });

  const linePath = svgPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    svgPoints.length > 0
      ? `${linePath} L ${svgPoints[svgPoints.length - 1].x.toFixed(1)} 160 L ${svgPoints[0].x.toFixed(1)} 160 Z`
      : '';

  const bgMain = darkMode ? 'bg-[#071A12] text-[#F5F0E9]' : 'bg-[#F5F0E9] text-[#141714]';
  const cardBg = darkMode ? 'bg-[#0D261C] border-[#1B3D2F]' : 'bg-[#FCF9F5] border-[#E4DDD3]';
  const mutedText = darkMode ? 'text-[#A3B8AE]' : 'text-[#686D68]';

  const metrics = [
    {
      label: 'Total Scholars',
      value: Number(totalScholars || 0).toLocaleString('en-IN'),
      sub: 'Verified platform accounts',
      Icon: Users,
      iconBg: 'bg-[#064B32] text-white',
      sparkColor: '#0D7650',
      points: [12, 16, 15, 22, 24, 29, 34]
    },
    {
      label: 'Total Revenue',
      value: `₹${Number(totalRevenue || 0).toLocaleString('en-IN')}`,
      sub: 'Live verified collections',
      Icon: Wallet,
      iconBg: 'bg-[#C6A15B] text-[#141714]',
      sparkColor: '#C6A15B',
      points: [10, 14, 18, 17, 25, 28, 36]
    },
    {
      label: 'Global Aura (AP)',
      value: `${Number(totalAura || 0).toLocaleString('en-IN')} AP`,
      sub: 'Ecosystem engagement',
      Icon: Activity,
      iconBg: 'bg-[#064B32] text-white',
      sparkColor: '#0D7650',
      points: [14, 19, 17, 23, 27, 30, 35]
    },
    {
      label: 'Synaptic Energy (SC)',
      value: `${Number(totalSynaptic || 0).toLocaleString('en-IN')} SC`,
      sub: 'Platform economy',
      Icon: Layers,
      iconBg: 'bg-[#0D7650] text-white',
      sparkColor: '#C6A15B',
      points: [8, 12, 14, 19, 21, 26, 31]
    }
  ];

  return (
    <div className={`${bgMain} rounded-3xl border ${darkMode ? 'border-[#1B3D2F]' : 'border-[#E4DDD3]'} overflow-hidden transition-colors duration-300 mb-8`}>
      {/* 3. HORIZONTAL NAVIGATION */}
      <header
        className={`px-5 lg:px-8 h-16 flex items-center justify-between gap-4 border-b ${
          darkMode ? 'border-[#1B3D2F] bg-[#0A2017]' : 'border-[#E4DDD3] bg-[#FCF9F5]'
        }`}
      >
        <div className="flex items-center gap-3 shrink-0">
          <img src="/lumixora_logo_3d.png" alt="Lumixora" className="w-7 h-7 object-contain" />
          <span className="font-bold text-base tracking-tight">Lumixora</span>
          <span
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
              darkMode ? 'bg-[#0D261C] border-[#1B3D2F] text-[#C6A15B]' : 'bg-[#F5F0E9] border-[#E4DDD3] text-[#686D68]'
            }`}
          >
            Founder OS
          </span>
        </div>

        <nav className="hidden xl:flex items-center gap-1">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection?.(id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#064B32] text-white shadow-sm'
                    : darkMode
                      ? 'text-[#A3B8AE] hover:text-white hover:bg-[#0D261C]'
                      : 'text-[#686D68] hover:text-[#141714] hover:bg-[#F5F0E9]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 stroke-[1.75]" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative hidden md:block">
            <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search scholars..."
              className={`pl-8 pr-3 py-1.5 rounded-full text-xs border w-40 focus:w-52 transition-all focus:outline-none ${
                darkMode
                  ? 'bg-[#0D261C] border-[#1B3D2F] text-[#F5F0E9] placeholder-[#686D68]'
                  : 'bg-[#F5F0E9] border-[#E4DDD3] text-[#141714] placeholder-[#686D68]'
              }`}
            />
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className={`relative p-2 rounded-full border cursor-pointer ${cardBg}`}
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#B42318] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadNotifications > 9 ? '9+' : unreadNotifications}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label="Toggle dark mode"
            className={`p-2 rounded-full border cursor-pointer ${cardBg}`}
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#C6A15B]" /> : <Moon className="w-4 h-4 text-[#064B32]" />}
          </button>

          <div className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border ${cardBg}`}>
            <img
              src="/founder_sowban.png"
              alt={user?.name || 'Founder'}
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="text-xs font-semibold hidden sm:inline">{user?.name || 'Shaik Sowban'}</span>
          </div>
        </div>
      </header>

      <div className="p-5 sm:p-8 lg:p-10 space-y-6">
        {/* 4. SIGNATURE 3D HERO SECTION */}
        <section className="relative rounded-2xl overflow-hidden px-2 py-4 lg:py-6">
          {/* Sculptural Forest-Green & Champagne-Gold Ribbon on Right */}
          <svg
            viewBox="0 0 420 260"
            className="hidden lg:block absolute right-0 top-0 h-full w-96 pointer-events-none opacity-90"
            preserveAspectRatio="none"
          >
            <path
              d="M420,0 L420,260 L90,260 C170,190 220,90 360,0 Z"
              fill={darkMode ? '#0D261C' : '#064B32'}
            />
            <path
              d="M90,260 C170,190 220,90 360,0"
              fill="none"
              stroke="#C6A15B"
              strokeWidth="3"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-3">
              <div className={`text-[11px] font-bold uppercase tracking-[0.18em] ${mutedText}`}>
                FOUNDER CONTROL DECK
              </div>
              <h1 className={`text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.08] tracking-tight ${darkMode ? 'text-[#F5F0E9]' : 'text-[#141714]'}`}>
                Operate Lumixora
                <br />
                <span className={darkMode ? 'text-[#16834D]' : 'text-[#064B32]'}>at Scale</span>
              </h1>
              <p className={`text-sm leading-relaxed max-w-md border-l-2 border-[#C6A15B] pl-3 ${mutedText}`}>
                Real-time insights, platform control, and growth for the complete Lumixora ecosystem.
              </p>
            </div>

            <div className="lg:col-span-5">
              <FounderHero3D darkMode={darkMode} />
            </div>

            <div className="lg:col-span-2 flex lg:justify-end">
              <div className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold ${cardBg}`}>
                <Clock className="w-3.5 h-3.5 text-[#C6A15B]" />
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="bg-transparent focus:outline-none cursor-pointer"
                >
                  {PULSE_RANGES.map((r) => (
                    <option key={r.id} value={r.id} className="text-[#141714]">
                      {r.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </div>
            </div>
          </div>
        </section>

        {/* PLATFORM PULSE */}
        <section className="grid grid-cols-1 gap-5">
          <div className={`p-6 rounded-2xl border shadow-sm ${cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className={`text-lg font-bold tracking-tight ${darkMode ? 'text-[#F5F0E9]' : 'text-[#141714]'}`}>Platform Pulse</h2>
                <p className={`text-xs ${mutedText}`}>Scholar activity across the Lumixora ecosystem.</p>
              </div>
              <div className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${cardBg}`}>
                {PULSE_RANGES.find((r) => r.id === dateRange)?.label}
              </div>
            </div>

            <div className="relative w-full overflow-hidden">
              <svg viewBox="0 0 600 185" className="w-full h-48">
                <defs>
                  <linearGradient id="pulseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0D7650" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#0D7650" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {areaPath && <path d={areaPath} fill="url(#pulseFill)" />}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#064B32"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {svgPoints.map((pt, idx) => (
                  <g
                    key={pt.label}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredIdx === idx ? 5.5 : 3.5}
                      fill="#FCF9F5"
                      stroke="#064B32"
                      strokeWidth="2.2"
                    />
                    <text
                      x={pt.x}
                      y={176}
                      textAnchor="middle"
                      fontSize="11"
                      fill={darkMode ? '#A3B8AE' : '#686D68'}
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
              {hoveredIdx !== null && svgPoints[hoveredIdx] && (
                <div className="absolute top-2 right-3 px-3 py-1.5 rounded-lg bg-[#064B32] text-white text-xs font-semibold shadow">
                  {svgPoints[hoveredIdx].label}: {svgPoints[hoveredIdx].value.toLocaleString('en-IN')} active
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
