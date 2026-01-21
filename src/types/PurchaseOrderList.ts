import {CompanyCode} from "types/CompanyCode"
import {PaymentTerm} from "types/PaymentTerm"
import {Vendor} from "types/Vendor"

export type PurchaseOrderList = {
    id: number;
    number: string;
    vendor_name: string;
    company_code: CompanyCode;
    status: string;
    order_date?: string;
    posting_date?: string;
    total_amount?: number | string;
    payment_terms: PaymentTerm;
    vendor: Vendor;
};
