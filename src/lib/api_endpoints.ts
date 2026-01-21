// purchase-order-bootstrap-ui/src/lib/api_endpoints.ts
// Centralized API endpoint definitions for clarity & reuse

export const API_ENDPOINTS = {
  // 🔹 Purchase Orders
  PURCHASE_ORDER_LIST: "/purchase-management/purchase-order/list/",
  PURCHASE_ORDER: "/purchase-management/purchase-order/",
  PURCHASE_ORDER_DETAIL: (id: number | string) => `/purchase-management/purchase-order/${id}/`,
  PURCHASE_ORDER_REPORT: "/purchase-management/purchase-order/report/",
  REPORTS_PO_TRACKER: "/reports/po-tracker/",
  PURCHASE_ORDER_LINE_AVAILABLE: (id: number | string) => `/purchase-management/purchase-order/${id}/available-lines/`,
  
  PURCHASE_ORDER_LOT: '/purchase-management/purchase-order-lot/',
  PURCHASE_ORDER_LOT_DETAIL: (id: number | string) => `/purchase-management/purchase-order-lot/${id}/`,

  VENDOR_AVAILABLE_LOT_LINES: (vendorId: number | string) => `/purchase-management/vendor/${vendorId}/available-lot-lines/`,
  VENDOR_CREDIT_MEMO_LOT_LINES: (vendorId: number | string) => `/purchase-management/vendor/${vendorId}/credit-memo-lot-lines/`,

  ITEM_LEDGER_AVAILABLE_LOT_LINES: (vendorId: number | string) => `/item-ledger/vendor/${vendorId}/available-lot-lines/`,
  ITEM_LEDGER_ENTRY: "/item-ledger/ledger-entry/",
  ITEM_LEDGER_ENTRY_DETAIL: (id: number | string) => `/item-ledger/ledger-entry/${id}/`,

  PURCHASE_INVOICE: "/transactions/purchase-invoice/",
  PURCHASE_INVOICE_DETAIL: (id: number | string) => `/transactions/purchase-invoice/${id}/`,
  PURCHASE_CREDIT_MEMO: "/transactions/purchase-credit-memo/",
  PURCHASE_CREDIT_MEMO_DETAIL: (id: number | string) => `/transactions/purchase-credit-memo/${id}/`,
  VENDOR_PAYMENT: "/transactions/vendor-payment/",
  VENDOR_PAYMENT_DETAIL: (id: number | string) => `/transactions/vendor-payment/${id}/`,
  VENDOR_OUTSTANDING: (vendorId: number | string) => `/transactions/vendor-payment/vendor/${vendorId}/outstanding/`,


  COMPANY_CODE_LIST: "/company-codes/",

  VENDOR_LIST: "/vendors/",
  VENDOR_COUNTRY_LIST: "vendors/country",

  PAYMENT_TERM_LIST: "/payment-terms/",

  USER_LIST: "/users/",

  ITEM_LIST: "/items/",

  ACCOUNT_LIST: "/accounts/",

  LOCATION_CODE_LIST: "/location-codes/",

  ITEM_OPTION_LIST: "/items/options/",
  LOCATION_CODE_OPTION_LIST: "/location-codes/options/",

  // 🔹 Transactions
  PURCHASE_INVOICES: "/transactions/",
  // PURCHASE_INVOICE_DETAIL: (id: number | string) => `/transactions/${id}/`,
  AVAILABLE_LINES_FOR_VENDOR: (vendorId: number | string) =>
    `/transactions/purchase-invoice/vendor/${vendorId}/available-lines/`,

  // 🔹 Users
  USERS: "/users/",
  USER_DETAIL: (id: number | string) => `/users/${id}/`,

  // 🔹 Vendor & Metadata
  VENDORS: "/vendors/",
  COMPANIES: "/companies/",
  PAYMENT_TERMS: "/payment-terms/",
};
