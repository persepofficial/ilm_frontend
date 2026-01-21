// purchase-order-bootstrap-ui/src/lib/services/purchase_credit_memo.ts
import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/api_endpoints";

export const fetchPurchaseCreditMemoDetail = async (
  accessToken: string,
  id: number | string
) => {
  if (!accessToken) throw new Error("Missing access token");
  if (id === null || id === undefined)
    throw new Error("Missing purchase credit memo ID");

  const url = API_ENDPOINTS.PURCHASE_CREDIT_MEMO_DETAIL(id);
  const json = await apiFetch(url, accessToken, { method: "GET" });
  return json;
};
