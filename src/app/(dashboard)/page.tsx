"use client";

import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AdminDashboard from "@/components/dashboard/AdminDashboard";

export default function DashboardPage() {
  const currentUser = useAppSelector(selectCurrentUser);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!currentUser) {
      router.push("/auth/login");
      return;
    }
    setLoading(false);
  }, [currentUser, router]);

  if (loading || !currentUser) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-sm text-gray-500">
        Loading Admin Dashboard...
      </div>
    );
  }

  // Admin Dashboard only in Admin Panel
  return <AdminDashboard />;
}
