// purchase-order-bootstrap-ui/src/lib/services/purchase_order.ts
import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/api_endpoints";

export const fetchPurchaseInvoiceDetail = async (accessToken: string, id: number | string) => {
    if (!accessToken) throw new Error("Missing access token");
    if (id === null || id === undefined) throw new Error("Missing purchase invoice ID");

    const url = API_ENDPOINTS.PURCHASE_INVOICE_DETAIL(id);

    console.log('url => ',url)

    const json = await apiFetch(url, accessToken, { method: "GET" });
    
    return json;
};

