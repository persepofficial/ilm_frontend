// purchase-order-bootstrap-ui/src/types/PurchaseInvoiceHeaderFormProps.ts
import { SearchSelectModalFetchPageFn } from "./SearchSelectModalFetchPageFn";
import { SearchSelectModalProps } from "./SearchSelectModalProps";
import {PurchaseOrderFormValidation} from "@/types/PurchaseOrderFormValidation"

export type PurchaseInvoiceHeaderFormProps = {
  header: any;
  setHeader: (h: any) => void;
  validationErrors: PurchaseOrderFormValidation;
  openSearchModal: (config: SearchSelectModalProps) => void;
  fetchCompanyCodes:SearchSelectModalFetchPageFn;
  fetchVendors: SearchSelectModalFetchPageFn;
  fetchPaymentTerms: SearchSelectModalFetchPageFn;
};