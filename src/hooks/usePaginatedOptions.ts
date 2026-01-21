import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";

export function usePaginatedOptions(endpoint: string, accessToken?: string) {
  const [options, setOptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState("");

  const fetchPage = async (pageNum = 1, query = "") => {
    try {
      setLoading(true);
      const url = `${endpoint}?limit=20&page=${pageNum}${query ? `&search=${encodeURIComponent(query)}` : ""}`;
      const res = await apiFetch(url, accessToken);
      const results = Array.isArray(res) ? res : res.results || res.data || [];
      if (results.length < 20) setHasMore(false);
      setOptions((prev) => {
        const seen = new Set(prev.map((o) => o.value));
        const newOnes = results.filter((r: any) => !seen.has(r.id));
        return [
          ...prev,
          ...newOnes.map((r: any) => ({
            value: r.id,
            label: r.label || `${r.number || r.code} — ${r.display_name || r.name || ""}`,
            number: r.number,
            display_name: r.display_name,
          })),
        ];
      });
    } finally {
      setLoading(false);
    }
  };

  // initial load
  useEffect(() => {
    if (accessToken) fetchPage(1);
  }, [endpoint, accessToken]);

  return {
    options,
    loading,
    hasMore,
    page,
    setPage,
    setOptions,
    setHasMore,
    fetchPage,
    setSearch,
  };
}
