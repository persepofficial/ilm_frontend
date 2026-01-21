export type PurchaseOrderFormValidation = {
    valid: boolean;
    errors: {
        global: string[];
        header: Record<string, string>;
        lineItems: string[];
    };
};