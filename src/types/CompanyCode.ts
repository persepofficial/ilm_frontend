export type CompanyCode = {
    id: number;
    code: string;
    name?: string | null;
    hidden: boolean;
    created_at?: string;  // if inherited from AuditBaseModel
    updated_at?: string;  // if inherited from AuditBaseModel
  };
  