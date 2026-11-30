"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MessageSquare,
  Users,
  Package,
  ChevronRight,
  ShieldCheck,
  Clock,
  Building2,
  Calendar,
  Store,
} from "lucide-react";

interface RecentActivitiesProps {
  recentInquiries?: {
    id: string;
    buyerName: string;
    productName: string;
    vendorName: string;
    inquiryDate: string;
    status: string;
    quantity: string;
  }[];
  recentVendors?: {
    id: string;
    vendorName: string;
    companyName: string;
    registrationDate: string;
    status: string;
    tier: string;
  }[];
  recentProducts?: {
    id: string;
    productName: string;
    vendorName: string;
    category: string;
    createdDate: string;
    productStatus: string;
    moq: number;
    featuredImg: string;
  }[];
  isLoading?: boolean;
}

export default function RecentActivitiesTables({
  recentInquiries = [],
  recentVendors = [],
  recentProducts = [],
  isLoading,
}: RecentActivitiesProps) {
  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-3">
        <div>
          <h2 className="text-lg font-black text-gray-900 tracking-tight">
            Recent Marketplace Activity
          </h2>
          <p className="text-xs text-gray-500">
            Real-time feed of recent buyer inquiries, supplier onboardings, and listed products
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── 1. RECENT PRODUCT INQUIRIES ── */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs flex flex-col justify-between overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-red-50 text-[#eb1c24]">
                <MessageSquare size={16} />
              </div>
              <h3 className="font-bold text-sm text-gray-900">
                Recent Product Inquiries
              </h3>
            </div>
            <Link
              href="/inquiries"
              className="text-xs text-[#eb1c24] hover:underline font-semibold flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-gray-100 flex-1">
            {isLoading ? (
              <div className="p-6 text-center text-xs text-gray-400">Loading inquiries...</div>
            ) : recentInquiries.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400">No recent inquiries</div>
            ) : (
              recentInquiries.map((inq) => (
                <div key={inq.id} className="p-3.5 hover:bg-gray-50/80 transition space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-gray-900 line-clamp-1">
                      {inq.productName}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                        inq.status === "New"
                          ? "bg-rose-50 text-rose-600 border border-rose-200"
                          : inq.status === "In Discussion"
                          ? "bg-amber-50 text-amber-600 border border-amber-200"
                          : "bg-emerald-50 text-emerald-600 border border-emerald-200"
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>

                  <div className="text-[11px] text-gray-500 flex items-center justify-between">
                    <span>
                      Buyer: <strong className="text-gray-700">{inq.buyerName}</strong>
                    </span>
                    <span>Qty: <strong>{inq.quantity}</strong></span>
                  </div>

                  <div className="text-[10px] text-gray-400 flex items-center justify-between pt-0.5">
                    <span className="truncate max-w-[140px]">
                      Vendor: <span className="text-gray-600">{inq.vendorName}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={10} /> {formatDate(inq.inquiryDate)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── 2. RECENT VENDOR REGISTRATIONS ── */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs flex flex-col justify-between overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                <Building2 size={16} />
              </div>
              <h3 className="font-bold text-sm text-gray-900">
                Recent Vendor Registrations
              </h3>
            </div>
            <Link
              href="/all-vendors"
              className="text-xs text-indigo-600 hover:underline font-semibold flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-gray-100 flex-1">
            {isLoading ? (
              <div className="p-6 text-center text-xs text-gray-400">Loading vendors...</div>
            ) : recentVendors.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400">No recent vendors</div>
            ) : (
              recentVendors.map((vendor) => (
                <div key={vendor.id} className="p-3.5 hover:bg-gray-50/80 transition space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-gray-900 line-clamp-1">
                      {vendor.companyName}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 flex items-center gap-0.5 ${
                        vendor.status === "active" || vendor.status === "Active"
                          ? "bg-teal-50 text-teal-600 border border-teal-200"
                          : "bg-slate-50 text-slate-600 border border-slate-200"
                      }`}
                    >
                      <Store size={11} />
                      {vendor.status || "Active"}
                    </span>
                  </div>

                  <div className="text-[11px] text-gray-500">
                    Contact: <strong className="text-gray-700">{vendor.vendorName}</strong>
                  </div>

                  <div className="text-[10px] text-gray-400 flex items-center justify-between pt-0.5">
                    <span className="uppercase font-semibold tracking-wider text-indigo-600 bg-indigo-50/60 px-1.5 py-0.2 rounded text-[9px]">
                      {vendor.tier} Tier
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={10} /> {formatDate(vendor.registrationDate)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── 3. RECENTLY ADDED PRODUCTS ── */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs flex flex-col justify-between overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                <Package size={16} />
              </div>
              <h3 className="font-bold text-sm text-gray-900">
                Recently Added Products
              </h3>
            </div>
            <Link
              href="/all-products"
              className="text-xs text-emerald-600 hover:underline font-semibold flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-gray-100 flex-1">
            {isLoading ? (
              <div className="p-6 text-center text-xs text-gray-400">Loading products...</div>
            ) : recentProducts.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400">No recent products</div>
            ) : (
              recentProducts.map((prod) => (
                <div key={prod.id} className="p-3 hover:bg-gray-50/80 transition flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-gray-100 border overflow-hidden shrink-0 relative">
                    {prod.featuredImg ? (
                      <Image
                        src={prod.featuredImg}
                        alt={prod.productName}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <Package size={16} />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="text-xs font-bold text-gray-900 truncate">
                        {prod.productName}
                      </h4>
                      <span
                        className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded shrink-0 ${
                          prod.productStatus === "publish"
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {prod.productStatus}
                      </span>
                    </div>

                    <div className="text-[11px] text-gray-500 truncate">
                      {prod.vendorName} • <span className="text-gray-400">{prod.category}</span>
                    </div>

                    <div className="text-[10px] text-gray-400 flex items-center justify-between">
                      <span>MOQ: {prod.moq}</span>
                      <span>{formatDate(prod.createdDate)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
