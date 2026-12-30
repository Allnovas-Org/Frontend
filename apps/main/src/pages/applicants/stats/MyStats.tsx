import AllnovaPremiumSelect from "../../../../../../shared/ui/PremiumSelect";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
    ArrowLeft, ArrowDownToLine, ArrowUpRight,
    ArrowDownRight, CalendarDays, Eye,
    Wallet, Target, BriefcaseBusiness, Star,
    UsersRound, ChartColumnBig, LayoutDashboard,
    ShoppingBag, RefreshCw, Info, ChevronRight,
    FileText, Globe, CheckCircle2, Clock,
} from "lucide-react";
import { useAuthStore } from "../../../store/useAuthStore";
import { getFreelancerStats } from "./statsService";
import type { StatsReport, Currency } from "./statsService";
import "./my-stats.css";

const tabs = [
    { id: "overview", label: "Overview", Icon: LayoutDashboard },
    { id: "visibility", label: "Visibility", Icon: Eye },
    { id: "proposals", label: "Proposals", Icon: Target },
    { id: "projects", label: "Projects", Icon: BriefcaseBusiness },
    { id: "earnings", label: "Earnings", Icon: Wallet },
    { id: "reputation", label: "Client satisfaction", Icon: Star },
    { id: "services", label: "Services & portfolio", Icon: ShoppingBag },
] as const;

type Tab = typeof tabs[number]["id"];

const periods = [
    ["7", "Last 7 days"],
    ["30", "Last 30 days"],
    ["90", "Last 90 days"],
    ["365", "Last 365 days"],
    ["all", "All time"],
];

function number(value: number | null | undefined) {
    return value == null
        ? "—"
        : new Intl.NumberFormat().format(value);
}

function percent(value: number | null | undefined) {
    return value == null ? "—" : `${value}%`;
}

function money(value: string, currency: Currency) {
    return new Intl.NumberFormat("en", {
        style: "currency",
        currency,
    }).format(Number(value) / 100);
}

function dateLabel(value: string) {
    return new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
    }).format(new Date(value));
}

function Metric({
    label, value, Icon, detail, current, previous,
}: {
    label: string;
    value: string;
    Icon: React.ElementType;
    detail?: string;
    current?: number | null;
    previous?: number | null;
}) {
    const change =
        current != null && previous != null && previous > 0
            ? Math.round((current - previous) / previous * 100)
            : null;

    return (
        <article className="ms-metric">
            <div className="ms-metric-top">
                <span>{label}</span>
                <span className="ms-metric-icon"><Icon size={19}/></span>
            </div>
            <strong className="ms-value">{value}</strong>
            {change !== null && (
                <div className="ms-change">
                    {change >= 0
                        ? <ArrowUpRight size={14}/>
                        : <ArrowDownRight size={14}/>}
                    {change > 0 ? "+" : ""}{change}%
                    <span>vs previous period</span>
                </div>
            )}
            {detail && <small>{detail}</small>}
        </article>
    );
}

function Panel({
    title, subtitle, children,
}: {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
}) {
    return (
        <section className="ms-panel">
            <header className="ms-panel-heading">
                <h2>{title}</h2>
                {subtitle && <p>{subtitle}</p>}
            </header>
            {children}
        </section>
    );
}

function Empty({
    title, description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div className="ms-empty">
            <span><ChartColumnBig size={26} strokeWidth={1.5}/></span>
            <h3>{title}</h3>
            <p>{description}</p>
        </div>
    );
}

type Series = {
    label: string;
    values: number[];
    color: string;
};

function ActivityChart({
    labels, series, format = number,
}: {
    labels: string[];
    series: Series[];
    format?: (value: number) => string;
}) {
    const [active, setActive] = useState<number | null>(null);
    const maximum = Math.max(
        1, ...series.flatMap(item => item.values)
    );

    const hasActivity = series.some(
        item => item.values.some(value => value > 0)
    );

    if (!hasActivity) {
        return (
            <Empty
                title="No recorded activity yet"
                description="Your chart will update as activity is recorded during this period."
            />
        );
    }

    return (
        <div className="ms-chart">
            <div className="ms-legend">
                {series.map(item => (
                    <span key={item.label}>
                        <i style={{ background: item.color }}/>
                        {item.label}
                    </span>
                ))}
            </div>
            <div className="ms-chart-body">
                <div className="ms-chart-axis">
                    {[1, .75, .5, .25, 0].map(value => (
                        <span key={value}>
                            {format(Math.round(maximum * value))}
                        </span>
                    ))}
                </div>
                <div className="ms-chart-plot">
                    <div className="ms-chart-grid">
                        {[0, 1, 2, 3, 4].map(i => <i key={i}/>)}
                    </div>
                    {labels.map((label, index) => (
                        <button
                            type="button"
                            key={index}
                            className="ms-chart-group"
                            onMouseEnter={() => setActive(index)}
                            onMouseLeave={() => setActive(null)}
                            onFocus={() => setActive(index)}
                            onBlur={() => setActive(null)}
                            onClick={() => setActive(
                                active === index ? null : index
                            )}
                            aria-label={[
                                label,
                                ...series.map(
                                    item => `${item.label}: ${format(item.values[index])}`
                                ),
                            ].join(", ")}
                        >
                            <span className="ms-bars">
                                {series.map(item => (
                                    <i
                                        key={item.label}
                                        style={{
                                            background: item.color,
                                            height: `${item.values[index] / maximum * 100}%`,
                                        }}
                                    />
                                ))}
                            </span>
                            <span className="ms-chart-label">{label}</span>
                            {active === index && (
                                <span className="ms-tooltip">
                                    <b>{label}</b>
                                    {series.map(item => (
                                        <span key={item.label}>
                                            {item.label}: {format(item.values[index])}
                                        </span>
                                    ))}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

function Breakdown({
    rows,
}: {
    rows: { label: string; value: number }[];
}) {
    const max = Math.max(1, ...rows.map(row => row.value));

    return (
        <div className="ms-breakdown">
            {rows.map(row => (
                <div key={row.label}>
                    <div className="ms-breakdown-label">
                        <span>{row.label}</span>
                        <strong>{number(row.value)}</strong>
                    </div>
                    <div className="ms-track">
                        <i style={{
                            width: `${row.value / max * 100}%`,
                        }}/>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Unavailable({
    items,
}: {
    items: string[];
}) {
    return (
        <Panel
            title="Additional analytics"
            subtitle="These metrics require additional activity tracking."
        >
            <div className="ms-unavailable">
                {items.map(item => (
                    <div key={item}>
                        <span>{item}</span>
                        <small>Not tracked yet</small>
                    </div>
                ))}
            </div>
        </Panel>
    );
}

function exportReport(report: StatsReport) {
    const rows: string[][] = [
        ["Section", "Metric", "Value"],
        ["Report", "Generated at", report.generated_at],
        ["Report", "Period start", report.period.start || "All time"],
        ["Report", "Period end", report.period.end],
    ];

    const add = (
        section: string,
        values: Record<string, unknown>,
    ) => {
        Object.entries(values).forEach(([key, value]) => {
            if (
                value === null ||
                typeof value === "number" ||
                typeof value === "string"
            ) {
                rows.push([
                    section,
                    key,
                    value === null ? "Unavailable" : String(value),
                ]);
            }
        });
    };

    add("Selected period", report.current);
    if (report.previous) add("Previous period", report.previous);
    add("Current and lifetime snapshots", report.snapshots);
    add("Visibility", report.visibility);
    add("Ratings", report.rating_distribution);

    for (const currency of ["NGN", "USD"] as Currency[]) {
        add(`Earnings ${currency} (minor units)`,
            report.current.earnings[currency]);
    }

    const csv = rows.map(row => row.map(value =>
        '"' + value.replace(/"/g, '""') + '"'
    ).join(",")).join("\n");

    const url = URL.createObjectURL(
        new Blob(["\uFEFF", csv], {
            type: "text/csv;charset=utf-8;",
        })
    );

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `allnova-stats-${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function MyStats() {
    const user = useAuthStore(state => state.user);
    const [tab, setTab] = useState<Tab>("overview");
    const [days, setDays] = useState("30");
    const [currency, setCurrency] = useState<Currency>("USD");

    const query = useQuery({
        queryKey: ["freelancer-stats", user?.id, days],
        queryFn: () => getFreelancerStats(days),
        enabled: Boolean(user?.id),
        staleTime: 60000,
        retry: false,
    });

    const report = query.data;

    const renderDashboard = (r: StatsReport) => {
        const c = r.current;
        const p = r.previous;
        const s = r.snapshots;
        const v = r.visibility;
        const pv = r.previous_visibility;

        const labels = r.activity.map(
            item => dateLabel(item.start)
        );

        const chartNote = `Activity over the last ${r.period.chart_days} days`;

        const activity = (
            <ActivityChart
                labels={labels}
                series={[
                    {
                        label: "Proposals",
                        values: r.activity.map(item => item.proposals),
                        color: "#650b83",
                    },
                    {
                        label: "Contracts",
                        values: r.activity.map(item => item.contracts),
                        color: "#c6a1d6",
                    },
                ]}
            />
        );

        const visibility = (
            <ActivityChart
                labels={labels}
                series={[
                    {
                        label: "Profile visits",
                        values: r.activity.map(item =>
                            item.visibility.profile_views),
                        color: "#650b83",
                    },
                    {
                        label: "Discovery appearances",
                        values: r.activity.map(item =>
                            item.visibility.search_appearances),
                        color: "#bca0ce",
                    },
                ]}
            />
        );

        if (tab === "overview") return (
            <>
                <div className="ms-metrics">
                    <Metric label="Released earnings"
                        value={money(c.earnings[currency].released_minor, currency)}
                        Icon={Wallet}
                        current={Number(c.earnings[currency].released_minor)}
                        previous={p ? Number(p.earnings[currency].released_minor) : null}
                        detail="Recorded milestone releases"/>
                    <Metric label="Profile visits"
                        value={number(v.profile_views)} Icon={Eye}
                        current={v.profile_views}
                        previous={pv?.profile_views}
                        detail="Daily unique client visits"/>
                    <Metric label="Contracts accepted"
                        value={number(c.contracts_accepted)}
                        Icon={BriefcaseBusiness}
                        current={c.contracts_accepted}
                        previous={p?.contracts_accepted}/>
                    <Metric label="Proposal conversion"
                        value={percent(c.proposal_conversion_rate)}
                        Icon={Target}
                        detail="Selected proposal cohort"/>
                    <Metric label="Client rating"
                        value={c.average_rating == null ? "—" : `${c.average_rating} / 5`}
                        Icon={Star}
                        detail={`${c.reviews_received} reviews in this period`}/>
                    <Metric label="Repeat clients"
                        value={percent(s.repeat_client_rate)}
                        Icon={UsersRound}
                        detail="Lifetime accepted contracts"/>
                </div>
                <div className="ms-columns">
                    <Panel title="Business activity" subtitle={chartNote}>
                        {activity}
                    </Panel>
                    <Panel title="Proposal conversion"
                        subtitle="Selected proposal cohort">
                        <Breakdown rows={[
                            {label:"Proposals submitted",value:c.proposals_submitted},
                            {label:"Converted to contracts",value:c.proposals_converted},
                        ]}/>
                    </Panel>
                </div>
                <Panel title="Performance insights"
                    subtitle="Recommendations based on recorded business activity">
                    <div className="ms-insights">
                        {c.proposals_submitted === 0 ? (
                            <div>
                                <Target size={22}/>
                                <span>
                                    <strong>Discover your next opportunity</strong>
                                    <p>No proposals were submitted during this period.</p>
                                    <Link to="/applicants">Explore jobs <ChevronRight size={14}/></Link>
                                </span>
                            </div>
                        ) : (
                            <div>
                                <FileText size={22}/>
                                <span>
                                    <strong>Your proposal activity</strong>
                                    <p>{c.proposals_submitted} proposals submitted and {c.proposals_converted} converted to contracts by the reporting cutoff.</p>
                                </span>
                            </div>
                        )}
                        <div>
                            <Eye size={22}/>
                            <span>
                                <strong>Client discovery</strong>
                                <p>{v.unique_visitors} distinct clients opened your profile during this period.</p>
                            </span>
                        </div>
                        <div>
                            <BriefcaseBusiness size={22}/>
                            <span>
                                <strong>Current workload</strong>
                                <p>You have {s.active_projects} active projects and {s.pending_offers} pending contract offers.</p>
                            </span>
                        </div>
                    </div>
                </Panel>
            </>
        );

        if (tab === "visibility") return (
            <>
                <div className="ms-metrics">
                    <Metric label="Profile visits" value={number(v.profile_views)}
                        Icon={Eye} current={v.profile_views}
                        previous={pv?.profile_views}/>
                    <Metric label="Unique client visitors"
                        value={number(v.unique_visitors)} Icon={UsersRound}/>
                    <Metric label="Discovery appearances"
                        value={number(v.search_appearances)} Icon={Globe}/>
                    <Metric label="Saved by clients"
                        value={number(s.saved_by_clients)} Icon={Star}
                        detail="Current saved profiles"/>
                </div>
                <Panel title="Visibility trends" subtitle={chartNote}>
                    {visibility}
                </Panel>
                <div className="ms-note">
                    <Info size={18}/>
                    <p>Visits and discovery appearances count each client once per day. Discovery measures profiles returned by the discovery API, not confirmed screen impressions. Historical visits before tracking began are unavailable.</p>
                </div>
                <Unavailable items={["Direct client invitations"]}/>
            </>
        );

        if (tab === "proposals") return (
            <>
                <div className="ms-metrics">
                    <Metric label="Submitted proposals"
                        value={number(c.proposals_submitted)} Icon={FileText}
                        current={c.proposals_submitted} previous={p?.proposals_submitted}/>
                    <Metric label="Contract offers"
                        value={number(c.contract_offers)} Icon={BriefcaseBusiness}/>
                    <Metric label="Conversion rate"
                        value={percent(c.proposal_conversion_rate)} Icon={Target}/>
                    <Metric label="Withdrawn proposals"
                        value={number(s.withdrawn_proposals)} Icon={FileText}
                        detail="Current status across all time"/>
                </div>
                <Panel title="Proposal activity" subtitle={chartNote}>
                    {activity}
                </Panel>
                <Panel title="Proposal conversion"
                    subtitle="Contracts accepted by the reporting cutoff">
                    <Breakdown rows={[
                        {label:"Submitted",value:c.proposals_submitted},
                        {label:"Converted",value:c.proposals_converted},
                    ]}/>
                </Panel>
                <Unavailable items={[
                    "Proposal views", "Shortlisted proposals",
                    "Rejected proposals", "Average response time",
                ]}/>
            </>
        );

        if (tab === "projects") return (
            <>
                <div className="ms-metrics">
                    <Metric label="Active projects"
                        value={number(s.active_projects)}
                        Icon={BriefcaseBusiness} detail="Current workload"/>
                    <Metric label="Completed projects"
                        value={number(c.projects_completed)}
                        Icon={CheckCircle2}
                        current={c.projects_completed}
                        previous={p?.projects_completed}/>
                    <Metric label="Completed milestones"
                        value={number(c.milestones_completed)}
                        Icon={Target}/>
                    <Metric label="Approved by deadline"
                        value={percent(c.milestone_approval_rate)}
                        Icon={Clock}
                        detail="Milestone approval date, not submission date"/>
                    <Metric label="Cancelled engagements"
                        value={number(s.cancelled_engagements)}
                        Icon={FileText} detail="All-time current status"/>
                    <Metric label="Pending offers"
                        value={number(s.pending_offers)}
                        Icon={BriefcaseBusiness} detail="Current offers"/>
                </div>
                <Panel title="Project activity" subtitle={chartNote}>
                    <ActivityChart labels={labels} series={[
                        {label:"Accepted contracts",
                         values:r.activity.map(i=>i.contracts),
                         color:"#650b83"},
                        {label:"Completed projects",
                         values:r.activity.map(i=>i.completed),
                         color:"#c6a1d6"},
                    ]}/>
                </Panel>
                <Unavailable items={[
                    "On-time freelancer submission rate",
                    "Historical cancellation rate",
                ]}/>
            </>
        );

        if (tab === "earnings") return (
            <>
                <div className="ms-metrics">
                    <Metric label="Released earnings"
                        value={money(c.earnings[currency].released_minor,currency)}
                        Icon={Wallet}
                        current={Number(c.earnings[currency].released_minor)}
                        previous={p ? Number(p.earnings[currency].released_minor) : null}/>
                    <Metric label="Recorded fee debits"
                        value={money(c.earnings[currency].fee_debits_minor,currency)}
                        Icon={FileText}/>
                </div>
                <Panel title="Earnings performance" subtitle={chartNote}>
                    <ActivityChart labels={labels}
                        format={value => money(String(value),currency)}
                        series={[
                            {label:"Released earnings",
                             values:r.activity.map(i =>
                                 Number(i.earnings[currency].released_minor)),
                             color:"#650b83"},
                        ]}/>
                </Panel>
                <div className="ms-note">
                    <Info size={18}/>
                    <p>Earnings reflect recorded ledger releases, not proposed contract values. Currencies are reported separately. These statistics do not represent your withdrawable balance.</p>
                </div>
                <Unavailable items={[
                    "Revenue by service category",
                    "Average realized project value",
                ]}/>
            </>
        );

        if (tab === "reputation") return (
            <>
                <div className="ms-metrics">
                    <Metric label="Average rating"
                        value={c.average_rating == null ? "—" : `${c.average_rating} / 5`}
                        Icon={Star}/>
                    <Metric label="Reviews received"
                        value={number(c.reviews_received)} Icon={FileText}/>
                    <Metric label="Total clients"
                        value={number(s.total_clients)} Icon={UsersRound}
                        detail="Lifetime accepted contracts"/>
                    <Metric label="Repeat clients"
                        value={percent(s.repeat_client_rate)}
                        Icon={UsersRound}
                        detail={`${s.repeat_clients} returning clients, lifetime`}/>
                </div>
                <Panel title="Rating distribution"
                    subtitle="Reviews received during the selected period">
                    {c.reviews_received === 0 ? (
                        <Empty title="No reviews in this period"
                            description="Client reviews will appear here after completed engagements receive feedback."/>
                    ) : (
                        <Breakdown rows={[5,4,3,2,1].map(rating => ({
                            label:`${rating} star${rating===1?"":"s"}`,
                            value:r.rating_distribution[String(rating)] || 0,
                        }))}/>
                    )}
                </Panel>
                <Unavailable items={["Average message response time"]}/>
            </>
        );

        return (
            <>
                <div className="ms-metrics">
                    <Metric label="Published services"
                        value={number(s.published_services)}
                        Icon={ShoppingBag} detail="Current catalogue"/>
                    <Metric label="Portfolio projects"
                        value={number(s.portfolio_projects)}
                        Icon={BriefcaseBusiness} detail="Current portfolio"/>
                </div>
                <Panel title="Service and portfolio activity"
                    subtitle="Detailed engagement analytics">
                    <Empty title="Individual content tracking is not connected"
                        description="Service and portfolio performance will appear here when individual content events are recorded."/>
                </Panel>
                <Unavailable items={[
                    "Service impressions", "Service views",
                    "Service enquiries", "Service orders",
                    "Portfolio views", "Top-performing content",
                ]}/>
            </>
        );
    };

    return (
        <div className="ms-page">
            <div className="ms-container">
                <Link className="ms-back" to="/applicants">
                    <ArrowLeft size={17}/> Back to dashboard
                </Link>
                <header className="ms-heading">
                    <div>
                        <div className="ms-eyebrow">PERFORMANCE ANALYTICS</div>
                        <h1>My stats</h1>
                        <p>Understand your performance and grow your freelance business.</p>
                    </div>
                    <button className="ms-export"
                        disabled={!report || query.isFetching}
                        onClick={() => report && exportReport(report)}>
                        <ArrowDownToLine size={17}/> Export report
                    </button>
                </header>
                <div className="ms-toolbar">
                    <div className="ms-toolbar-title">
                        <ChartColumnBig size={18}/>
                        <span>Performance report</span>
                    </div>
                    <div className="ms-controls">
                        <label>
                            <CalendarDays size={16}/>
                            <AllnovaPremiumSelect aria-label="Reporting period"
                                value={days}
                                onChange={e=>setDays(e.target.value)}>
                                {periods.map(([value,label])=>(
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </AllnovaPremiumSelect>
                        </label>
                        <label>
                            <Wallet size={16}/>
                            <AllnovaPremiumSelect aria-label="Reporting currency"
                                value={currency}
                                onChange={e=>setCurrency(e.target.value as Currency)}>
                                <option value="USD">USD</option>
                                <option value="NGN">NGN</option>
                            </AllnovaPremiumSelect>
                        </label>
                        <button className="ms-refresh"
                            aria-label="Refresh statistics"
                            disabled={query.isFetching}
                            onClick={()=>void query.refetch()}>
                            <RefreshCw size={17}
                                className={query.isFetching?"ms-spinning":""}/>
                        </button>
                    </div>
                </div>
                <nav className="ms-tabs" aria-label="Analytics sections">
                    {tabs.map(({id,label,Icon})=>(
                        <button key={id}
                            type="button"
                            aria-pressed={tab===id}
                            className={tab===id?"active":""}
                            onClick={()=>setTab(id)}>
                            <Icon size={17} strokeWidth={1.8}/>
                            {label}
                        </button>
                    ))}
                </nav>

                {query.isPending ? (
                    <div className="ms-metrics" role="status"
                        aria-label="Loading analytics">
                        {Array.from({length:6},(_,i)=>(
                            <div key={i} className="ms-skeleton"/>
                        ))}
                    </div>
                ) : query.isError ? (
                    <Panel title="Could not load your statistics">
                        <p>Your performance report is temporarily unavailable.</p>
                        <button className="ms-export"
                            onClick={()=>void query.refetch()}>
                            <RefreshCw size={16}/> Try again
                        </button>
                    </Panel>
                ) : report ? (
                    <div className="ms-content">
                        {renderDashboard(report)}
                        <footer className="ms-footer">
                            <span>Updated {new Date(report.generated_at).toLocaleString()}</span>
                            <span>Based on recorded Allnova activity</span>
                        </footer>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
