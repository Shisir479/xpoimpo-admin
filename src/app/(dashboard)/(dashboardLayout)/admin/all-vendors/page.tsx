"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Eye,
  StoreIcon,
  UsersIcon,
  DollarSign,
  PackageIcon,
  MoreVertical,
  Search,
  Check,
  X,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
} from "lucide-react";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { UserStatCard } from "@/components/modules/Dashboard/all-vendors/userStatCard";
import { UserStatCardEvg } from "@/components/modules/Dashboard/all-vendors/userStatCardEvg";
import {
  Vendor,
  useDeleteVendorMutation,
  useGetAllVendorsQuery,
} from "@/redux/featured/allVendors/allvendorsApi";
import {
  useGetSingleShopQuery,
  useUpdateShopFeaturedOrderMutation,
} from "@/redux/featured/shop/shopApi";

function normalizeImgUrl(src?: string | null): string {
  if (!src) return "";
  const trimmed = String(src).trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  const websiteOrigin =
    process.env.NEXT_PUBLIC_WEBSITE_URL || "http://localhost:3000";
  const apiBase =
    process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";
  const backendOrigin = apiBase.replace(/\/api\/v1\/?$/, "");
  if (trimmed.startsWith("/uploads") || trimmed.startsWith("uploads/")) {
    return `${backendOrigin}/${trimmed.replace(/^\/+/, "")}`;
  }
  if (trimmed.startsWith("/")) {
    return `${websiteOrigin}${trimmed}`;
  }
  return trimmed;
}

function formatShortId(prefix: string, id?: string | null): string {
  if (!id) return "N/A";
  const clean = String(id).trim();
  return `${prefix}-${clean.slice(-6).toUpperCase()}`;
}

function formatAddressText(raw?: unknown): string {
  if (!raw) return "Bangladesh";
  const parts: string[] = [];
  const collect = (val: unknown) => {
    if (!val) return;
    if (typeof val === "string") {
      const trimmed = val.trim();
      if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
        try {
          collect(JSON.parse(trimmed));
          return;
        } catch {
          // treat as plain string
        }
      }
      if (trimmed) parts.push(trimmed);
    } else if (typeof val === "object") {
      const obj = val as Record<string, unknown>;
      for (const k of [
        "streetAddress",
        "street",
        "area",
        "city",
        "district",
        "state",
        "country",
      ]) {
        if (obj[k]) collect(obj[k]);
      }
    }
  };
  collect(raw);
  const unique = Array.from(new Set(parts.filter(Boolean)));
  return unique.length > 0 ? unique.join(", ") : "Bangladesh";
}

export default function AllVendors() {
  const { data: vendors = [], isLoading, refetch } = useGetAllVendorsQuery();
  const [updateShopFeaturedOrder, { isLoading: isUpdatingOrder }] =
    useUpdateShopFeaturedOrderMutation();
  const [deleteVendor] = useDeleteVendorMutation();
  const [search, setSearch] = useState("");
  const [orderDrafts, setOrderDrafts] = useState<Record<string, string>>({});
  const [viewingVendor, setViewingVendor] = useState<Vendor | null>(null);
  const { data: viewingShopDetails } = useGetSingleShopQuery(
    viewingVendor?.shopId || "",
    { skip: !viewingVendor?.shopId }
  );
  const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

  const getVendorLogo = (vendor: Vendor): string => {
    const liveShop =
      viewingVendor?._id === vendor._id ? viewingShopDetails : null;
    const rawUrl =
      vendor.logo || liveShop?.logo || liveShop?.coverImage || "";
    return normalizeImgUrl(rawUrl);
  };

  const getVendorDescription = (vendor: Vendor): string => {
    const liveShop =
      viewingVendor?._id === vendor._id ? viewingShopDetails : null;
    return vendor.description || liveShop?.basicInfo?.description || "";
  };

  const getVendorCity = (vendor: Vendor): string => {
    const liveShop =
      viewingVendor?._id === vendor._id ? viewingShopDetails : null;
    return formatAddressText(liveShop?.shopAddress || vendor.city);
  };

  if (isLoading)
    return (
      <div>
        <p>Loading...</p>
      </div>
    );

  const filteredVendors = vendors.filter((vendor) => {
    const q = search.toLowerCase();
    return (
      vendor?.name?.toLowerCase().includes(q) ||
      vendor?.contactEmail?.toLowerCase().includes(q) ||
      vendor?.phone?.toLowerCase().includes(q)
    );
  });

  const handleSavePosition = async (
    vendorId: string,
    shopId: string | null | undefined,
    rawValue: string | number | null,
    vendorName: string
  ) => {
    if (!shopId) {
      toast.error("This vendor does not have an active shop yet.");
      return;
    }

    let sortOrder: number | null = null;
    if (rawValue !== null && String(rawValue).trim() !== "") {
      const parsed = Math.floor(Number(rawValue));
      if (!Number.isFinite(parsed) || parsed < 1) {
        toast.error("Position must be 1 or greater.");
        return;
      }
      sortOrder = parsed;
    }

    try {
      await updateShopFeaturedOrder({
        shopId,
        sortOrder,
      }).unwrap();
      await refetch();
      setOrderDrafts((prev) => {
        const next = { ...prev };
        delete next[vendorId];
        return next;
      });
      toast.success(
        sortOrder === null
          ? `${vendorName} home position reset to Auto`
          : `${vendorName} set to Home Position #${sortOrder}`
      );
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update vendor position");
    }
  };

  const handleDeleteVendor = async (vendor: Vendor) => {
    const result = await Swal.fire({
      title: `Delete ${vendor.name}?`,
      text: "This will permanently remove this vendor account, their shop, and their products.",
      icon: "warning",
      showCancelButton: true,
      reverseButtons: true,
      focusCancel: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteVendor(vendor._id).unwrap();
      await refetch();
      Swal.fire({
        title: "Deleted!",
        text: `${vendor.name} has been removed.`,
        icon: "success",
      });
    } catch (err: any) {
      Swal.fire({
        title: "Error!",
        text: err?.data?.message || "Failed to delete vendor.",
        icon: "error",
      });
    }
  };

  const totalVendors = vendors.length;
  const activeVendors = vendors.filter((v) => v.status?.toLowerCase() === "active").length;
  const totalRevenue = vendors.reduce((sum, v) => {
    const clean = v.sales?.toString().replace(/[^0-9.-]+/g, "") || "0";
    return sum + parseFloat(clean);
  }, 0);
  const avgProducts =
    vendors.reduce((sum, v) => sum + (v.products || 0), 0) / vendors.length ||
    0;

  return (
    <div className="p-4 py-6 space-y-6 w-full">
      <div className="flex justify-end items-center">
        <Button className="bg-black text-white hover:bg-zinc-900">
          <Eye className="w-4 h-4 mr-2" />
          View Analytics
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <UserStatCard
          title="Total Vendors"
          value={String(totalVendors)}
          subtitle="+12% from last month"
          icon={<StoreIcon className="h-6 w-6 text-pink-600" />}
        />
        <UserStatCard
          title="Active Vendors"
          value={String(activeVendors)}
          subtitle="+5% from last month"
          icon={<UsersIcon className="h-6 w-6 text-green-600" />}
        />
        <UserStatCard
          title="Total Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          subtitle="+18% from last month"
          icon={<DollarSign className="h-6 w-6 text-blue-600" />}
        />

        <UserStatCardEvg
          title="Avg Products/Vendor"
          value={avgProducts.toFixed(0)}
          subtitle="-3 from last month"
          icon={<PackageIcon className="h-6 w-6 text-purple-600" />}
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
        {/* Search */}
        <div className="relative w-full sm:w-full">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search vendors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-11 w-full"
          />
        </div>
      </div>

      <div className="border rounded-lg p-4 w-full bg-white dark:bg-background">
        <div className="overflow-x-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-2xl font-bold text-[#1B1F32]">
                Vendors ({totalVendors})
              </h2>
              <p className="text-xs text-muted-foreground">
                Set Display Order (1, 2, 3, 4...) — applies to both Home Page and the All Suppliers (/shops) page.
              </p>
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-[#979797]">Vendor</TableHead>
                <TableHead className="text-[#979797]">Contact</TableHead>
                <TableHead className="text-[#979797]">Status</TableHead>
                <TableHead className="text-[#979797]">Display Order</TableHead>
                <TableHead className="text-[#979797]">Joined Date</TableHead>
                <TableHead className="text-[#979797]">Products</TableHead>
                <TableHead className="text-[#979797] text-right">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVendors.map((vendor) => {
                const savedOrderStr =
                  typeof vendor.sortOrder === "number" ? String(vendor.sortOrder) : "";
                const draftValue =
                  orderDrafts[vendor._id] !== undefined
                    ? orderDrafts[vendor._id]
                    : savedOrderStr;
                const isDirty = draftValue !== savedOrderStr;

                const rowLogo = getVendorLogo(vendor);
                const rowLogoKey = `${vendor._id}:${rowLogo}`;
                const showRowImg = Boolean(rowLogo && !brokenLogos[rowLogoKey]);

                return (
                <TableRow key={vendor._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-white text-slate-900 flex items-center justify-center text-sm font-semibold uppercase overflow-hidden border border-gray-200 shrink-0">
                        {showRowImg ? (
                          <img
                            src={rowLogo}
                            alt={vendor?.name || "Vendor"}
                            onError={() =>
                              setBrokenLogos((prev) => ({
                                ...prev,
                                [rowLogoKey]: true,
                              }))
                            }
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="h-full w-full bg-slate-900 text-white flex items-center justify-center">
                            {vendor?.name
                              ?.split(" ")
                              .map((word) => word[0])
                              .join("")
                              .slice(0, 2)}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-foreground">
                          {vendor?.name || "N/A"}
                        </span>
                        <span
                          title={vendor?._id}
                          className="text-[11px] font-mono text-muted-foreground"
                        >
                          {formatShortId("VND", vendor?._id)}
                          {vendor?.shopId
                            ? ` • ${formatShortId("SHP", vendor.shopId)}`
                            : ""}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground">
                      {vendor?.contactEmail}
                      <br />
                      {vendor?.phone}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                        vendor?.status?.toLowerCase() === "active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {vendor?.status || "Active"}
                    </span>
                  </TableCell>
                  <TableCell>
                    {vendor.shopId ? (
                      <div className="flex items-center gap-1.5">
                        <Input
                          type="number"
                          min={1}
                          placeholder="Auto"
                          value={draftValue}
                          onChange={(e) =>
                            setOrderDrafts((prev) => ({
                              ...prev,
                              [vendor._id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && isDirty) {
                              handleSavePosition(
                                vendor._id,
                                vendor.shopId,
                                draftValue,
                                vendor.name
                              );
                            }
                          }}
                          className="w-20 h-8 text-xs text-center px-2"
                        />
                        {isDirty && (
                          <Button
                            type="button"
                            size="icon"
                            disabled={isUpdatingOrder}
                            onClick={() =>
                              handleSavePosition(
                                vendor._id,
                                vendor.shopId,
                                draftValue,
                                vendor.name
                              )
                            }
                            className="h-8 w-8 bg-emerald-600 hover:bg-emerald-700 text-white"
                            title="Save position"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {vendor.sortOrder != null && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={isUpdatingOrder}
                            onClick={() =>
                              handleSavePosition(
                                vendor._id,
                                vendor.shopId,
                                null,
                                vendor.name
                              )
                            }
                            className="h-8 w-8 text-gray-400 hover:text-red-600"
                            title="Reset position to Auto"
                          >
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">No shop</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-foreground">
                    {vendor?.createdAt
                      ? new Date(vendor.createdAt).toLocaleDateString()
                      : "N/A"}
                  </TableCell>
                  <TableCell className="text-sm font-semibold text-foreground">
                    {vendor?.products ?? 0}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => setViewingVendor(vendor)}
                          className="cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 mr-2" />
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteVendor(vendor)}
                          className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Vendor Details Modal */}
      {viewingVendor && (() => {
        const modalLogo = getVendorLogo(viewingVendor);
        const modalDescription = getVendorDescription(viewingVendor);
        const modalCity = getVendorCity(viewingVendor);
        const modalLogoKey = `modal-${viewingVendor._id}:${modalLogo}`;
        const showModalImg = Boolean(
          modalLogo && !brokenLogos[modalLogoKey]
        );

        return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
          onClick={() => setViewingVendor(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl sm:max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-gray-100 space-y-6 max-h-[90vh] overflow-y-auto overflow-x-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
              <div className="flex items-center gap-4 min-w-0">
                <div className="h-16 w-16 rounded-2xl bg-white text-slate-900 flex items-center justify-center font-bold text-lg uppercase shrink-0 overflow-hidden border border-gray-200 shadow-xs">
                  {showModalImg ? (
                    <img
                      src={modalLogo}
                      alt={viewingVendor.name}
                      onError={() =>
                        setBrokenLogos((prev) => ({
                          ...prev,
                          [modalLogoKey]: true,
                        }))
                      }
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="h-full w-full bg-slate-900 text-white flex items-center justify-center">
                      {viewingVendor.name
                        ?.split(" ")
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl sm:text-2xl font-black text-gray-900 truncate">
                    {viewingVendor.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${
                        viewingVendor.status?.toLowerCase() === "active"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {viewingVendor.status || "Active"}
                    </span>
                    {viewingVendor.tier && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-red-50 text-[#eb1c24] border border-red-200 inline-flex items-center gap-1">
                        <Award className="h-3 w-3" />
                        {viewingVendor.tier}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setViewingVendor(null)}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalDescription && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-gray-600 leading-relaxed break-words">
                {modalDescription}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1.5 min-w-0">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Owner Name
                </div>
                <div className="font-bold text-gray-900 break-words">
                  {viewingVendor.ownerName || viewingVendor.name}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1.5 min-w-0">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Location / Address
                </div>
                <div className="font-bold text-gray-900 flex items-start gap-2 break-words">
                  <MapPin className="h-4 w-4 text-[#eb1c24] shrink-0 mt-0.5" />
                  <span className="break-words">{modalCity}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1.5 min-w-0">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Email Address
                </div>
                <div className="font-bold text-gray-900 flex items-center gap-2 break-all">
                  <Mail className="h-4 w-4 text-[#eb1c24] shrink-0" />
                  <span>{viewingVendor.contactEmail || "N/A"}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1.5 min-w-0">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Phone Number
                </div>
                <div className="font-bold text-gray-900 flex items-center gap-2 break-words">
                  <Phone className="h-4 w-4 text-[#eb1c24] shrink-0" />
                  <span>{viewingVendor.phone || "N/A"}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1.5 min-w-0">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Total Products
                </div>
                <div className="font-black text-lg text-gray-900">
                  {viewingVendor.products ?? 0}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1.5 min-w-0">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Joined Date
                </div>
                <div className="font-bold text-gray-900 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#eb1c24] shrink-0" />
                  <span>
                    {viewingVendor.createdAt
                      ? new Date(viewingVendor.createdAt).toLocaleDateString()
                      : "N/A"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  title={viewingVendor._id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono font-semibold border border-slate-200"
                >
                  <span className="text-slate-400 font-sans">Vendor ID:</span>
                  {formatShortId("VND", viewingVendor._id)}
                </span>
                <span
                  title={viewingVendor.shopId || undefined}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono font-semibold border border-slate-200"
                >
                  <span className="text-slate-400 font-sans">Shop ID:</span>
                  {viewingVendor.shopId
                    ? formatShortId("SHP", viewingVendor.shopId)
                    : "No Shop"}
                </span>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => setViewingVendor(null)}
                className="rounded-xl px-6"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
