"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Package, Search } from "lucide-react";
import { useGetAllProductsQuery } from "@/redux/featured/products/productsApi";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";

export default function VendorProductsPage() {
  const currentUser = useAppSelector(selectCurrentUser);
  const { data: allProducts, isLoading } = useGetAllProductsQuery({ page: 1, limit: 50000 });

  const [searchQuery, setSearchQuery] = useState("");

  // Filter products belonging to current vendor's shop
  const myProducts = useMemo(() => {
    const rawList = Array.isArray(allProducts)
      ? allProducts
      : (allProducts as { data?: any[] } | undefined)?.data || [];
    if (!Array.isArray(rawList)) return [];

    // Filter by vendor shop or vendor id if present
    const vendorId = currentUser?._id || (currentUser as any)?.id;
    return rawList.filter((p: any) => {
      if (!vendorId) return false;
      return (
        p.shopId === vendorId ||
        p.shopId?._id === vendorId ||
        p.vendorId === vendorId ||
        p.vendor === vendorId
      );
    });
  }, [allProducts, currentUser]);

  const filteredProducts = myProducts.filter((p: any) =>
    (p?.description?.name || p?.name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Shop Products</h1>
          <p className="text-sm text-gray-500">
            Manage your store&apos;s uploaded products, stock quantity, and pricing.
          </p>
        </div>

        <Link
          href="/vendor/add-product"
          className="flex items-center gap-2 bg-[#eb1c24] hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm transition"
        >
          <Plus size={16} />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-72">
          <Search size={16} className="absolute left-3.5 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search your products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#eb1c24]"
          />
        </div>

        <span className="text-xs text-gray-500">
          Total Products: <strong>{myProducts.length}</strong>
        </span>
      </div>

      {/* Table or Empty State */}
      <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="text-center py-12 text-sm text-gray-500">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 px-4 space-y-3">
            <div className="w-16 h-16 bg-red-50 text-[#eb1c24] rounded-full flex items-center justify-center mx-auto">
              <Package size={32} />
            </div>
            <h3 className="text-base font-bold text-gray-900">No Products in Your Shop Yet</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              Click the <strong>Add New Product</strong> button above to upload products to your shop.
            </p>
            <div className="pt-2">
              <Link
                href="/vendor/add-product"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#eb1c24] hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow"
              >
                <Plus size={14} />
                <span>Upload Your First Product</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b text-gray-600 uppercase font-semibold">
                <tr>
                  <th className="p-3.5">Image</th>
                  <th className="p-3.5">Product Name</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Sale Price</th>
                  <th className="p-3.5">Stock</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-700">
                {filteredProducts.map((product: any, idx: number) => (
                  <tr key={idx} className="hover:bg-gray-50 transition">
                    <td className="p-3.5">
                      <img
                        src={product.featuredImg || "/placeholder.png"}
                        alt={product.description?.name || "Product"}
                        className="w-10 h-10 object-cover rounded-lg border"
                      />
                    </td>
                    <td className="p-3.5 font-bold text-gray-900">
                      {product.description?.name || product.name}
                    </td>
                    <td className="p-3.5">৳ {product.productInfo?.price || product.price}</td>
                    <td className="p-3.5 text-green-700 font-bold">
                      ৳ {product.productInfo?.salePrice || product.salePrice || "-"}
                    </td>
                    <td className="p-3.5">{product.productInfo?.quantity || product.stock || 0}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700">
                        {product.description?.status || "publish"}
                      </span>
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
