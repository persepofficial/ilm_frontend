export type PurchaseOrderDetail = {
    id: number;
    number: string;
    vendor_name: string;
    company_code_name: string;
    status: string;
    order_date?: string;
    posting_date?: string;
    total_amount?: number | string;
    payment_terms_code: string;
    vendor_country: string;
};
