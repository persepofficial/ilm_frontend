export type PaymentTerm = {
    id: number;
    code: string;                                   // e.g., "NET30", "COD", "2%10NET30"
    display_name: string;                           // descriptive name
    due_date_calculation?: string | null;           // e.g., "30D", "CM+15D"
    discount_date_calculation?: string | null;      // optional
    discount_percent: string;                       // decimal (as string from DRF)
    calculate_discount_on_credit_memos: boolean;
  
    created_at?: string;                            // from AuditBaseModel
    updated_at?: string;
  };
  