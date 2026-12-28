import { api } from "../../../lib/axios";

export type Currency = "USD" | "NGN";

type Earnings = Record<Currency, {
    released_minor: string;
    fee_debits_minor: string;
}>;

type Summary = {
    proposals_submitted: number;
    proposals_converted: number;
    proposal_conversion_rate: number | null;
    contract_offers: number;
    contracts_accepted: number;
    projects_completed: number;
    milestones_completed: number;
    milestones_approved_by_deadline: number;
    milestone_approval_rate: number | null;
    reviews_received: number;
    average_rating: number | null;
    earnings: Earnings;
};

type Visibility = {
    profile_views: number;
    unique_visitors: number;
    search_appearances: number;
    counting_method: string;
};

export type StatsReport = {
    schema_version: number;
    generated_at: string;
    period: {
        days: number | null;
        start: string | null;
        end: string;
        chart_days: number;
    };
    current: Summary;
    previous: Summary | null;
    visibility: Visibility;
    previous_visibility: Visibility | null;
    snapshots: {
        active_projects: number;
        pending_offers: number;
        withdrawn_proposals: number;
        cancelled_engagements: number;
        declined_offers: number;
        saved_by_clients: number;
        total_clients: number;
        repeat_clients: number;
        repeat_client_rate: number | null;
        portfolio_projects: number;
        published_services: number;
        draft_services: number;
    };
    rating_distribution: Record<string, number>;
    activity: {
        start: string;
        end: string;
        proposals: number;
        contracts: number;
        completed: number;
        earnings: Earnings;
        visibility: Visibility;
    }[];
};


export async function getFreelancerStats(
    days: string
): Promise<StatsReport> {
    const response = await api.get<StatsReport>(
        "/freelance/stats/",
        { params: { days } }
    );

    return response.data;
}
