// src/components/ChipSelectDropdown.tsx
"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Option = { value: string | number; label: string };

type Props = {
  accessToken: string;
  label?: string;
  placeholder?: string;
  filters: any;
  setFilters: (f: any) => void;
  filterKey: string; // e.g. "company_code"
  fetchPageFn: (
    accessToken: string,
    page: number,
    query: string
  ) => Promise<{ rows: Option[]; hasMore: boolean }>;
};

export default function ChipSelectDropdown({
  accessToken,
  label = "Select",
  placeholder = "Type to search…",
  filters,
  setFilters,
  filterKey,
  fetchPageFn,
}: Props) {
  // Refs
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const reqSeqRef = useRef(0);          // increments per request (race guard)
  const loadingRef = useRef(false);     // live loading state for handlers
  const pageRef = useRef(1);            // live page state for handlers

  // State
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [options, setOptions] = useState<Option[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const [selectedMap, setSelectedMap] = useState<Record<string | number, string>>({});

  // Selection from parent filters
  const selectedValues: (string | number)[] = useMemo(
    () => (Array.isArray(filters?.[filterKey]) ? filters[filterKey] : []),
    [filters, filterKey]
  );

  const setSelected = (next: (string | number)[]) =>
    setFilters({ ...filters, [filterKey]: next });

  // Debounce query
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => clearTimeout(t);
  }, [query]);

  // Keep live refs updated
  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  // ——————————————
  // Helpers
  // ——————————————
  const dedupAppend = (prev: Option[], incoming: Option[]) => {
    const seen = new Set(prev.map((o) => String(o.value)));
    const merged = [...prev];
    for (const r of incoming) {
      const key = String(r.value);
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(r);
      }
    }
    return merged;
  };

  const captureSelectedLabels = (rows: Option[]) => {
    const updates: Record<string | number, string> = {};
    for (const r of rows) {
      if (selectedValues.includes(r.value)) updates[r.value] = r.label;
    }
    if (Object.keys(updates).length) {
      setSelectedMap((m) => ({ ...m, ...updates }));
    }
  };

  const startNewSearch = useCallback(async (q: string) => {
    // reset list for new search
    setOptions([]);
    setHasMore(true);
    setHighlight(-1);
    pageRef.current = 1;

    const mySeq = ++reqSeqRef.current;
    setLoading(true);
    try {
      const data = await fetchPageFn(accessToken, 1, q);
      if (mySeq !== reqSeqRef.current) return; // stale
      setOptions(data.rows || []);
      setHasMore(!!data.hasMore);
      pageRef.current = 2;
      captureSelectedLabels(data.rows || []);
    } catch (err) {
      if (mySeq === reqSeqRef.current) {
        console.error("ChipSelect initial load error:", err);
        setOptions([]);
        setHasMore(false);
      }
    } finally {
      if (mySeq === reqSeqRef.current) setLoading(false);
    }
  }, [accessToken, fetchPageFn, selectedValues]);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;
    const nextPage = pageRef.current;
    const mySeq = ++reqSeqRef.current;
    setLoading(true);
    try {
      const data = await fetchPageFn(accessToken, nextPage, debouncedQuery);
      if (mySeq !== reqSeqRef.current) return; // stale
      setOptions((prev) => dedupAppend(prev, data.rows || []));
      setHasMore(!!data.hasMore);
      pageRef.current = nextPage + 1;
      captureSelectedLabels(data.rows || []);
    } catch (err) {
      if (mySeq === reqSeqRef.current) {
        console.error("ChipSelect loadMore error:", err);
        // keep previous state; allow retry on next scroll
      }
    } finally {
      if (mySeq === reqSeqRef.current) setLoading(false);
    }
  }, [accessToken, fetchPageFn, debouncedQuery, hasMore, selectedValues]);

  // ——————————————
  // Lifecycle & Event wiring
  // ——————————————
  // Initial load (empty query)
  useEffect(() => {
    startNewSearch("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload when search changes AND dropdown is open (so typing immediately updates)
  useEffect(() => {
    if (open) startNewSearch(debouncedQuery);
  }, [debouncedQuery, open, startNewSearch]);

  // If user opens with no data loaded yet (rare), ensure we have page 1
  useEffect(() => {
    if (open && options.length === 0 && !loading) startNewSearch(debouncedQuery);
  }, [open, options.length, loading, debouncedQuery, startNewSearch]);

  // Close on outside click
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  // Scroll handler (throttled)
  useEffect(() => {
    const el = listRef.current;
    if (!open || !el) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const { scrollTop, clientHeight, scrollHeight } = el;
        // Trigger when within 40px of bottom
        if (scrollTop + clientHeight >= scrollHeight - 40) {
          void loadMore();
        }
      });
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [open, loadMore]);

  // ——————————————
  // Selection handlers
  // ——————————————
  const addSelected = (opt: Option) => {
    if (selectedValues.includes(opt.value)) return;
    setSelected([...selectedValues, opt.value]);
    setSelectedMap((m) => ({ ...m, [opt.value]: opt.label }));
    setQuery("");
    setHighlight(-1);
  };

  const removeSelected = (v: string | number) => {
    setSelected(selectedValues.filter((x) => x !== v));
    setSelectedMap((m) => {
      const copy = { ...m };
      delete copy[v];
      return copy;
    });
  };

  // Filter out already-selected options from list
  const visibleOptions = useMemo(
    () => options.filter((o) => !selectedValues.includes(o.value)),
    [options, selectedValues]
  );

  // Keyboard
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, visibleOptions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter" && highlight >= 0) {
      e.preventDefault();
      addSelected(visibleOptions[highlight]);
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Backspace" && query.length === 0 && selectedValues.length > 0) {
      removeSelected(selectedValues[selectedValues.length - 1]);
    }
  };

  // ——————————————
  // Render
  // ——————————————
  return (
    <div ref={wrapperRef} className="mb-3 position-relative">
      <label className="form-label fw-semibold">{label}</label>

      <div
        className="form-control d-flex align-items-center flex-wrap gap-2"
        style={{ minHeight: 44, cursor: "text", padding: "6px 8px" }}
        onClick={() => setOpen(true)}
      >
        {selectedValues.map((v) => (
          <span
            key={String(v)}
            className="badge rounded-pill text-bg-primary d-inline-flex align-items-center"
          >
            <span className="me-1">{selectedMap[v] ?? String(v)}</span>
            <button
              type="button"
              className="btn-close btn-close-white btn-sm ms-1"
              aria-label="Remove"
              style={{ filter: "invert(1) opacity(0.85)" }}
              onClick={(e) => {
                e.stopPropagation();
                removeSelected(v);
              }}
            />
          </span>
        ))}

        <input
          className="border-0 flex-grow-1"
          style={{ outline: "none", minWidth: 120 }}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setHighlight(-1);
          }}
          onKeyDown={onKeyDown}
          placeholder={selectedValues.length === 0 ? placeholder : ""}
        />
      </div>

      {open && (
        <div
          ref={listRef}
          className="position-absolute bg-white border rounded w-100 shadow-sm mt-1"
          style={{ zIndex: 1060, maxHeight: 260, overflowY: "auto" }}
          onMouseDown={(e) => e.preventDefault()} // keep input focus
        >
          {!loading && visibleOptions.length === 0 && (
            <div className="p-2 text-muted">No results</div>
          )}

          {visibleOptions.map((opt, idx) => (
            <button
              key={String(opt.value)}
              type="button"
              className={`list-group-item list-group-item-action w-100 text-start ${
                idx === highlight ? "active" : ""
              }`}
              onMouseEnter={() => setHighlight(idx)}
              onMouseDown={() => addSelected(opt)}
              style={{ border: "none" }}
            >
              {opt.label}
            </button>
          ))}

          {loading && <div className="p-2 small text-center text-muted">Loading…</div>}
          {!hasMore && !loading && options.length > 0 && (
            <div className="p-2 small text-center text-secondary">End of list</div>
          )}
        </div>
      )}
    </div>
  );
}
