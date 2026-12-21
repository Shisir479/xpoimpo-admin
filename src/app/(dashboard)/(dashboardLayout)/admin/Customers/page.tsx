"use client";

import React, { useState } from "react";
import { useGetAllUsersQuery } from "@/redux/featured/user/userApi";
import { useAppSelector } from "@/redux/hooks";
import { Users, CheckCircle2, Search, RefreshCw, Ban, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";

export default function BuyersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const token = useAppSelector((state: any) => state.auth?.token);
  const { data: users = [], isLoading, isFetching, refetch } = useGetAllUsersQuery({
    role: "buyer",
    searchTerm: searchTerm,
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";

  const handleToggleBlock = async (user: any) => {
    const nextStatus = user.status === "blocked" ? "active" : "blocked";
    try {
      const res = await fetch(`${baseUrl}/user/update-user/${user._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(`Buyer ${nextStatus === "blocked" ? "deactivated/blocked" : "activated"}!`);
        refetch();
      } else {
        toast.error(json.message || "Failed to update buyer status");
      }
    } catch {
      toast.error("Error updating buyer status");
    }
  };

  const handleDeleteBuyer = async (userId: string) => {
    const result = await Swal.fire({
      title: "Delete this buyer account?",
      text: "This action cannot be undone. The buyer account will be permanently removed.",
      icon: "warning",
      showCancelButton: true,
      reverseButtons: true,
      focusCancel: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(`${baseUrl}/user/${userId}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const json = await res.json();
      if (json.success) {
        Swal.fire({
          title: "Deleted!",
          text: "Buyer account deleted successfully.",
          icon: "success",
        });
        refetch();
      } else {
        toast.error(json.message || "Failed to delete buyer");
      }
    } catch {
      toast.error("Error deleting buyer");
    }
  };

  const totalBuyers = Array.isArray(users) ? users.length : 0;
  const activeBuyers = Array.isArray(users)
    ? users.filter((u: any) => u.status?.toLowerCase() === "active" || !u.status).length
    : 0;

  return (
    <main className="p-4 sm:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
            Buyer Management
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            All B2B Buyers ({totalBuyers})
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Registered corporate buyers, wholesalers, and sourcing representatives
          </p>
        </div>

        <button
          onClick={() => refetch()}
          className="p-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 self-start sm:self-auto"
          title="Refresh Buyers"
        >
          <RefreshCw size={16} className={isFetching ? "animate-spin text-[#eb1c24]" : ""} />
        </button>
      </div>

      {/* Dynamic Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200/90 p-4.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Total Buyers</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600 border border-purple-200">
              <Users size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 mt-2">{totalBuyers}</div>
          <p className="text-[11px] text-gray-400 mt-0.5">All registered buyer accounts</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200/90 p-4.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Active Buyers</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2">{activeBuyers}</div>
          <p className="text-[11px] text-gray-400 mt-0.5">Active sourcing accounts</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-gray-200/90 p-3 shadow-xs flex items-center gap-2">
        <Search size={16} className="text-gray-400 ml-1" />
        <input
          type="text"
          placeholder="Search buyers by name, company, phone or email..."
          className="flex-grow bg-transparent outline-none text-xs sm:text-sm placeholder-gray-400"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Dynamic Buyers Table */}
      <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[700px] w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                <th className="py-3 px-4">Buyer Name</th>
                <th className="py-3 px-4">Company / Category</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Joined Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    Loading buyers...
                  </td>
                </tr>
              ) : Array.isArray(users) && users.length > 0 ? (
                users.map((user: any) => (
                  <tr key={user._id} className="hover:bg-gray-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-red-50 text-[#eb1c24] font-bold flex items-center justify-center uppercase shrink-0">
                          {(user.name || "B").slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">{user.name || "N/A"}</div>
                          <div className="text-[11px] text-gray-400">{user.email || "N/A"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-800">
                        {user.companyName || "Individual Buyer"}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        {user.buyerCategory || "General Wholesale"}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-800">
                      {user.contactNo || "N/A"}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                          user.status === "blocked"
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {user.status || "Active"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleToggleBlock(user)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold ${
                          user.status === "blocked"
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                        }`}
                      >
                        <Ban size={12} />
                        {user.status === "blocked" ? "Activate" : "Deactivate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBuyer(user._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-bold"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    No buyers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
