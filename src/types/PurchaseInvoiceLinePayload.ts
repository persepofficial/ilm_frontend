export interface PurchaseInvoiceLinePayload {
    id?: number;
    sequence?: number;
    line_type: string;
    purchase_order_lot_line_id: number;
    item: any;
    assembly_item: any;
    gl_account: any;
    hts_code: string;
    description: string;
    quantity: number;
    direct_unit_cost: number;
    amount_excluding_tax: number;
    amount_including_tax: number;
    net_amount: number;
  }
  
