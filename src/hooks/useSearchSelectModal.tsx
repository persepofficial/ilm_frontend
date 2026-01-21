// purchase-order-bootstrap-ui/src/hooks/useSearchSelectModal.tsx
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import type { SearchSelectModalOption, SearchSelectModalFetchPageFn } from "@/types";

export function useSearchSelectModal(fetchPage: SearchSelectModalFetchPageFn, show: boolean, extraParams?: any) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken;
    const [query, setQuery] = useState("");
    const [rows, setRows] = useState<SearchSelectModalOption[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);

    const scrollRef = useRef<HTMLDivElement>(null);
    const debounceTimer = useRef<NodeJS.Timeout | null>(null);

    // z-index adjustment for nested modals
    useEffect(() => {
        if (!show) return;
        const fullscreen = document.querySelector(".modal.show") as HTMLElement | null;
        const backdrop = document.querySelector(".modal-backdrop.show") as HTMLElement | null;
        if (fullscreen) fullscreen.style.zIndex = "900";
        if (backdrop) backdrop.style.zIndex = "890";
        return () => {
            if (fullscreen) fullscreen.style.zIndex = "";
            if (backdrop) backdrop.style.zIndex = "";
        };
    }, [show]);

    // debounce search
    useEffect(() => {
        if (!show) return;
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => loadPage(1, query), 300);
    }, [query, show]);

    // fetch page
    const loadPage = async (pageNum: number, search: string, append = false) => {
        setLoading(true);
        try {
            const { rows: newRows, hasMore } = await fetchPage(accessToken, pageNum, search, extraParams);

            setRows((prev) => {
                const combined = append ? [...prev, ...newRows] : newRows;
                const unique = Array.from(
                    new Map(combined.map((r) => [r.value, r])).values()
                );
                return unique;
            });


            setPage(pageNum);
            setHasMore(hasMore);
        } finally {
            setLoading(false);
        }
    };

    // infinite scroll
    useEffect(() => {
        const div = scrollRef.current;
        if (!div) return;
        const handleScroll = () => {
            if (loading || !hasMore) return;
            if (div.scrollTop + div.clientHeight >= div.scrollHeight - 30) {
                loadPage(page + 1, query, true);
            }
        };
        div.addEventListener("scroll", handleScroll);
        return () => div.removeEventListener("scroll", handleScroll);
    }, [page, hasMore, loading, query]);

    // initial load
    useEffect(() => {
        if (show && accessToken) loadPage(1, "");
    }, [show,accessToken]);

    return {
        query,
        setQuery,
        rows,
        loading,
        scrollRef,
    };
}
