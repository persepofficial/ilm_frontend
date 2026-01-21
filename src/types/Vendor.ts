export type Vendor = {
    id: number;
    number: string;                         // Vendor code or number
    display_name: string;                   // Display name shown on POs
  
    address_line1?: string | null;
    address_line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  
    phone_number?: string | null;
    email?: string | null;
    website?: string | null;
  
    tax_registration_number?: string | null;
    currency_id?: string | null;            // UUID
    currency_code?: string | null;          // e.g., "USD"
    irs_1099_code?: string | null;
  
    payment_terms?: number | null;          // Foreign key → PaymentTerm.id
    payment_method_id?: string | null;      // UUID reference
    tax_liable: boolean;
    blocked: "" | "Payment" | "All";
    balance: string;                        // Decimal as string from DRF
  
    created_at?: string;                    // from AuditBaseModel
    updated_at?: string;
  };
  