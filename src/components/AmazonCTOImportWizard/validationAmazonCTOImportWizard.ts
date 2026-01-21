const MAX_CSV_SIZE_BYTES = 10 * 1024 * 1024;

export const AMAZON_CTO_IMPORT_FIELDS = ["SKU", "Quantity", "UnitCost", "Date", "Vendor"] as const;

export type AmazonCTOImportField = (typeof AMAZON_CTO_IMPORT_FIELDS)[number];

export function validateCSVFile(file: File): string | null {
  if (!file) {
    return "No file was provided.";
  }

  if (!file.name.toLowerCase().endsWith(".csv")) {
    return "Please upload a .csv file.";
  }

  if (file.size > MAX_CSV_SIZE_BYTES) {
    return "File size must be under 10MB.";
  }

  return null;
}

export function validateMappings(headers: string[], mappings: Record<string, string>): string[] {
  const errors: string[] = [];

  for (const field of AMAZON_CTO_IMPORT_FIELDS) {
    const mappedValue = (mappings[field] ?? "").trim();

    if (!mappedValue || mappedValue === "Ignore") {
      errors.push(`${field} must be mapped to a CSV column.`);
      continue;
    }

    if (!headers.includes(mappedValue)) {
      errors.push(`${field} is mapped to a column that no longer exists.`);
    }
  }

  return errors;
}

export function validateRows(rows: Record<string, unknown>[]): {
  valid: number;
  warnings: number;
} {
  let valid = 0;
  let warnings = 0;

  rows.forEach((row) => {
    const hasRequiredColumns = AMAZON_CTO_IMPORT_FIELDS.every((field) => {
      const value = row[field];
      if (value === undefined || value === null) {
        return false;
      }

      if (typeof value === "string" && value.trim().length === 0) {
        return false;
      }

      return String(value).trim().length > 0;
    });

    if (hasRequiredColumns) {
      valid += 1;
    } else {
      warnings += 1;
    }
  });

  return { valid, warnings };
}
