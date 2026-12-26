"use client";

import React from "react";
import {
  Package,
  CheckCircle2,
  Clock,
  FileText,
  Users,
  ShieldCheck,
  UserCheck,
  MessageSquare,
  Sparkles,
  Inbox,
  Send,
  AlertTriangle,
} from "lucide-react";

interface StatsProps {
  products?: {
    total: number;
    published: number;
    pending: number;
    draft: number;
    rejected: number;
  };
  vendors?: {
    total: number;
    active: number;
    totalTiers?: number;
    activeTiers?: number;
  };
  buyers?: {
    total: number;
  };
  inquiries?: {
    total: number;
    new: number;
    pending: number;
    responded: number;
  };
  isLoading?: boolean;
}

export default function MarketplaceStatsCards({
  products,
  vendors,
  buyers,
  inquiries,
  isLoading,
}: StatsProps) {
  // 1. PRODUCT STATS
  // const productCards = [
  //   {
  //     title: "Total Products",
  //     value: products?.total ?? 0,
  //     icon: <Package className="w-5 h-5 text-blue-600" />,
  //     bg: "bg-blue-50 text-blue-700 border-blue-200",
  //     description: "All products listed on platform",
  //   },
  //   {
  //     title: "Published Products",
  //     value: products?.published ?? 0,
  //     icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
  //     bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
  //     description: "Active in public sourcing catalog",
  //   },
  //   {
  //     title: "Pending Approval",
  //     value: products?.pending ?? 0,
  //     icon: <Clock className="w-5 h-5 text-amber-600" />,
  //     bg: "bg-amber-50 text-amber-700 border-amber-200",
  //     description: "Awaiting moderator review",
  //   },
  //   {
  //     title: "Draft Products",
  //     value: products?.draft ?? 0,
  //     icon: <FileText className="w-5 h-5 text-slate-600" />,
  //     bg: "bg-slate-50 text-slate-700 border-slate-200",
  //     description: "Incomplete / draft vendor items",
  //   },
  // ];

  // 2. VENDOR STATS
  const vendorCards = [
    {
      title: "Total Vendors",
      value: vendors?.total ?? 0,
      icon: <Users className="w-5 h-5 text-indigo-600" />,
      bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
      description: "Registered supplier accounts",
    },
    {
      title: "Active Shops",
      value: vendors?.active ?? 0,
      icon: <ShieldCheck className="w-5 h-5 text-teal-600" />,
      bg: "bg-teal-50 text-teal-700 border-teal-200",
      description: "Active onboarded vendor stores",
    },
    {
      title: "Active Tiers",
      value: vendors?.activeTiers ?? 3,
      icon: <Sparkles className="w-5 h-5 text-amber-600" />,
      bg: "bg-amber-50 text-amber-700 border-amber-200",
      description: "Monetized lifetime tiers",
    },
  ];

  // 3. BUYER STATS
  const buyerCards = [
    {
      title: "Total Buyers",
      value: buyers?.total ?? 0,
      icon: <UserCheck className="w-5 h-5 text-purple-600" />,
      bg: "bg-purple-50 text-purple-700 border-purple-200",
      description: "Corporate & wholesale buyers",
    },
  ];

  // 4. INQUIRY STATS
  const inquiryCards = [
    {
      title: "Total Inquiries",
      value: inquiries?.total ?? 0,
      icon: <MessageSquare className="w-5 h-5 text-cyan-600" />,
      bg: "bg-cyan-50 text-cyan-700 border-cyan-200",
      description: "Total buyer RFQs & inquiries",
    },
    {
      title: "New Inquiries",
      value: inquiries?.new ?? 0,
      icon: <Sparkles className="w-5 h-5 text-rose-600" />,
      bg: "bg-rose-50 text-rose-700 border-rose-200",
      description: "Fresh inquiries with no quotes",
    },
    // {
    //   title: "Pending Inquiries",
    //   value: inquiries?.pending ?? 0,
    //   icon: <Inbox className="w-5 h-5 text-orange-600" />,
    //   bg: "bg-orange-50 text-orange-700 border-orange-200",
    //   description: "In negotiation or open discussion",
    // },
    // {
    //   title: "Responded Inquiries",
    //   value: inquiries?.responded ?? 0,
    //   icon: <Send className="w-5 h-5 text-green-600" />,
    //   bg: "bg-green-50 text-green-700 border-green-200",
    //   description: "Quotes sent or deal concluded",
    // },
  ];

  return (
    <div className="space-y-6">
      {/* ── Product Statistics ── */}
      {/* <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-blue-600" />
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Product Sourcing Statistics
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {productCards.map((card, i) => (
            <StatCard key={i} card={card} isLoading={isLoading} />
          ))}
        </div>
      </div> */}

      {/* ── Vendor & Buyer Statistics ── */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Vendor Stats (3 columns) */}
        <div className="lg:col-span-3 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-600" />
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Vendor & Supplier Statistics
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {vendorCards.map((card, i) => (
              <StatCard key={i} card={card} isLoading={isLoading} />
            ))}
          </div>
        </div>

        {/* Buyer Stats (1 column) */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-purple-600" />
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Buyer Community
            </h3>
          </div>
          <div>
            {buyerCards.map((card, i) => (
              <StatCard key={i} card={card} isLoading={isLoading} />
            ))}
          </div>
        </div>
      </div>

      {/* ── Inquiry Statistics ── */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-cyan-600" />
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Inquiry & RFQ Operations
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {inquiryCards.map((card, i) => (
            <StatCard key={i} card={card} isLoading={isLoading} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  card,
  isLoading,
}: {
  card: {
    title: string;
    value: number;
    icon: React.ReactNode;
    bg: string;
    description: string;
  };
  isLoading?: boolean;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200/90 p-4.5 shadow-xs hover:shadow-md transition-shadow duration-200 flex flex-col justify-between space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-600">{card.title}</span>
        <div className={`p-2 rounded-lg border ${card.bg}`}>{card.icon}</div>
      </div>

      <div>
        {isLoading ? (
          <div className="h-8 w-20 bg-gray-100 rounded animate-pulse my-1" />
        ) : (
          <div className="text-2xl font-black text-gray-900 tracking-tight">
            {Number(card.value).toLocaleString()}
          </div>
        )}
        <p className="text-[11px] text-gray-400 font-medium truncate mt-0.5">
          {card.description}
        </p>
      </div>
    </div>
  );
}
