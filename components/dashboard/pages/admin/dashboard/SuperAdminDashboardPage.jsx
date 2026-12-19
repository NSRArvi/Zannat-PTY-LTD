"use client";

import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  CreditCard,
  DollarSign,
  Download,
  FileText,
  Headphones,
  Percent,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import PageHeader from "../../../shared/PageHeader";

const STAGE_BARS = [
  { label: "Awaiting", value: 46, max: 140, color: "bg-[#4f6bf5]" },
  { label: "Choosing", value: 38, max: 140, color: "bg-[#f5aa5c]" },
  { label: "In Progress", value: 124, max: 140, color: "bg-[#818cf8]" },
  { label: "Approved", value: 61, max: 140, color: "bg-[#65cc70]" },
  { label: "Completed", value: 52, max: 140, color: "bg-[#22c55e]" },
  { label: "Closed", value: 21, max: 140, color: "bg-[#ef4444]" },
];

const NEEDS_ATTENTION = [
  {
    title: "4 broker applications to review",
    subtitle: "Oldest submitted 2 days ago",
    icon: UserCheck,
    iconBg: "bg-[#eef2ff] text-primary",
    href: "/dashboard/broker-reviews",
  },
  {
    title: "2 joining fee payments to verify",
    subtitle: "AUD $400 each",
    icon: CreditCard,
    iconBg: "bg-[#fffbeb] text-[#d97706]",
    href: "/dashboard/payments",
  },
  {
    title: "6 commission claims pending",
    subtitle: "$48,250 in total",
    icon: Percent,
    iconBg: "bg-[#eef2ff] text-primary",
    href: "/dashboard/commissions",
  },
  {
    title: "5 compliance items expiring",
    subtitle: "Within the next 30 days",
    icon: ShieldAlert,
    iconBg: "bg-[#fef2f2] text-[#ef4444]",
    href: "/dashboard/compliance",
  },
  {
    title: "3 open support tickets",
    subtitle: "1 waiting over 24 hours",
    icon: Headphones,
    iconBg: "bg-[#f0fdf4] text-[#16a34a]",
    href: "/dashboard/support-inbox",
  },
];

const TOP_BROKERS = [
  {
    rank: "01",
    initials: "MB",
    name: "Michael Brown",
    meta: "24 settled · 98% compliance",
    avatarBg: "bg-[#4f6bf5] text-white",
  },
  {
    rank: "02",
    initials: "SW",
    name: "Sarah Wilson",
    meta: "19 settled · 95% compliance",
    avatarBg: "bg-[#e4e5fc] text-primary",
  },
  {
    rank: "03",
    initials: "DC",
    name: "David Clark",
    meta: "17 settled · 93% compliance",
    avatarBg: "bg-[#fef3c7] text-[#d97706]",
  },
  {
    rank: "04",
    initials: "GL",
    name: "Grace Lee",
    meta: "15 settled · 97% compliance",
    avatarBg: "bg-[#dcfce7] text-[#16a34a]",
  },
];

const RECENT_ACTIVITY = [
  {
    title: "Broker approved",
    meta: "Grace Lee · 10.42 am",
    icon: UserCheck,
    iconBg: "bg-[#dcfce7] text-[#16a34a]",
  },
  {
    title: "Payment verified",
    meta: "Daniel King · 09.18 am",
    icon: CreditCard,
    iconBg: "bg-[#eef2ff] text-primary",
  },
  {
    title: "New application",
    meta: "APP 1031 · 08.55 am",
    icon: FileText,
    iconBg: "bg-[#eef2ff] text-primary",
  },
  {
    title: "Claim submitted",
    meta: "Michael Brown · Yesterday",
    icon: Percent,
    iconBg: "bg-[#fffbeb] text-[#d97706]",
  },
  {
    title: "Ticket closed",
    meta: "#ZN-2038 · Yesterday",
    icon: Headphones,
    iconBg: "bg-[#dcfce7] text-[#16a34a]",
  },
];

const RECENT_APPLICATIONS = [
  {
    initials: "DK",
    avatarBg: "bg-[#e4e5fc] text-primary",
    name: "Daniel King",
    email: "daniel@kingfinance.au",
    submitted: "Today",
    docs: "5 of 5",
    docsCls: "bg-[#dcfce7] text-[#16a34a]",
    payment: "Verified",
    paymentCls: "bg-[#dcfce7] text-[#16a34a]",
    status: "Ready to approve",
    statusCls: "bg-[#4f6bf5] text-white",
    action: "Review",
  },
  {
    initials: "AP",
    avatarBg: "bg-[#e4e5fc] text-primary",
    name: "Ava Patel",
    email: "ava@patelloans.au",
    submitted: "Yesterday",
    docs: "4 of 5",
    docsCls: "bg-[#fef3c7] text-[#d97706]",
    payment: "Pending",
    paymentCls: "bg-[#fef3c7] text-[#d97706]",
    status: "In Review",
    statusCls: "bg-[#818cf8] text-white",
    action: "Review",
  },
  {
    initials: "JT",
    avatarBg: "bg-[#fef3c7] text-[#d97706]",
    name: "James Tran",
    email: "james@trancapital.au",
    submitted: "2 days ago",
    docs: "2 of 5",
    docsCls: "bg-[#fef2f2] text-[#dc2626]",
    payment: "Not paid",
    paymentCls: "bg-gray-100 text-text-primary",
    status: "Changes Requested",
    statusCls: "bg-[#f5aa5c] text-white",
    action: "Review",
  },
  {
    initials: "LM",
    avatarBg: "bg-[#dcfce7] text-[#16a34a]",
    name: "Lucy Moore",
    email: "lucy@mooremortgage.au",
    submitted: "3 days ago",
    docs: "5 of 5",
    docsCls: "bg-[#dcfce7] text-[#16a34a]",
    payment: "Verified",
    paymentCls: "bg-[#dcfce7] text-[#16a34a]",
    status: "Approved",
    statusCls: "bg-[#22c55e] text-white",
    action: "View",
  },
];

const LENDER_APPS = [
  { name: "ANZ", count: 117, pct: 85, color: "bg-[#4f6bf5]" },
  { name: "NAB", count: 92, pct: 68, color: "bg-[#818cf8]" },
  { name: "Westpac", count: 71, pct: 52, color: "bg-[#f5aa5c]" },
  { name: "CBA", count: 41, pct: 32, color: "bg-[#22c55e]" },
  { name: "Others", count: 21, pct: 18, color: "bg-[#6b7280]" },
];

export default function SuperAdminDashboardPage() {
  return (
    <section className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Good Morning, Imran 👋"
          subtitle="Here's what's happening across Zannat today."
        />

        <div className="flex items-center gap-3">
          <div className="relative">
            <select className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-9 py-2.5 text-sm font-medium text-text-dark outline-none cursor-pointer">
              <option>This Month</option>
              <option>Last Month</option>
              <option>This Quarter</option>
            </select>
            <ChevronDown className="w-4 h-4 text-text-dark absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-sm font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Report</span>
          </button>
        </div>
      </div>

      {/* Row 1: 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {/* Pending Broker Reviews (Primary Blue Card) */}
        <div className="rounded-2xl p-5 text-white bg-gradient-to-br from-[#7c94f8] to-[#4f6bf5] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-white/95">
              Pending Broker Reviews
            </p>
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <UserCheck className="w-4 h-4 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold my-3">4</p>
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 font-semibold">
              <TrendingUp className="w-3 h-3" /> 2 new
            </span>
            <span className="text-white/85">since yesterday</span>
          </div>
        </div>

        {/* Active Brokers */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-text-dark">
              Active Brokers
            </p>
            <div className="w-9 h-9 rounded-xl bg-[#eef2ff] text-primary flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-text-dark my-3">128</p>
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#dcfce7] text-[#16a34a] font-semibold">
              <TrendingUp className="w-3 h-3" /> 8%
            </span>
            <span className="text-text-primary">vs last month</span>
          </div>
        </div>

        {/* Active Applications */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-text-dark">
              Active Applications
            </p>
            <div className="w-9 h-9 rounded-xl bg-[#eef2ff] text-primary flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-text-dark my-3">342</p>
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#dcfce7] text-[#16a34a] font-semibold">
              <TrendingUp className="w-3 h-3" /> 12%
            </span>
            <span className="text-text-primary">vs last month</span>
          </div>
        </div>

        {/* Commission Paid */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-text-dark">
              Commission Paid
            </p>
            <div className="w-9 h-9 rounded-xl bg-[#eef2ff] text-primary flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-text-dark my-3">$186,400</p>
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#dcfce7] text-[#16a34a] font-semibold">
              <TrendingUp className="w-3 h-3" /> 6%
            </span>
            <span className="text-text-primary">vs last month</span>
          </div>
        </div>
      </div>

      {/* Row 2: Platform Growth (8 cols) + Broker Network Health (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Platform Growth */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-text-dark">
              Platform Growth
            </h2>
            <Link
              href="/dashboard/reports"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <span>Reports</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-[#f8f9fa] rounded-2xl p-5 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <p className="text-xs font-medium text-text-primary">
                Applications vs settled loans
              </p>
              <div className="flex items-center gap-4 text-xs font-medium text-text-dark">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4f6bf5]" />
                  Applications
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]" />
                  Settled loans
                </span>
              </div>
            </div>

            {/* SVG Line Chart */}
            <div className="relative w-full h-52">
              <svg
                viewBox="0 0 600 180"
                className="w-full h-full overflow-visible"
              >
                <defs>
                  <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f6bf5" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#4f6bf5" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines */}
                {[0, 45, 90, 135, 165].map((y, idx) => (
                  <g key={y}>
                    <line
                      x1="35"
                      y1={y}
                      x2="590"
                      y2={y}
                      stroke="#e5e7eb"
                      strokeDasharray={idx === 4 ? undefined : "3 3"}
                    />
                    <text
                      x="0"
                      y={y + 4}
                      fontSize="10"
                      fill="#6A7081"
                    >
                      {[400, 300, 200, 100, 0][idx]}
                    </text>
                  </g>
                ))}

                {/* Area Fill */}
                <path
                  d="M40 120 L90 110 L140 112 L190 95 L240 85 L290 78 L340 70 L390 62 L440 55 L490 42 L540 30 L585 35 L585 165 L40 165 Z"
                  fill="url(#growthFill)"
                />

                {/* Applications Line (Blue) */}
                <path
                  d="M40 120 L90 110 L140 112 L190 95 L240 85 L290 78 L340 70 L390 62 L440 55 L490 42 L540 30 L585 35"
                  fill="none"
                  stroke="#4f6bf5"
                  strokeWidth="2.5"
                />

                {/* Settled Loans Line (Green Dashed) */}
                <path
                  d="M40 150 L90 144 L140 145 L190 140 L240 135 L290 132 L340 125 L390 122 L440 118 L490 112 L540 108 L585 108"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />

                {/* August Highlight */}
                <line
                  x1="390"
                  y1="15"
                  x2="390"
                  y2="165"
                  stroke="#c7d2fe"
                  strokeDasharray="3 3"
                />
                <circle
                  cx="390"
                  cy="62"
                  r="5"
                  fill="#4f6bf5"
                  stroke="#ffffff"
                  strokeWidth="2"
                />

                {/* Tooltip */}
                <g transform="translate(315, 8)">
                  <rect
                    width="125"
                    height="38"
                    rx="8"
                    fill="#1e293b"
                  />
                  <text x="12" y="16" fontSize="9" fill="#94a3b8">
                    August
                  </text>
                  <text
                    x="12"
                    y="30"
                    fontSize="11"
                    fontWeight="bold"
                    fill="#ffffff"
                  >
                    250 applications
                  </text>
                </g>

                {/* X-Axis Labels */}
                {[
                  "Jan",
                  "Feb",
                  "Mar",
                  "Apr",
                  "May",
                  "Jun",
                  "Jul",
                  "Aug",
                  "Sep",
                  "Oct",
                  "Nov",
                  "Dec",
                ].map((m, i) => (
                  <text
                    key={m}
                    x={40 + i * 49.5}
                    y="179"
                    fontSize="10"
                    fill="#6A7081"
                    textAnchor="middle"
                  >
                    {m}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* Broker Network Health */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-text-dark">
              Broker Network Health
            </h2>
            <div className="relative">
              <select className="appearance-none bg-white border border-gray-200 rounded-xl pl-3 pr-8 py-1.5 text-xs font-medium text-text-dark outline-none cursor-pointer">
                <option>This Quarter</option>
                <option>This Month</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-text-dark absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Radar SVG */}
            <div className="flex-1 flex flex-col items-center">
              <span className="px-3 py-1 rounded-full bg-[#4f6bf5] text-white text-[11px] font-semibold mb-1">
                95% Compliance
              </span>
              <svg viewBox="0 0 200 185" className="w-full max-w-[190px]">
                {/* Outer Hexagon */}
                <polygon
                  points="100,20 165,55 165,125 100,160 35,125 35,55"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="1"
                />
                <polygon
                  points="100,45 142,68 142,112 100,135 58,112 58,68"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="1"
                />
                {/* Filled Data Polygon */}
                <polygon
                  points="100,28 158,60 150,120 100,145 45,118 42,62"
                  fill="#4f6bf5"
                  fillOpacity="0.18"
                  stroke="#4f6bf5"
                  strokeWidth="2"
                />
                <text x="100" y="13" textAnchor="middle" fontSize="9" fill="#6A7081">
                  Approval
                </text>
                <text x="172" y="55" fontSize="9" fill="#6A7081">
                  Compliance
                </text>
                <text x="170" y="130" fontSize="9" fill="#6A7081">
                  Response
                </text>
                <text x="100" y="176" textAnchor="middle" fontSize="9" fill="#6A7081">
                  Conversion
                </text>
                <text x="2" y="130" fontSize="9" fill="#6A7081">
                  Settlement
                </text>
                <text x="8" y="55" fontSize="9" fill="#6A7081">
                  Rating
                </text>
              </svg>
            </div>

            {/* Right Metrics */}
            <div className="space-y-4 border-l border-gray-100 pl-4 shrink-0">
              <div>
                <p className="text-[11px] text-text-primary">Top 10% brokers</p>
                <p className="text-lg font-bold text-text-dark">91%</p>
              </div>
              <div>
                <p className="text-[11px] text-text-primary">Platform avg</p>
                <p className="text-lg font-bold text-text-dark">69%</p>
              </div>
              <div>
                <p className="text-[11px] text-text-primary">Avg response</p>
                <p className="text-lg font-bold text-text-dark">3.2 h</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Applications by Stage (5 cols) + Brokers by Status (3 cols) + Commission Summary (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Applications by Stage */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-text-dark">
              Applications by Stage
            </h2>
            <Link
              href="/dashboard/applications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-[#f8f9fa] rounded-2xl p-4 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-medium text-text-primary">
                All Applications
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-xs font-medium text-text-dark">
                This Month
              </span>
            </div>

            <div className="grid grid-cols-6 gap-2 items-end h-44 pt-6">
              {STAGE_BARS.map((bar) => {
                const heightPct = Math.round((bar.value / bar.max) * 100);
                return (
                  <div
                    key={bar.label}
                    className="flex flex-col items-center h-full justify-end gap-1.5"
                  >
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold text-white ${bar.color}`}
                    >
                      {bar.value}
                    </span>
                    <div
                      className={`w-full max-w-[36px] rounded-t-lg ${bar.color}`}
                      style={{ height: `${Math.max(heightPct, 12)}%` }}
                    />
                    <span className="text-[10px] text-text-primary font-medium truncate w-full text-center">
                      {bar.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Brokers by Status */}
        <div className="xl:col-span-3 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs flex flex-col justify-between">
          <h2 className="text-lg font-bold text-text-dark mb-4">
            Brokers by Status
          </h2>

          <div className="flex justify-center my-2">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="4"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#65cc70"
                  strokeWidth="4"
                  strokeDasharray="76 100"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#f5aa5c"
                  strokeWidth="4"
                  strokeDasharray="6 100"
                  strokeDashoffset="-76"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="4"
                  strokeDasharray="6 100"
                  strokeDashoffset="-82"
                />
              </svg>
              <div className="absolute text-center">
                <p className="text-2xl font-bold text-text-dark leading-none">
                  145
                </p>
                <p className="text-[10px] text-text-primary mt-1">
                  Total brokers
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs mt-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-text-primary">
                <span className="w-2 h-2 rounded-full bg-[#65cc70]" /> Approved
              </span>
              <span className="font-bold text-text-dark">128</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-text-primary">
                <span className="w-2 h-2 rounded-full bg-[#f5aa5c]" /> Pending
              </span>
              <span className="font-bold text-text-dark">4</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-text-primary">
                <span className="w-2 h-2 rounded-full bg-[#ef4444]" /> Suspended
              </span>
              <span className="font-bold text-text-dark">3</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-text-primary">
                <span className="w-2 h-2 rounded-full bg-gray-400" /> Locked ·
                Rejected
              </span>
              <span className="font-bold text-text-dark">1 · 9</span>
            </div>
          </div>
        </div>

        {/* Commission Summary */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-text-dark">
              Commission Summary
            </h2>
            <Link
              href="/dashboard/commissions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>View</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div>
            <p className="text-xs text-text-primary">Total this month</p>
            <p className="text-2xl font-bold text-text-dark mt-0.5">$267,250</p>
          </div>

          <div className="space-y-4 my-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-text-dark">
                  Pending claims
                </span>
                <span className="font-bold text-text-dark">$48,250</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#f5aa5c] rounded-full w-[25%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-text-dark">Approved</span>
                <span className="font-bold text-text-dark">$32,600</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#4f6bf5] rounded-full w-[18%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-text-dark">Paid</span>
                <span className="font-bold text-text-dark">$186,400</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#22c55e] rounded-full w-[72%]" />
              </div>
            </div>
          </div>

          <div className="bg-[#f8f9fa] rounded-xl px-4 py-2.5 text-xs font-medium text-text-primary">
            6 claims waiting for review
          </div>
        </div>
      </div>

      {/* Row 4: Needs Attention + Top Brokers + Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Needs Attention */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-text-dark">
              Needs Attention
            </h2>
            <Link
              href="/dashboard/broker-reviews"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {NEEDS_ATTENTION.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-[#f8f9fa] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-text-dark truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-text-primary truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Top Brokers */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-text-dark">Top Brokers</h2>
            <span className="px-2.5 py-1 rounded-lg bg-[#f8f9fa] border border-gray-200 text-xs font-medium text-text-dark">
              This Month
            </span>
          </div>

          <div className="space-y-3">
            {TOP_BROKERS.map((b) => (
              <div
                key={b.rank}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-[#f8f9fa]/70"
              >
                <span className="text-xs font-bold text-text-primary w-5">
                  {b.rank}
                </span>
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${b.avatarBg}`}
                >
                  {b.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-text-dark truncate">
                    {b.name}
                  </p>
                  <p className="text-xs text-text-primary truncate">{b.meta}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-text-dark">
              Recent Activity
            </h2>
            <Link
              href="/dashboard/audit-log"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {RECENT_ACTIVITY.map((act) => {
              const Icon = act.icon;
              return (
                <div
                  key={act.title}
                  className="flex items-center gap-3 p-2 rounded-xl"
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${act.iconBg}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-text-dark truncate">
                      {act.title}
                    </p>
                    <p className="text-xs text-text-primary truncate">
                      {act.meta}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 5: Recent Broker Applications (8 cols) + Applications by Lender (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Broker Applications */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-text-dark">
              Recent Broker Applications
            </h2>
            <Link
              href="/dashboard/broker-reviews"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>Review Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-gray-100 text-xs font-medium text-text-primary">
                  <th className="py-3 pr-3">Broker</th>
                  <th className="py-3 px-3">Submitted</th>
                  <th className="py-3 px-3">Documents</th>
                  <th className="py-3 px-3">Payment</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 text-right" />
                </tr>
              </thead>
              <tbody>
                {RECENT_APPLICATIONS.map((row) => (
                  <tr
                    key={row.email}
                    className="border-b last:border-b-0 border-gray-100/80"
                  >
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${row.avatarBg}`}
                        >
                          {row.initials}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-text-dark leading-tight">
                            {row.name}
                          </p>
                          <p className="text-xs text-text-primary">
                            {row.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-xs font-medium text-text-dark whitespace-nowrap">
                      {row.submitted}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${row.docsCls}`}
                      >
                        {row.docs}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${row.paymentCls}`}
                      >
                        {row.payment}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold ${row.statusCls}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                      <Link
                        href="/dashboard/broker-reviews"
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        {row.action}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Applications by Lender */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-text-dark">
              Applications by Lender
            </h2>
            <span className="px-2.5 py-1 rounded-lg bg-[#f8f9fa] border border-gray-200 text-xs font-medium text-text-dark">
              Month
            </span>
          </div>

          <div className="space-y-4">
            {LENDER_APPS.map((lender) => (
              <div key={lender.name}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-text-dark">
                    {lender.name}
                  </span>
                  <span className="font-bold text-text-dark">
                    {lender.count}
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${lender.color}`}
                    style={{ width: `${lender.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
