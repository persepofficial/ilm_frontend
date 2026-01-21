import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/api_endpoints";


export const fetchItemList = async (accessToken: string, pageNumber = 1, pageSize = 10, sortField?: string, sortDir?: string, searchQuery?: string) => {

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

    const url = `${API_ENDPOINTS.ITEM_LIST}?${params.toString()}`;
    const json = await apiFetch(url, accessToken);

    return {
        results: json.results || json.data || [],
        total: json.count || json.total || 0,
    };
};

export const fetchItemListPageFn = async (accessToken, page, query, assembly_bom = null) => {
    const data = await apiFetch(`${API_ENDPOINTS.ITEM_OPTION_LIST}?page=${page}&search=${encodeURIComponent(query)}`, accessToken);
    const results = data.results || [];
    return {
        rows: results.map((v: any) => ({
            value: v.id,
            label: `${v.number} - ${v.display_name}`,
            number: v.number,
            display_name: v.display_name,
            assembly_bom:v.assembly_bom,
        })),
        hasMore: !!data.next,
    };
};

export const fetchItemAssemblyBomListPageFn = async (accessToken, page, query, assembly_bom = null) => {
    const data = await apiFetch(`${API_ENDPOINTS.ITEM_OPTION_LIST}?page=${page}&search=${encodeURIComponent(query)}&assembly_bom=True`, accessToken);
    const results = data.results || [];
    return {
        rows: results.map((v: any) => ({
            value: v.id,
            label: `${v.number} - ${v.display_name}`,
            number: v.number,
            display_name: v.display_name,
        })),
        hasMore: !!data.next,
    };
};