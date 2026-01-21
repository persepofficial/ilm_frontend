// purchase-order-bootstrap-ui/src/types/SearchSelectModalFetchPageFn.ts
import { SearchSelectModalOption } from "./SearchSelectModalOption";

export type SearchSelectModalFetchPageFn = (
  accessToken: string,
  page: number,
  query: string,
  extraParams?: any,
) => Promise<{ rows: SearchSelectModalOption[]; hasMore: boolean }>;
