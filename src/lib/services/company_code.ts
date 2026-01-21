import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/api_endpoints";

export const fetchCompanyCodeList = async (accessToken: string, pageNumber = 1, pageSize = 10, sortField?: string, sortDir?: string, searchQuery?: string) => {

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

    const url = `${API_ENDPOINTS.COMPANY_CODE_LIST}?${params.toString()}`;
    const json = await apiFetch(url, accessToken);

    return {
        results: json.results || json.data || [],
        total: json.count || json.total || 0,
    };
};

export const fetchCompanyCodeListPageFn = async (accessToken, page, query) => {
    const data = await apiFetch(`${API_ENDPOINTS.COMPANY_CODE_LIST}?page=${page}&search=${encodeURIComponent(query)}`, accessToken);
    const results = data.results || [];
    return {
        rows: results.map((v: any) => ({
            value: v.id,
            label: `${v.code || "No Code"} - ${v.name || "No Display Name"}`,
        })),
        hasMore: !!data.next,
    };
};