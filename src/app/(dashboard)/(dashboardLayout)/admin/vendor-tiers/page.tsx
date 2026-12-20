"use client";

import React, { useState } from "react";
import {
  useGetAllTiersQuery,
  useGetTierStatisticsQuery,
  useCreateTierMutation,
  useUpdateTierMutation,
  useDeleteTierMutation,
  VendorTier,
} from "@/redux/featured/vendorTier/vendorTierApi";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Package,
  Image as ImageIcon,
  Star,
  TrendingUp,
  BarChart3,
  DollarSign,
  Users,
} from "lucide-react";
import { toast } from "sonner";

export default function VendorTiersPage() {
  const { data: tiers, isLoading, refetch } = useGetAllTiersQuery();
  const { data: stats } = useGetTierStatisticsQuery();
  const [createTier, { isLoading: isCreating }] = useCreateTierMutation();
  const [updateTier, { isLoading: isUpdating }] = useUpdateTierMutation();
  const [deleteTier] = useDeleteTierMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTier, setEditingTier] = useState<VendorTier | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(0);
  const [currency, setCurrency] = useState("BDT");
  const [durationMonths, setDurationMonths] = useState(12);
  const [maxProducts, setMaxProducts] = useState(10);
  const [maxImagesPerProduct, setMaxImagesPerProduct] = useState(5);
  const [badgeIcon, setBadgeIcon] = useState("⭐");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [hasFeaturedShop, setHasFeaturedShop] = useState(false);
  const [hasFeaturedProducts, setHasFeaturedProducts] = useState(false);
  const [hasBusinessAnalytics, setHasBusinessAnalytics] = useState(false);
  const [hasPriorityListing, setHasPriorityListing] = useState(false);
  const [canViewRfqBuyerInfo, setCanViewRfqBuyerInfo] = useState(true);
  const [canViewRfqBuyerName, setCanViewRfqBuyerName] = useState(true);
  const [canViewRfqBuyerPhone, setCanViewRfqBuyerPhone] = useState(true);
  const [canViewRfqBuyerEmail, setCanViewRfqBuyerEmail] = useState(true);
  const [canViewRfqBuyerLocation, setCanViewRfqBuyerLocation] = useState(true);
  const [canSubmitRfqQuotation, setCanSubmitRfqQuotation] = useState(true);
  const [canSubmitProductQuotation, setCanSubmitProductQuotation] = useState(true);
  const [featuresText, setFeaturesText] = useState("");

  const openCreateModal = () => {
    setEditingTier(null);
    setName("");
    setSlug("");
    setDescription("");
    setPrice(0);
    setCurrency("BDT");
    setDurationMonths(12);
    setMaxProducts(10);
    setMaxImagesPerProduct(5);
    setBadgeIcon("⭐");
    setDisplayOrder(tiers ? tiers.length + 1 : 1);
    setIsActive(true);
    setHasFeaturedShop(false);
    setHasFeaturedProducts(false);
    setHasBusinessAnalytics(false);
    setHasPriorityListing(false);
    setCanViewRfqBuyerInfo(true);
    setCanViewRfqBuyerName(true);
    setCanViewRfqBuyerPhone(true);
    setCanViewRfqBuyerEmail(true);
    setCanViewRfqBuyerLocation(true);
    setCanSubmitRfqQuotation(true);
    setCanSubmitProductQuotation(true);
    setFeaturesText("");
    setModalOpen(true);
  };

  const openEditModal = (tier: VendorTier) => {
    setEditingTier(tier);
    setName(tier.name);
    setSlug(tier.slug);
    setDescription(tier.description || "");
    setPrice(tier.price);
    setCurrency(tier.currency || "BDT");
    setDurationMonths(tier.durationMonths || 12);
    setMaxProducts(tier.maxProducts);
    setMaxImagesPerProduct(tier.maxImagesPerProduct || 5);
    setBadgeIcon(tier.badgeIcon || "⭐");
    setDisplayOrder(tier.displayOrder || 0);
    setIsActive(tier.isActive);
    setHasFeaturedShop(tier.hasFeaturedShop || false);
    setHasFeaturedProducts(tier.hasFeaturedProducts || false);
    setHasBusinessAnalytics(tier.hasBusinessAnalytics || false);
    setHasPriorityListing(tier.hasPriorityListing || false);
    setCanViewRfqBuyerInfo(tier.canViewRfqBuyerInfo ?? true);
    setCanViewRfqBuyerName(tier.canViewRfqBuyerName ?? true);
    setCanViewRfqBuyerPhone(tier.canViewRfqBuyerPhone ?? true);
    setCanViewRfqBuyerEmail(tier.canViewRfqBuyerEmail ?? true);
    setCanViewRfqBuyerLocation(tier.canViewRfqBuyerLocation ?? true);
    setCanSubmitRfqQuotation(tier.canSubmitRfqQuotation ?? true);
    setCanSubmitProductQuotation(tier.canSubmitProductQuotation ?? true);
    setFeaturesText((tier.features || []).join("\n"));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const featuresList = featuresText
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);

    const payload = {
      name,
      slug: slug || name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-"),
      description,
      price: Number(price),
      currency,
      durationMonths: Number(durationMonths) || 12,
      maxProducts: Number(maxProducts),
      maxImagesPerProduct: Number(maxImagesPerProduct),
      badgeIcon,
      displayOrder: Number(displayOrder),
      isActive,
      hasFeaturedShop,
      hasFeaturedProducts,
      hasBusinessAnalytics,
      hasPriorityListing,
      canViewRfqBuyerInfo,
      canViewRfqBuyerName,
      canViewRfqBuyerPhone,
      canViewRfqBuyerEmail,
      canViewRfqBuyerLocation,
      canSubmitRfqQuotation,
      canSubmitProductQuotation,
      features: featuresList,
    };

    try {
      if (editingTier) {
        await updateTier({ id: editingTier._id, body: payload }).unwrap();
        toast.success("Vendor tier updated successfully!");
      } else {
        await createTier(payload).unwrap();
        toast.success("New vendor tier created successfully!");
      }
      setModalOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save tier");
    }
  };

  const handleDelete = async (id: string, tierName: string) => {
    if (confirm(`Are you sure you want to delete the tier "${tierName}"?`)) {
      try {
        await deleteTier(id).unwrap();
        toast.success("Vendor tier deleted successfully");
        refetch();
      } catch (err: any) {
        toast.error(err?.data?.message || "Failed to delete tier");
      }
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* ── Top Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
        <div>
          <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
            Supplier Monetization
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Vendor Tier Management
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Configure dynamic one-time registration membership tiers, limits, and supplier privileges
          </p>
        </div>

        <Button
          onClick={openCreateModal}
          className="bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold text-xs gap-1.5 rounded-xl shadow-xs"
        >
          <Plus size={16} />
          <span>Create New Tier</span>
        </Button>
      </div>

      {/* ── Statistics Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Total Tiers</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <ShieldCheck size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 mt-2">
            {stats?.totalTiers || (tiers ? tiers.length : 0)}
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">Configured membership plans</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Active Tiers</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2">
            {stats?.activeTiers || (tiers ? tiers.filter((t) => t.isActive).length : 0)}
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">Available during vendor signup</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Vendors in Tiers</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Users size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-indigo-600 mt-2">
            {stats?.totalVendorsInTiers || 0}
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">Suppliers assigned to tiers</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Registration Revenue</span>
            <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 mt-2">
            $ {Number(stats?.totalRegistrationRevenue || 0).toLocaleString()}
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">Yearly registration volume</p>
        </div>
      </div>

      {/* ── Tier Cards Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-gray-400">Loading vendor tiers...</div>
        ) : !tiers || tiers.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-400">No tiers configured yet.</div>
        ) : (
          tiers.map((tier) => (
            <div
              key={tier._id}
              className={`bg-white rounded-2xl border ${
                tier.isActive ? "border-gray-200/90" : "border-dashed border-gray-300 opacity-70"
              } p-6 shadow-xs flex flex-col justify-between hover:shadow-md transition relative`}
            >
              <div className="space-y-4">
                {/* Header Row */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xl">{tier.badgeIcon || "⭐"}</span>
                      <h3 className="font-black text-lg text-gray-900">{tier.name}</h3>
                    </div>
                    <span className="font-mono text-[11px] text-gray-400">slug: {tier.slug}</span>
                  </div>

                  <span
                    className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                      tier.isActive
                        ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {tier.isActive ? "Active" : "Deactivated"}
                  </span>
                </div>

                {/* Price Display */}
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-baseline justify-between">
                  <span className="text-xs text-gray-500 font-semibold">One-time Fee:</span>
                  <div className="text-xl font-black text-[#eb1c24]">
                    {tier.price === 0 ? "FREE" : `${tier.currency || "BDT"} ${tier.price.toLocaleString()}`}
                  </div>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed min-h-[36px]">
                  {tier.description || "Yearly shop activation tier"}
                </p>

                {/* Limits & Capabilities */}
                <div className="space-y-2 pt-2 border-t border-gray-100 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-1.5">
                      <Package size={14} className="text-gray-400" /> Max Products:
                    </span>
                    <strong className="text-gray-900">{tier.maxProducts} items</strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-1.5">
                      <ImageIcon size={14} className="text-gray-400" /> Images / Product:
                    </span>
                    <strong className="text-gray-900">{tier.maxImagesPerProduct || 5} photos</strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-1.5">
                      <Star size={14} className="text-gray-400" /> Featured Supplier:
                    </span>
                    <strong className={tier.hasFeaturedShop ? "text-emerald-600" : "text-gray-400"}>
                      {tier.hasFeaturedShop ? "Included" : "No"}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-1.5">
                      <TrendingUp size={14} className="text-gray-400" /> Priority Ranking:
                    </span>
                    <strong className={tier.hasPriorityListing ? "text-indigo-600" : "text-gray-400"}>
                      {tier.hasPriorityListing ? "Top Placed" : "Standard"}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-1.5">
                      <BarChart3 size={14} className="text-gray-400" /> Business Analytics:
                    </span>
                    <strong className={tier.hasBusinessAnalytics ? "text-teal-600" : "text-gray-400"}>
                      {tier.hasBusinessAnalytics ? "Full Access" : "Basic"}
                    </strong>
                  </div>
                </div>

                {/* Features Bullet List */}
                {tier.features && tier.features.length > 0 && (
                  <div className="pt-2 border-t border-gray-100">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1.5">
                      Key Privileges:
                    </span>
                    <ul className="space-y-1 text-xs text-gray-600">
                      {tier.features.slice(0, 4).map((f, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 size={13} className="text-emerald-500 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                <Button
                  onClick={() => openEditModal(tier)}
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs font-bold gap-1 rounded-xl"
                >
                  <Edit2 size={13} /> Edit Tier
                </Button>

                <Button
                  onClick={() => handleDelete(tier._id, tier.name)}
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700 rounded-xl"
                >
                  <Trash2 size={13} />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Modal Dialog for Create / Edit Tier ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-lg font-black text-gray-900">
                  {editingTier ? "Edit Vendor Tier" : "Create New Vendor Tier"}
                </h2>
                <p className="text-xs text-gray-500">
                  Set yearly storefront benefits, listing constraints, and annual price
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Tier Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Verified Gold Supplier"
                    className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
                    value={name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setName(val);
                      setSlug(
                        val
                          .toLowerCase()
                          .trim()
                          .replace(/[^\w\s-]/g, "")
                          .replace(/\s+/g, "-")
                      );
                    }}
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Slug (Identifier)</label>
                  <input
                    type="text"
                    placeholder="e.g. gold-supplier (auto-generated if empty)"
                    className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Tier Price *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="0 for Free"
                    className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Currency</label>
                  <select
                    className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24] bg-white"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value="BDT">BDT (৳)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Duration (Months) *</label>
                  <select
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
                  >
                    <option value={1}>1 Month</option>
                    <option value={3}>3 Months</option>
                    <option value={6}>6 Months</option>
                    <option value={12}>12 Months (1 Year)</option>
                    <option value={24}>24 Months (2 Years)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Max Product Listing Limit *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
                    value={maxProducts}
                    onChange={(e) => setMaxProducts(Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Max Images Per Product</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
                    value={maxImagesPerProduct}
                    onChange={(e) => setMaxImagesPerProduct(Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Badge Emoji / Icon</label>
                  <input
                    type="text"
                    className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
                    value={badgeIcon}
                    onChange={(e) => setBadgeIcon(e.target.value)}
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Display Order</label>
                  <input
                    type="number"
                    className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Short summary of this tier"
                  className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Features Bullet Points (One per line)
                </label>
                <textarea
                  rows={3}
                  placeholder="Upload up to 50 products&#10;Access to RFQ Inquiries&#10;Verified Gold Badge"
                  className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24] font-mono text-xs"
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                />
              </div>

              {/* Privileges Switches */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasFeaturedShop}
                    onChange={(e) => setHasFeaturedShop(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span>Featured Shop Eligibility (Homepage showcase)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasFeaturedProducts}
                    onChange={(e) => setHasFeaturedProducts(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span>Featured Product Tagging Eligibility</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasPriorityListing}
                    onChange={(e) => setHasPriorityListing(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span>Priority Listing in Search / Directory</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={canViewRfqBuyerInfo}
                    onChange={(e) => setCanViewRfqBuyerInfo(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span>Show Buyer Info in RFQ</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={canViewRfqBuyerName}
                    onChange={(e) => setCanViewRfqBuyerName(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span>Show Buyer Name in RFQ</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={canViewRfqBuyerPhone}
                    onChange={(e) => setCanViewRfqBuyerPhone(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span>Show Buyer Phone in RFQ</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={canViewRfqBuyerEmail}
                    onChange={(e) => setCanViewRfqBuyerEmail(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span>Show Buyer Email in RFQ</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={canViewRfqBuyerLocation}
                    onChange={(e) => setCanViewRfqBuyerLocation(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span>Show Buyer Location / Country in RFQ</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={canSubmitRfqQuotation}
                    onChange={(e) => setCanSubmitRfqQuotation(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span>Allow Submit Quotation in RFQ</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={canSubmitProductQuotation}
                    onChange={(e) => setCanSubmitProductQuotation(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span>Allow Submit Product Quotation</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasBusinessAnalytics}
                    onChange={(e) => setHasBusinessAnalytics(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span>Business Inquiry Analytics Access</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer col-span-full">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span className="font-bold text-gray-900">
                    Active (Show in vendor registration options)
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  className="text-xs rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold text-xs rounded-xl"
                >
                  {isCreating || isUpdating ? "Saving..." : editingTier ? "Update Tier" : "Create Tier"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
