// purchase-order-bootstrap-ui/src/types/SearchSelectModalProps.ts

import { SearchSelectModalFetchPageFn } from "./SearchSelectModalFetchPageFn";
import { SearchSelectModalOption } from "./SearchSelectModalOption";


export type SearchSelectModalProps = {
  show: boolean;
  title: string;
  fetchPage: SearchSelectModalFetchPageFn;
  onSelect: (opt: SearchSelectModalOption) => void;
  onHide?: () => void;
  extraParams?: any;  // ✅ OPTIONAL — won’t break anything
};