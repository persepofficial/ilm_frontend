export type PurchaseOrderLotLineForm = {
    _uuid: string;

    delete: boolean;
    delete_disabled: boolean;

    type:"po_line" | "gl_account" | "item";
    type_disabled:boolean;

    gl_account: number;
    gl_account_label:string;
    gl_account_disabled:boolean;
  
    item: number;
    item_label: string;
    item_disabled:boolean;

  
    assembly_item: number;
    assembly_item_label: string;
    assembly_item_disabled:boolean;
  
    location_code: number;
    location_code_label: string;
    location_code_disabled: boolean;

    description: string;
    hts_code: string;
  
    quantity: number;

    unit_cost: number;
    unit_cost_disabled:boolean;

    total: number;
    total_disabled:boolean;
  };