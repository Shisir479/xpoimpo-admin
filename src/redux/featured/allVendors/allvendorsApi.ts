import { baseApi } from "@/redux/api/baseApi";

export interface Vendor {
  _id: string;
  name: string;
  ownerName?: string;
  contactEmail: string;
  phone: string;
  status: string;
  createdAt: string;
  products: number;
  sales: string;
  tier?: string;
  shopId?: string | null;
  logo?: string;
  description?: string;
  city?: string;
  isFeaturedShop?: boolean;
  sortOrder?: number | null;
}

const vendorApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllVendors: builder.query<Vendor[], void>({
      query: () => ({
        url: "/vendor",
        method: "GET",
      }),
      transformResponse: (response: { data: Vendor[] } | any) => {
        if (Array.isArray(response?.data)) return response.data;
        if (Array.isArray(response)) return response;
        return [];
      },
      providesTags: ["Vendors" as any],
    }),
    deleteVendor: builder.mutation<any, string>({
      query: (id) => ({
        url: `/vendor/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Vendors" as any],
    }),
  }),
});

export const { useGetAllVendorsQuery, useDeleteVendorMutation } = vendorApi;
