import { Badge } from "react-bootstrap";

export const STATUS_VARIANT_MAP: Record<string, string> = {
  draft: "secondary",
  proposed: "info",
  pending: "warning",
  approved: "success",
  rejected: "danger",
  closed: "dark",
  open: "primary",
};

export function getStatusVariant(status?: string): string {
  if (!status) return "secondary";
  return STATUS_VARIANT_MAP[status.toLowerCase()] || "secondary";
}

export function StatusBadge({ status }: { status?: string }) {
  const variant = getStatusVariant(status);
  const label = status ? status.toLocaleUpperCase() : "UNKNOWN";

  return <Badge bg={variant}>{label}</Badge>;
}
