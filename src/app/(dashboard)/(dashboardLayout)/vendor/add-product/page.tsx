"use client";

import AddProductForm from "@/components/forms/AddProductForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function VendorAddProductPage() {
  return (
    <div className="py-6 p-2 sm:p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
            <Link href="/vendor/my-products" className="hover:text-[#eb1c24] flex items-center gap-1">
              <ArrowLeft size={12} /> My Products
            </Link>
            <span>/</span>
            <span>Upload New</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Add Product to Your Shop</h1>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-4 sm:p-6">
        <AddProductForm />
      </div>
    </div>
  );
}
