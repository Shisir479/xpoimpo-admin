import { baseApi } from "@/redux/api/baseApi";

export interface VendorTier {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  durationMonths?: number;
  maxProducts: number;
  maxImagesPerProduct: number;
  features: string[];
  hasFeaturedShop: boolean;
  hasFeaturedProducts: boolean;
  hasBusinessAnalytics: boolean;
  hasPriorityListing: boolean;
  canViewRfqBuyerInfo?: boolean;
  canViewRfqBuyerName?: boolean;
  canViewRfqBuyerPhone?: boolean;
  canViewRfqBuyerEmail?: boolean;
  canViewRfqBuyerLocation?: boolean;
  canSubmitRfqQuotation?: boolean;
  canSubmitProductQuotation?: boolean;
  badgeIcon: string;
  displayOrder: number;
  isActive: boolean;
  vendorsCount?: number;
  estimatedRevenue?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TierStatistics {
  totalTiers: number;
  activeTiers: number;
  totalVendorsInTiers: number;
  totalRegistrationRevenue: number;
  tiers: VendorTier[];
}

export const vendorTierApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllTiers: builder.query<VendorTier[], { active?: boolean } | void>({
      query: (params) => ({
        url: "/vendor-tiers",
        method: "GET",
        params: params || {},
      }),
      transformResponse: (response: { data: VendorTier[] }) => response.data,
      providesTags: ["VendorTiers" as any],
    }),

    getTierStatistics: builder.query<TierStatistics, void>({
      query: () => ({
        url: "/vendor-tiers/statistics",
        method: "GET",
      }),
      transformResponse: (response: { data: TierStatistics }) => response.data,
      providesTags: ["VendorTiers" as any],
    }),

    createTier: builder.mutation<VendorTier, Partial<VendorTier>>({
      query: (body) => ({
        url: "/vendor-tiers",
        method: "POST",
        body,
      }),
      invalidatesTags: ["VendorTiers" as any],
    }),

    updateTier: builder.mutation<VendorTier, { id: string; body: Partial<VendorTier> }>({
      query: ({ id, body }) => ({
        url: `/vendor-tiers/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["VendorTiers" as any],
    }),

    deleteTier: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/vendor-tiers/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["VendorTiers" as any],
    }),

    assignVendorTier: builder.mutation<any, { shopId: string; tierSlug: string }>({
      query: (body) => ({
        url: "/vendor-tiers/assign",
        method: "POST",
        body,
      }),
      invalidatesTags: ["VendorTiers" as any],
    }),
  }),
});

export const {
  useGetAllTiersQuery,
  useGetTierStatisticsQuery,
  useCreateTierMutation,
  useUpdateTierMutation,
  useDeleteTierMutation,
  useAssignVendorTierMutation,
} = vendorTierApi;
