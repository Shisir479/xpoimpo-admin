"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, RefreshCw } from "lucide-react";
import { useGetB2BDashboardSummaryQuery } from "@/redux/featured/dashboard/dashboardApi";
import MarketplaceStatsCards from "./MarketplaceStatsCards";
import DashboardCharts from "./DashboardCharts";
import RecentActivitiesTables from "./RecentActivitiesTables";

export default function AdminDashboard() {
  const [filter, setFilter] = useState("all");
  const [customRange, setCustomRange] = useState({ start: "", end: "" });
  const [params, setParams] = useState<{ startDate?: string; endDate?: string }>({});

  // Helper to compute date ranges
  const getDateRange = (type: string) => {
    const today = new Date();
    let start: Date, end: Date;

    switch (type) {
      case "all":
        return {};
      case "daily":
        start = end = today;
        break;
      case "weekly":
        start = new Date(today);
        start.setDate(today.getDate() - 7);
        end = today;
        break;
      case "monthly":
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = today;
        break;
      case "yesterday":
        start = new Date(today);
        start.setDate(today.getDate() - 1);
        end = new Date(start);
        break;
      case "yearly":
        start = new Date(today.getFullYear(), 0, 1);
        end = today;
        break;
      default:
        return {};
    }

    return {
      startDate: start.toISOString().split("T")[0],
      endDate: end.toISOString().split("T")[0],
    };
  };

  useEffect(() => {
    if (filter !== "custom") {
      setParams(getDateRange(filter));
    } else if (customRange.start && customRange.end) {
      setParams({ startDate: customRange.start, endDate: customRange.end });
    }
  }, [filter, customRange]);

  const { data, isLoading, isFetching, refetch } = useGetB2BDashboardSummaryQuery(
    params
  );

  return (
    <div className="p-4 sm:p-6 space-y-8 max-w-[1600px] mx-auto">
      {/* ── Top Header & Filter Row ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/90 shadow-xs">
        <div>
          <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
            B2B Multi-Vendor Operations
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Marketplace Overview Dashboard
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Real-time analytics for products, vendors, buyer inquiries, and sourcing operations
          </p>
        </div>

        {/* Date Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {["all", "daily", "yesterday", "weekly", "monthly", "yearly", "custom"].map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? "default" : "outline"}
              className={`capitalize text-xs font-bold ${
                filter === f
                  ? "bg-[#eb1c24] hover:bg-[#c71118] text-white"
                  : "text-gray-700 hover:text-gray-900"
              }`}
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}

          {/* Custom Date Inputs */}
          {filter === "custom" && (
            <div className="flex items-center gap-1.5 text-xs bg-gray-50 p-1 rounded-lg border border-gray-200">
              <input
                type="date"
                className="border border-gray-300 rounded px-2 py-1 text-xs bg-white text-gray-800"
                value={customRange.start}
                onChange={(e) =>
                  setCustomRange((prev) => ({ ...prev, start: e.target.value }))
                }
              />
              <span className="text-gray-400 font-bold">to</span>
              <input
                type="date"
                className="border border-gray-300 rounded px-2 py-1 text-xs bg-white text-gray-800"
                value={customRange.end}
                onChange={(e) =>
                  setCustomRange((prev) => ({ ...prev, end: e.target.value }))
                }
              />
            </div>
          )}

          <Button
            size="sm"
            variant="outline"
            className="text-gray-600 hover:text-gray-900 ml-1"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              size={14}
              className={`${isFetching ? "animate-spin text-[#eb1c24]" : ""}`}
            />
          </Button>
        </div>
      </div>

      {/* ── 1. PRODUCT, VENDOR, BUYER, & INQUIRY STATS CARDS ── */}
      <MarketplaceStatsCards
        products={data?.products}
        vendors={data?.vendors}
        buyers={data?.buyers}
        inquiries={data?.inquiries}
        isLoading={isLoading}
      />

      {/* ── 1.5 ONBOARD VENDOR QTY & VALUE BY TIER ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Onboard Vendor Qty (By Tier)
            </h3>
            <span className="text-xs font-bold text-gray-900">
              Total: {data?.vendors?.total || 0}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <div className="text-[11px] font-bold text-gray-500 uppercase">Silver</div>
              <div className="text-xl font-black text-gray-900 mt-1">
                {data?.vendors?.tierQty?.silver || 0}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
              <div className="text-[11px] font-bold text-amber-700 uppercase">Gold</div>
              <div className="text-xl font-black text-amber-900 mt-1">
                {data?.vendors?.tierQty?.gold || 0}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
              <div className="text-[11px] font-bold text-purple-700 uppercase">Platinum</div>
              <div className="text-xl font-black text-purple-900 mt-1">
                {data?.vendors?.tierQty?.platinum || 0}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Onboard Vendor Value (By Tier)
            </h3>
            <span className="text-xs font-bold text-emerald-700">
              Total: ${" "}
              {(
                (data?.vendors?.tierValue?.silver || 0) +
                (data?.vendors?.tierValue?.gold || 0) +
                (data?.vendors?.tierValue?.platinum || 0)
              ).toLocaleString()}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <div className="text-[11px] font-bold text-gray-500 uppercase">Silver</div>
              <div className="text-xl font-black text-gray-900 mt-1">
                ${Number(data?.vendors?.tierValue?.silver || 0).toLocaleString()}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
              <div className="text-[11px] font-bold text-amber-700 uppercase">Gold</div>
              <div className="text-xl font-black text-amber-900 mt-1">
                ${Number(data?.vendors?.tierValue?.gold || 0).toLocaleString()}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
              <div className="text-[11px] font-bold text-purple-700 uppercase">Platinum</div>
              <div className="text-xl font-black text-purple-900 mt-1">
                ${Number(data?.vendors?.tierValue?.platinum || 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 2. DASHBOARD CHARTS ── */}
      <DashboardCharts
        inquiryAnalytics={data?.charts?.inquiryAnalytics}
        vendorGrowth={data?.charts?.vendorGrowth}
        productDistribution={data?.charts?.productDistribution}
        isLoading={isLoading}
      />

      {/* ── 3. RECENT ACTIVITY LISTS ── */}
      <RecentActivitiesTables
        recentInquiries={data?.recentActivities?.recentInquiries}
        recentVendors={data?.recentActivities?.recentVendors}
        recentProducts={data?.recentActivities?.recentProducts}
        isLoading={isLoading}
      />
    </div>
  );
}
