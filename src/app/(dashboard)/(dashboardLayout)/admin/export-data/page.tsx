"use client";

import React, { useState, useMemo } from "react";
import { FileSpreadsheet, FileText, Search, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { useGetAllUsersQuery } from "@/redux/featured/user/userApi";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";

export default function ExportDataPage() {
  const [activeTab, setActiveTab] = useState<"all" | "vendor" | "buyer">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const {
    data: rawUsers = [],
    isLoading,
    isFetching,
    refetch,
  } = useGetAllUsersQuery(
    activeTab === "all" ? {} : { role: activeTab }
  );

  const { data: allShops = [] } = useGetAllShopsQuery();

  const shopByVendorId = useMemo(() => {
    const map: Record<string, { name?: string; category?: string }> = {};
    if (Array.isArray(allShops)) {
      for (const s of allShops) {
        const vId = typeof s.vendorId === "object" ? s.vendorId?._id : s.vendorId;
        const sName = s.basicInfo?.name || s.name;
        const sCat =
          (typeof s.category === "object" ? s.category?.name : s.category) ||
          s.basicInfo?.category ||
          s.businessCategory;
        if (vId) {
          map[String(vId)] = { name: sName, category: sCat };
        }
      }
    }
    return map;
  }, [allShops]);

  const users = useMemo<Record<string, any>[]>(() => {
    return (Array.isArray(rawUsers) ? rawUsers : [])
      .filter((u: any) => u.role !== "sr")
      .map((u: any, i: number) => ({
        SL: i + 1,
        Name: u.name || "N/A",
        Email: u.email || "N/A",
        "Contact No": u.contactNo || "N/A",
        Role:
          u.role === "vendor"
            ? "Vendor / Merchant"
            : u.role === "buyer"
            ? "Buyer"
            : u.role || "User",
        "Company / Store":
          u.companyName || shopByVendorId[String(u._id)]?.name || "N/A",
        Category:
          u.buyerCategory ||
          u.primaryCategory ||
          u.category ||
          u.businessCategory ||
          shopByVendorId[String(u._id)]?.category ||
          "N/A",
        "Account Status": u.status || "active",
        "Registered Date": u.createdAt
          ? new Date(u.createdAt).toLocaleDateString()
          : "N/A",
      }));
  }, [rawUsers, shopByVendorId]);

  // Download CSV / Excel
  const downloadCSV = () => {
    if (users.length === 0) {
      toast.error("No data available to export");
      return;
    }

    const headers = Object.keys(users[0]);
    const csvRows = [];
    csvRows.push(headers.join(","));

    for (const row of users) {
      const values = headers.map((header) => {
        const val = ("" + (row[header] || "")).replace(/"/g, '""');
        return `"${val}"`;
      });
      csvRows.push(values.join(","));
    }

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `RongMaya_${activeTab.toUpperCase()}_Users_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    toast.success("Excel / CSV file downloaded successfully!");
  };

  // Download Word / Printable Document
  const downloadWordHTML = () => {
    if (users.length === 0) return;

    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><title>User Data Export</title>
      <style>
        body { font-family: Arial, sans-serif; font-size: 11pt; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #f2f2f2; font-weight: bold; }
      </style>
      </head>
      <body>
        <h2>RongMaya B2B Marketplace - ${activeTab.toUpperCase()} Data Report</h2>
        <p>Export Date: ${new Date().toLocaleDateString()}</p>
        <table>
          <thead>
            <tr>${Object.keys(users[0]).map((k) => `<th>${k}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${users
              .map(
                (u) =>
                  `<tr>${Object.values(u)
                    .map((v) => `<td>${v}</td>`)
                    .join("")}</tr>`
              )
              .join("")}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(["\ufeff" + htmlContent], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `RongMaya_${activeTab.toUpperCase()}_Report_${new Date().toISOString().split("T")[0]}.doc`;
    a.click();
    toast.success("Word document generated & downloaded!");
  };

  const filteredUsers = users.filter((u) =>
    JSON.stringify(u).toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Super Admin: Buyer & Seller Data Export Hub
          </h1>
          <p className="text-sm text-gray-500">
            Export complete buyer and vendor profiles with categories in Excel (CSV) or Microsoft Word format.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={downloadCSV}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold shadow-sm transition"
          >
            <FileSpreadsheet size={16} />
            <span>Download Excel / CSV</span>
          </button>
          <button
            onClick={downloadWordHTML}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm transition"
          >
            <FileText size={16} />
            <span>Download Word File</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === "all" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
            }`}
          >
            All Users
          </button>
          <button
            onClick={() => setActiveTab("vendor")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === "vendor" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Vendors / Merchants
          </button>
          <button
            onClick={() => setActiveTab("buyer")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === "buyer" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
            }`}
          >
            B2B Buyers
          </button>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            title="Refresh"
            className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-white transition disabled:opacity-50"
          >
            <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Search */}
        <div className="relative w-64">
          <Search size={15} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search records..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b text-gray-600 uppercase font-semibold">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Name</th>
                <th className="p-3">Role</th>
                <th className="p-3">Company / Store</th>
                <th className="p-3">Category</th>
                <th className="p-3">Contact No</th>
                <th className="p-3">Email</th>
                <th className="p-3">Status</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y text-gray-700">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-gray-500">
                    Loading user data...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-gray-500">
                    No records found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u, i) => (
                <tr key={i} className="hover:bg-gray-50 transition">
                  <td className="p-3 font-semibold">{u.SL || i + 1}</td>
                  <td className="p-3 font-bold text-gray-900">{u.Name}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.Role?.includes("Vendor")
                          ? "bg-purple-100 text-purple-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {u.Role}
                    </span>
                  </td>
                  <td className="p-3">{u["Company / Store"]}</td>
                  <td className="p-3 font-medium text-gray-900">{u.Category}</td>
                  <td className="p-3 font-mono">{u["Contact No"]}</td>
                  <td className="p-3">{u.Email}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-semibold">
                      {u["Account Status"]}
                    </span>
                  </td>
                  <td className="p-3 text-gray-500">{u["Registered Date"]}</td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
