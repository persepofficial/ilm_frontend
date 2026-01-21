// purchase-order-bootstrap-ui/src/components/PuchaseOrderCreateEditModal/hooks/usePurchaseOrderForm.tsx

import { useState, useMemo, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { useSession } from "next-auth/react";


export function useApprovalRequestModal({ show, onHide, onSend }) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken;
    const [rows,setRows] = useState(false);

    const handleSend = () => {


        onSend()
        onHide()

    }

    // console.log('show',show)

    return {
        show,
        onHide,
        rows,
        handleSend
    };
}
