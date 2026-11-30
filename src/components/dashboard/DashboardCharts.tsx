"use client";

import React, { useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { MessageSquare, Users, Package, TrendingUp } from "lucide-react";

interface ChartsProps {
  inquiryAnalytics?: { _id: string; inquiries: number; proposals: number }[];
  vendorGrowth?: { _id: string; vendors: number }[];
  productDistribution?: { name: string; count: number; color: string }[];
  isLoading?: boolean;
}

export default function DashboardCharts({
  inquiryAnalytics = [],
  vendorGrowth = [],
  productDistribution = [],
  isLoading,
}: ChartsProps) {
  const [inquiryView, setInquiryView] = useState<"both" | "inquiries" | "proposals">("both");

  // Fallback for visual rendering if no data exists yet
  const inquiryData = inquiryAnalytics.length > 0
    ? inquiryAnalytics.map((item) => ({
        date: item._id,
        Inquiries: item.inquiries,
        Proposals: item.proposals,
      }))
    : [
        { date: "Current", Inquiries: 0, Proposals: 0 },
      ];

  const vendorData = vendorGrowth.length > 0
    ? vendorGrowth.map((item) => ({
        month: item._id,
        Vendors: item.vendors,
      }))
    : [
        { month: "Current", Vendors: 0 },
      ];

  const pieData = productDistribution.length > 0 && productDistribution.some((p) => p.count > 0)
    ? productDistribution
    : [
        { name: "Published", count: 0, color: "#10B981" },
        { name: "Draft", count: 0, color: "#6B7280" },
        { name: "Pending", count: 0, color: "#F59E0B" },
        { name: "Rejected", count: 0, color: "#EF4444" },
      ];

  const totalProductsInChart = pieData.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* ── 1. INQUIRY ANALYTICS (2 Cols) ── */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200/90 p-5 shadow-xs flex flex-col justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#eb1c24]" />
              <h3 className="font-extrabold text-gray-900 text-base">
                Inquiry & RFQ Activity Analytics
              </h3>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Trends of buyer inquiries vs vendor quote proposals submitted
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-lg text-xs font-semibold">
            <button
              onClick={() => setInquiryView("both")}
              className={`px-3 py-1 rounded-md transition ${
                inquiryView === "both"
                  ? "bg-white text-gray-900 shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setInquiryView("inquiries")}
              className={`px-3 py-1 rounded-md transition ${
                inquiryView === "inquiries"
                  ? "bg-white text-[#eb1c24] shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Inquiries
            </button>
            <button
              onClick={() => setInquiryView("proposals")}
              className={`px-3 py-1 rounded-md transition ${
                inquiryView === "proposals"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Proposals
            </button>
          </div>
        </div>

        <div className="h-72 w-full">
          {isLoading ? (
            <div className="h-full w-full flex items-center justify-center bg-gray-50/50 rounded-lg animate-pulse text-xs text-gray-400">
              Loading Inquiry Trends...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={inquiryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorInquiries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#eb1c24" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#eb1c24" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorProposals" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="date" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    fontSize: "12px",
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
                {(inquiryView === "both" || inquiryView === "inquiries") && (
                  <Area
                    type="monotone"
                    dataKey="Inquiries"
                    stroke="#eb1c24"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorInquiries)"
                  />
                )}
                {(inquiryView === "both" || inquiryView === "proposals") && (
                  <Area
                    type="monotone"
                    dataKey="Proposals"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorProposals)"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── 2. PRODUCT STATUS DISTRIBUTION (1 Col) ── */}
      <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-gray-900 text-base">
              Product Catalog Distribution
            </h3>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Breakdown by publishing status across platform
          </p>
        </div>

        <div className="h-60 w-full relative flex items-center justify-center my-2">
          {isLoading ? (
            <div className="h-full w-full flex items-center justify-center bg-gray-50/50 rounded-lg animate-pulse text-xs text-gray-400">
              Loading Product Status...
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="count"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      borderRadius: "8px",
                      border: "1px solid #e5e7eb",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-gray-900">
                  {totalProductsInChart}
                </span>
                <span className="text-[10px] uppercase font-bold text-gray-400">
                  Total Items
                </span>
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 text-xs">
          {pieData.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-gray-600 truncate">{item.name}:</span>
              <span className="font-bold text-gray-900">{item.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── 3. VENDOR REGISTRATION GROWTH (Full Row / Additional Analytics) ── */}
      <div className="lg:col-span-3 bg-white rounded-xl border border-gray-200/90 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              <h3 className="font-extrabold text-gray-900 text-base">
                Vendor & Supplier Registration Growth
              </h3>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Monthly acquisition of new enterprise suppliers and manufacturers
            </p>
          </div>
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200 flex items-center gap-1">
            <TrendingUp size={13} /> Supplier Network Growth
          </span>
        </div>

        <div className="h-56 w-full">
          {isLoading ? (
            <div className="h-full w-full flex items-center justify-center bg-gray-50/50 rounded-lg animate-pulse text-xs text-gray-400">
              Loading Supplier Growth...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vendorData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="Vendors" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
