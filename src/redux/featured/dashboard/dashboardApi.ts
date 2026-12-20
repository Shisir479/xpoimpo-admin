import { baseApi } from "@/redux/api/baseApi";

export interface B2BDashboardSummary {
  products: {
    total: number;
    published: number;
    pending: number;
    draft: number;
    rejected: number;
  };
  vendors: {
    total: number;
    active: number;
    tierQty?: { silver: number; gold: number; platinum: number };
    tierValue?: { silver: number; gold: number; platinum: number };
  };
  buyers: {
    total: number;
  };
  inquiries: {
    total: number;
    new: number;
    pending: number;
    responded: number;
  };
  charts: {
    inquiryAnalytics: { _id: string; inquiries: number; proposals: number }[];
    vendorGrowth: { _id: string; vendors: number }[];
    productDistribution: { name: string; count: number; color: string }[];
  };
  recentActivities: {
    recentInquiries: {
      id: string;
      buyerName: string;
      productName: string;
      vendorName: string;
      inquiryDate: string;
      status: string;
      quantity: string;
    }[];
    recentVendors: {
      id: string;
      vendorName: string;
      companyName: string;
      registrationDate: string;
      status: string;
      tier: string;
    }[];
    recentProducts: {
      id: string;
      productName: string;
      vendorName: string;
      category: string;
      createdDate: string;
      productStatus: string;
      moq: number;
      featuredImg: string;
    }[];
  };
}

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getB2BDashboardSummary: builder.query<
      B2BDashboardSummary,
      { startDate?: string; endDate?: string } | void
    >({
      query: (params) => ({
        url: "/dashboard/b2b-summary",
        method: "GET",
        params: params || {},
      }),
      transformResponse: (response: {
        success: boolean;
        message: string;
        data: B2BDashboardSummary;
      }) => response.data,
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetB2BDashboardSummaryQuery } = dashboardApi;
