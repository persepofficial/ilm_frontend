import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/api_endpoints";


export const fetchVendorList = async (accessToken: string, pageNumber = 1, pageSize = 10, sortField?: string, sortDir?: string, searchQuery?: string) => {

    if (!accessToken) throw new Error("Missing access token");

    const params = new URLSearchParams({
        page: pageNumber.toString(),
        page_size: pageSize.toString(),
    });

    if (sortField) {
        params.append("ordering", sortDir === "desc" ? `-${sortField}` : sortField);
    }

    if (searchQuery) {
        params.append("search", encodeURIComponent(searchQuery));
    }

    const url = `${API_ENDPOINTS.VENDOR_LIST}?${params.toString()}`;
    const json = await apiFetch(url, accessToken);

    return {
        results: json.results || json.data || [],
        total: json.count || json.total || 0,
    };
};

export const fetchVendorListPageFn = async (accessToken, page, query) => {
    const data = await apiFetch(`${API_ENDPOINTS.VENDOR_LIST}?page=${page}&search=${encodeURIComponent(query)}`, accessToken);
    const results = data.results || [];
    return {
        rows: results.map((v: any) => ({
            value: v.id,
            label: `${v.number || "No Number"} - ${v.display_name || "No Display Name"}`,
        })),
        hasMore: !!data.next,
    };
};


export const fetchVendorCountryListPageFn = async (accessToken: string, page: number, query: string) => {
    const data = await apiFetch(`/vendors/countries/?page=${page}&search=${encodeURIComponent(query)}`, accessToken);
    const results = data.results || [];
    return {
      rows: results.map((v: any) => ({
        value: v.label.split(" (")[0], // extract just the country name
        label: v.label,
      })),
      hasMore: false, // pagination not needed here
    };
  };