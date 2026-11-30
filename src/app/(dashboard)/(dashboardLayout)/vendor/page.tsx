"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Store,
  Package,
  ShoppingCart,
  Award,
  Download,
  MessageSquare,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  Clock,
  CheckCircle,
} from "lucide-react";

export default function VendorDashboardPage() {
  const [shop, setShop] = useState<any>({
    name: "New Merchant Shop",
    tier: "silver",
    productCount: 0,
    maxProducts: 10,
    balance: 0,
    totalOrders: 0,
  });

  const [rfqs, setRfqs] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner / Shop Overview */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">{shop.name}</span>
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase ${
                shop.tier === "platinum"
                  ? "bg-purple-500 text-white"
                  : shop.tier === "gold"
                  ? "bg-amber-400 text-slate-950"
                  : "bg-gray-300 text-slate-900"
              }`}
            >
              👑 {shop.tier} Merchant
            </span>
          </div>
          <p className="text-xs text-gray-300">
            Welcome to your Vendor Portal. Manage your shop, quote on live buyer RFQs, and download free buyer leads.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/vendor/add-product"
            className="flex items-center gap-2 bg-[#eb1c24] hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition shadow"
          >
            <Package size={16} />
            <span>+ Add New Product</span>
          </Link>
          <Link
            href="/vendor/vendor-shop"
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold transition"
          >
            Shop Settings
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-bold uppercase tracking-wider">Product Capacity</span>
            <Package size={18} className="text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {shop.productCount} / {shop.maxProducts}
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-blue-600 h-1.5 rounded-full"
              style={{ width: `${(shop.productCount / shop.maxProducts) * 100}%` }}
            />
          </div>
          <p className="text-[11px] text-gray-500">
            {shop.maxProducts - shop.productCount} more products can be uploaded
          </p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-bold uppercase tracking-wider">Total Sales Balance</span>
            <TrendingUp size={18} className="text-green-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">৳ {shop.balance.toLocaleString()}</div>
          <p className="text-[11px] text-green-600 font-semibold flex items-center gap-1">
            <CheckCircle size={12} /> Available for withdrawal
          </p>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-bold uppercase tracking-wider">Live RFQ Inquiries</span>
            <MessageSquare size={18} className="text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{rfqs.length} Open Inquiries</div>
          <p className="text-[11px] text-amber-700 font-semibold">
            {shop.tier === "platinum" ? "Full Contact Access" : "Quotation Only"}
          </p>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-bold uppercase tracking-wider">Free Buyer Leads</span>
            <Download size={18} className="text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{leads.length} Available Packages</div>
          <p className="text-[11px] text-purple-600 font-semibold">
            Included in your {shop.tier} plan
          </p>
        </div>
      </div>

      {/* Main Grid: RFQ Feed & Lead PDF Downloads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Live RFQ Inquiries */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200/80 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Live Buyer RFQ Timeline (Inquiries)
              </h2>
              <p className="text-xs text-gray-500">
                Direct requirements posted by wholesale buyers. Submit quotation or contact them directly.
              </p>
            </div>
            <span className="text-xs bg-red-50 text-[#eb1c24] font-bold px-2 py-0.5 rounded border border-red-200">
              Live Feed
            </span>
          </div>

          <div className="space-y-3">
            {rfqs.length === 0 ? (
              <div className="text-center py-12 border border-dashed rounded-xl p-6 text-gray-500 space-y-2 bg-gray-50/30">
                <MessageSquare className="mx-auto text-gray-300" size={32} />
                <p className="text-sm font-semibold text-gray-700">No RFQ Inquiries Found</p>
                <p className="text-xs text-gray-400">When buyers submit new RFQ requirements, they will appear here.</p>
              </div>
            ) : (
              rfqs.map((rfq) => (
                <div
                  key={rfq.id}
                  className="p-4 rounded-xl border border-gray-100 hover:border-gray-200 bg-gray-50/50 space-y-3 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
                        [{rfq.category}]
                      </span>
                      <h3 className="text-sm font-bold text-gray-900 mt-0.5">{rfq.title}</h3>
                      <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                        <span>Buyer: <strong className="text-gray-700">{rfq.buyer}</strong></span>
                        <span>•</span>
                        <span>Location: {rfq.location}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-gray-400">
                          <Clock size={12} /> {rfq.time}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-gray-500 block">Target Budget</span>
                      <span className="text-sm font-extrabold text-blue-600">{rfq.budget}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t text-xs">
                    {shop.tier === "platinum" ? (
                      <div className="text-gray-700 font-mono bg-white px-2.5 py-1 rounded border">
                        📞 Direct Phone: <strong className="text-green-700">{rfq.phone}</strong>
                      </div>
                    ) : (
                      <span className="text-amber-700 italic">
                        🔒 Upgrade to Platinum to reveal direct contact phone
                      </span>
                    )}

                    <button
                      onClick={() => alert(`Opening proposal modal for: ${rfq.title}`)}
                      className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold transition"
                    >
                      Submit Quotation
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right 1 Col: Download Free Buyer Lead Sheets (PDF) */}
        <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-6 space-y-4">
          <div className="border-b pb-3">
            <h2 className="text-base font-bold text-gray-900">
              Free Buyer Leads (PDF)
            </h2>
            <p className="text-xs text-gray-500">
              Verified buyers collected from marketing ads. Download and start cold outreach.
            </p>
          </div>

          <div className="space-y-3">
            {leads.length === 0 ? (
              <div className="text-center py-8 border border-dashed rounded-xl p-4 text-gray-500 space-y-1 bg-slate-50/50">
                <Download className="mx-auto text-gray-300" size={26} />
                <p className="text-xs font-semibold text-gray-700">No Buyer Lead Sheets Available Yet</p>
                <p className="text-[11px] text-gray-400">When admin prepares buyer lead packages, you can download them here.</p>
              </div>
            ) : (
              leads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-3.5 rounded-xl border border-gray-100 bg-slate-50 space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-gray-900">{lead.title}</h4>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Category: {lead.category} • {lead.buyersCount} Verified Buyers
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => alert(`Downloading verified lead sheet: ${lead.title}`)}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
                  >
                    <Download size={14} />
                    <span>Download Lead Sheet (PDF)</span>
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="p-3 rounded-lg bg-blue-50 border border-blue-100 text-[11px] text-blue-800">
            💡 <strong>Note:</strong> New verified buyer lead packages are published every week based on marketing ad campaigns.
          </div>
        </div>
      </div>
    </div>
  );
}
