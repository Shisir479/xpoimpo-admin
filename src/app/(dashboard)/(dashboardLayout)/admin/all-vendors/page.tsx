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
  Star,
  Check,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { UserStatCard } from "@/components/modules/Dashboard/all-vendors/userStatCard";
import { UserStatCardEvg } from "@/components/modules/Dashboard/all-vendors/userStatCardEvg";
import { useGetAllVendorsQuery } from "@/redux/featured/allVendors/allvendorsApi";
import { useUpdateShopFeaturedOrderMutation } from "@/redux/featured/shop/shopApi";

export default function AllVendors() {
  const { data: vendors = [], isLoading, refetch } = useGetAllVendorsQuery();
  const [updateShopFeaturedOrder, { isLoading: isUpdatingOrder }] =
    useUpdateShopFeaturedOrderMutation();
  const [search, setSearch] = useState("");
  const [orderDrafts, setOrderDrafts] = useState<Record<string, string>>({});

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

  const handleToggleTopVendor = async (
    shopId: string | null | undefined,
    currentValue: boolean,
    vendorName: string
  ) => {
    if (!shopId) {
      toast.error("This vendor does not have an active shop yet.");
      return;
    }
    try {
      await updateShopFeaturedOrder({
        shopId,
        isFeaturedShop: !currentValue,
      }).unwrap();
      await refetch();
      toast.success(
        !currentValue
          ? `${vendorName} set as Top Vendor on Home Page`
          : `${vendorName} removed from Top Vendors`
      );
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update Top Vendor status");
    }
  };

  const handleSavePosition = async (
    vendorId: string,
    shopId: string | null | undefined,
    rawValue: string | number | null,
    vendorName: string,
    alsoFeature = false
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
        ...(alsoFeature ? { isFeaturedShop: true } : {}),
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
                Set Display Order (1, 2, 3, 4...) or mark as Top Vendor — applies to both Home Page and the All Suppliers (/shops) page.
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
                <TableHead className="text-[#979797]">Top Vendor</TableHead>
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

                return (
                <TableRow key={vendor._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-black text-white flex items-center justify-center text-sm font-semibold uppercase">
                        {vendor?.name
                          ?.split(" ")
                          .map((word) => word[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">
                          {vendor?.name || "N/A"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ID: #{vendor?._id}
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
                  <TableCell>
                    {vendor.shopId ? (
                      <button
                        type="button"
                        disabled={isUpdatingOrder}
                        onClick={() =>
                          handleToggleTopVendor(
                            vendor.shopId,
                            Boolean(vendor.isFeaturedShop),
                            vendor.name
                          )
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                          vendor.isFeaturedShop
                            ? "bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100"
                            : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                        }`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            vendor.isFeaturedShop ? "fill-amber-500 text-amber-500" : "text-gray-400"
                          }`}
                        />
                        <span>{vendor.isFeaturedShop ? "Top Vendor" : "Set Top"}</span>
                      </button>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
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
                        {vendor.shopId && (
                          <DropdownMenuItem
                            onClick={() =>
                              handleToggleTopVendor(
                                vendor.shopId,
                                Boolean(vendor.isFeaturedShop),
                                vendor.name
                              )
                            }
                          >
                            {vendor.isFeaturedShop ? "Remove Top Vendor" : "Mark Top Vendor"}
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem>View</DropdownMenuItem>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Delete</DropdownMenuItem>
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
    </div>
  );
}
