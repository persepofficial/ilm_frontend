import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/api_endpoints";


export const fetchUserList = async (accessToken: string, pageNumber = 1, pageSize = 10, sortField?: string, sortDir?: string, searchQuery?: string) => {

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

    const url = `${API_ENDPOINTS.USER_LIST}?${params.toString()}`;
    const json = await apiFetch(url, accessToken);

    return {
        results: json.results || json.data || [],
        total: json.count || json.total || 0,
    };
};

export const fetchUserListPageFn = async (accessToken, page, query) => {
    const data = await apiFetch(`${API_ENDPOINTS.USER_LIST}?page=${page}&search=${encodeURIComponent(query)}`, accessToken);
    const results = data.results || [];

    console.log('fetchUserListPageFn')
    return {
        rows: results.map((v: any) => ({
            value: v.id,
            label: `${v.full_name} - ${v.role_display}`,
        })),
        hasMore: !!data.next,
    };
};