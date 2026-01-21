
// purchase-order-bootstrap-ui/src/types/PurchaseOrderFilters.tsx
export type PurchaseOrderFilters = {
    order_date_from: string;
    order_date_to: string;
    total_amount_min: string;
    total_amount_max: string;
    search: string;
    status: string;
    company_code: [];
    vendor: string;
    country:[];
  };
