// purchase-order-bootstrap-ui/src/types/PurchaseOrderLotLinePayload.ts
export interface PurchaseOrderLotLinePayload {
    id?: number;
    sequence?: number;
    po_line_item:number;
    line_type: string;
    item: any;
    assembly_item: any;
    gl_account: any;
    location_code: string;
    hts_code: string;
    description: string;
    quantity: number;
    direct_unit_cost: number;
    amount_excluding_tax: number;
    amount_including_tax: number;
    net_amount: number;
  }
