"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useAppSelector } from "@/redux/hooks";
import {
  MessageSquare,
  Search,
  RefreshCw,
  Trash2,
  Eye,
  X,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminLeadsAndRFQPage() {
  const token = useAppSelector((state: any) => state.auth?.token);
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewingRfq, setViewingRfq] = useState<any>(null);

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";

  const fetchRFQs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/rfq`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const json = await res.json();
      setRfqs(Array.isArray(json?.data) ? json.data : []);
    } catch {
      setRfqs([]);
    } finally {
      setLoading(false);
    }
  }, [baseUrl, token]);

  useEffect(() => {
    fetchRFQs();
  }, [fetchRFQs]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this RFQ?")) return;
    try {
      const res = await fetch(`${baseUrl}/rfq/${id}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const json = await res.json();
      if (json.success) {
        toast.success("RFQ deleted!");
        fetchRFQs();
      } else {
        toast.error(json.message || "Failed to delete RFQ");
      }
    } catch {
      toast.error("Error deleting RFQ");
    }
  };

  const filtered = rfqs.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      r.title?.toLowerCase().includes(q) ||
      r.category?.toLowerCase().includes(q) ||
      r.buyerId?.name?.toLowerCase().includes(q)
    );
  });

  return (
    <main className="p-4 sm:p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
            Buyer Management
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900">
            Buyer Leads & RFQs ({filtered.length})
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            All platform-wide buyer sourcing inquiries, direct product RFQs, and vendor quotations
          </p>
        </div>

        <button
          onClick={fetchRFQs}
          className="p-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 self-start sm:self-auto"
        >
          <RefreshCw size={16} className={loading ? "animate-spin text-[#eb1c24]" : ""} />
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200/90 p-3 shadow-xs flex items-center gap-2">
        <Search size={16} className="text-gray-400 ml-1" />
        <input
          type="text"
          placeholder="Search by RFQ title, category, or buyer name..."
          className="flex-grow bg-transparent outline-none text-xs sm:text-sm placeholder-gray-400"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[800px] w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                <th className="py-3 px-4">RFQ Title</th>
                <th className="py-3 px-4">Buyer</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Quantity</th>
                <th className="py-3 px-4">Quotes</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    Loading RFQs...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    No RFQs found.
                  </td>
                </tr>
              ) : (
                filtered.map((rfq) => {
                  const buyerCountry =
                    rfq.buyerCountry ||
                    rfq.buyerId?.country ||
                    rfq.buyerId?.address?.country ||
                    "";
                  const buyerFlag =
                    rfq.buyerCountryFlag ||
                    rfq.buyerId?.countryFlag ||
                    (rfq.buyerCountryCode || rfq.buyerId?.countryCode
                      ? `https://flagcdn.com/w40/${String(
                          rfq.buyerCountryCode || rfq.buyerId?.countryCode
                        ).toLowerCase()}.png`
                      : "");

                  return (
                  <tr key={rfq._id} className="hover:bg-gray-50/70 transition">
                    <td className="py-3 px-4 font-bold text-gray-900 max-w-[260px]">
                      <div className="flex items-center gap-2.5">
                        {rfq.images?.[0] && (
                          <img
                            src={rfq.images[0]}
                            alt={rfq.title}
                            className="w-9 h-9 rounded-lg object-cover border border-gray-200 shrink-0"
                          />
                        )}
                        <span className="truncate">{rfq.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-800 flex items-center gap-1.5">
                        <span>{rfq.buyerId?.name || "Buyer"}</span>
                        {buyerCountry && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-gray-100 text-[10px] font-bold text-gray-700">
                            {buyerFlag && (
                              <img
                                src={buyerFlag}
                                alt={buyerCountry}
                                className="w-3.5 h-2.5 object-cover rounded-[1px]"
                              />
                            )}
                            <span>{buyerCountry}</span>
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        {rfq.buyerId?.contactNo || rfq.buyerId?.email || ""}
                      </div>
                    </td>
                    <td className="py-3 px-4">{rfq.category}</td>
                    <td className="py-3 px-4 font-semibold">
                      {rfq.quantity} {rfq.unit || "Piece"}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                        {rfq.proposalsCount || rfq.proposals?.length || 0} Quotes
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      {rfq.createdAt
                        ? new Date(rfq.createdAt).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => setViewingRfq(rfq)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg font-bold"
                      >
                        <Eye size={12} /> View
                      </button>
                      <button
                        onClick={() => handleDelete(rfq._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-bold"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {viewingRfq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900">{viewingRfq.title}</h2>
              <button
                onClick={() => setViewingRfq(null)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>
            <div className="text-xs space-y-2 text-gray-700">
              <p className="flex items-center flex-wrap gap-2">
                <strong>Buyer:</strong> {viewingRfq.buyerId?.name} ({viewingRfq.buyerId?.contactNo || viewingRfq.buyerId?.email})
                {(viewingRfq.buyerCountry || viewingRfq.buyerId?.country) && (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gray-100 text-[11px] font-bold text-gray-800">
                    {(viewingRfq.buyerCountryFlag || viewingRfq.buyerId?.countryFlag) && (
                      <img
                        src={viewingRfq.buyerCountryFlag || viewingRfq.buyerId?.countryFlag}
                        alt={viewingRfq.buyerCountry || viewingRfq.buyerId?.country}
                        className="w-4 h-2.5 object-cover rounded-[1px]"
                      />
                    )}
                    <span>{viewingRfq.buyerCountry || viewingRfq.buyerId?.country}</span>
                  </span>
                )}
              </p>
              <p><strong>Delivery Location:</strong> {viewingRfq.deliveryLocation || "N/A"}</p>
              <p><strong>Quantity:</strong> {viewingRfq.quantity} {viewingRfq.unit}</p>
              <p><strong>Description:</strong> {viewingRfq.description}</p>
              {Array.isArray(viewingRfq.images) && viewingRfq.images.length > 0 && (
                <div className="pt-2">
                  <strong className="block mb-1.5">Attached Product Images:</strong>
                  <div className="flex flex-wrap gap-2">
                    {viewingRfq.images.map((img: string, idx: number) => (
                      <a
                        key={idx}
                        href={img}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-20 h-20 rounded-xl overflow-hidden border border-gray-200 hover:border-[#eb1c24]"
                      >
                        <img
                          src={img}
                          alt={`RFQ attachment ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="border-t pt-3 space-y-2">
              <h3 className="font-bold text-xs uppercase text-gray-500">
                Vendor Quotations ({viewingRfq.proposals?.length || 0})
              </h3>
              {(viewingRfq.proposals || []).map((p: any, i: number) => (
                <div key={i} className="p-3 bg-gray-50 rounded-xl text-xs flex justify-between">
                  <div>
                    <strong>{p.shopId?.basicInfo?.name || p.vendorId?.name || "Vendor"}</strong>
                    <div className="text-gray-500">MOQ: {p.minimumOrderQuantity} • {p.deliveryTimeDays} Days</div>
                  </div>
                  <div className="font-black text-[#eb1c24]">৳{p.offeredPrice}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
