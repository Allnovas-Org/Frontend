import { api } from "../lib/axios";

export interface ClientFundingRecord {
    id: string;
    reference: string;
    project: string;
    amount_minor: string;
    currency: string;
    status: "pending" | "verified";
    created_at: string;
    verified_at: string | null;
    environment: "test";
}

export interface ClientBillingData {
    environment: "test";
    currency: string;
    summary: {
        verified_minor: string;
        pending_minor: string;
        verified_count: number;
        pending_count: number;
    };
    transactions: {
        count: number;
        next: boolean;
        previous: boolean;
        results: ClientFundingRecord[];
    };
    capabilities: {
        live_payments: boolean;
        saved_payment_methods: boolean;
        client_wallet: boolean;
        invoices: boolean;
        refund_management: boolean;
    };
}

export const getClientBilling = async (
    page = 1,
    signal?: AbortSignal
): Promise<ClientBillingData> => {
    const { data } = await api.get<ClientBillingData>(
        "/client/settings/billing/",
        { params: { page }, signal }
    );

    return data;
};
