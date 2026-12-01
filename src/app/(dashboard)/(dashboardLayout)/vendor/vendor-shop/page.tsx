"use client";

import { useEffect } from "react";

export default function VendorShopRedirectPage() {
  useEffect(() => {
    const websiteUrl = process.env.NEXT_PUBLIC_WEBSITE_URL || "http://localhost:3000";
    window.location.href = `${websiteUrl}/dashboard/vendor-dashboard/shop-profile`;
  }, []);

  return (
    <div className="p-12 text-center text-sm text-gray-500">
      Redirecting to Shop Profile & Settings...
    </div>
  );
}
