"use client";

import { useState, useMemo } from "react";
import { Search, ShoppingBag, Eye, Clock, CheckCircle } from "lucide-react";
import { useGetAllOrdersQuery } from "@/redux/featured/order/orderApi";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";

export default function VendorOrdersPage() {
  const currentUser = useAppSelector(selectCurrentUser);
  const { data: allOrdersData, isLoading } = useGetAllOrdersQuery({ page: 1, limit: 1000 });
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const myOrders = useMemo(() => {
    const rawList = allOrdersData?.data || allOrdersData || [];
    if (!Array.isArray(rawList)) return [];

    const vendorId = currentUser?._id || (currentUser as any)?.id;
    if (!vendorId) return [];

    // Filter orders where order products belong to this vendor shop
    return rawList.filter((order: any) => {
      if (order.shopInfo === vendorId || order.shopInfo?._id === vendorId) return true;
      if (order.orderInfo && Array.isArray(order.orderInfo)) {
        return order.orderInfo.some((info: any) =>
          info.products?.some((p: any) => p.shop === vendorId || p.shop?._id === vendorId)
        );
      }
      return false;
    });
  }, [allOrdersData, currentUser]);

  const filteredOrders = myOrders.filter((order: any) => {
    const orderIdMatch = (order._id || "").toLowerCase().includes(searchQuery.toLowerCase());
    const customerMatch = (order.customerInfo?.firstName || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "all" || order.status === activeTab;
    return (orderIdMatch || customerMatch) && matchesTab;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Shop Orders</h1>
          <p className="text-sm text-gray-500">
            View customer orders placed for products in your store.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl text-xs font-semibold">
          {["all", "pending", "processing", "delivered", "cancelled"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg capitalize transition ${
                activeTab === tab
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-64">
          <Search size={15} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by order ID or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#eb1c24]"
          />
        </div>
      </div>

      {/* Orders Table or Empty State */}
      <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="text-center py-12 text-sm text-gray-500">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-16 px-4 space-y-3">
            <div className="w-16 h-16 bg-red-50 text-[#eb1c24] rounded-full flex items-center justify-center mx-auto">
              <ShoppingBag size={32} />
            </div>
            <h3 className="text-base font-bold text-gray-900">No Orders Found</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              When customers place inquiries or orders for your products, details will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b text-gray-600 uppercase font-semibold">
                <tr>
                  <th className="p-3.5">Order ID</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Phone</th>
                  <th className="p-3.5">Total Amount</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-700">
                {filteredOrders.map((order: any, idx: number) => (
                  <tr key={idx} className="hover:bg-gray-50 transition">
                    <td className="p-3.5 font-mono font-bold text-gray-900">
                      #{order._id?.slice(-6)?.toUpperCase()}
                    </td>
                    <td className="p-3.5 font-medium">
                      {order.customerInfo?.firstName} {order.customerInfo?.lastName}
                    </td>
                    <td className="p-3.5 font-mono">{order.customerInfo?.phone || "N/A"}</td>
                    <td className="p-3.5 font-bold text-gray-900">৳ {order.totalAmount || 0}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          order.status === "delivered"
                            ? "bg-green-100 text-green-700"
                            : order.status === "cancelled"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {order.status || "pending"}
                      </span>
                    </td>
                    <td className="p-3.5 text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
