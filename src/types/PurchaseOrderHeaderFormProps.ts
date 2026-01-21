import { SearchSelectModalFetchPageFn } from "./SearchSelectModalFetchPageFn";
import { SearchSelectModalProps } from "./SearchSelectModalProps";
import {PurchaseOrderFormValidation} from "@/types/PurchaseOrderFormValidation"

export type PurchaseOrderHeaderFormProps = {
  header: any;
  setHeader: (h: any) => void;
  validationErrors: PurchaseOrderFormValidation;
  openSearchModal: (config: SearchSelectModalProps) => void;
  fetchCompanyCodes: SearchSelectModalFetchPageFn;
  fetchVendors: SearchSelectModalFetchPageFn;
  fetchUsers:SearchSelectModalFetchPageFn;
  fetchPaymentTerms: SearchSelectModalFetchPageFn;
};