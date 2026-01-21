// purchase-order-bootstrap-ui/src/types/SearchModalState.ts
import { SearchSelectModalFetchPageFn } from "./SearchSelectModalFetchPageFn";

export type SearchModalState = {
    show: boolean;
    title: string;
    fetchPage: SearchSelectModalFetchPageFn | null;
    onSelect: ((opt: any) => void) | null;
    extraParams?: any;   // ✅ <- REQUIRED
  };