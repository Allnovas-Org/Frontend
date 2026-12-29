export type RevenuePoint = {
  label: string;
  revenue: number;
  expenses: number;
  profit: number;
};

const withProfit = (
  points: Omit<RevenuePoint, "profit">[],
): RevenuePoint[] =>
  points.map((point) => ({
    ...point,
    profit: point.revenue - point.expenses,
  }));

export const dashboardFinance = {
  Day: withProfit([
    { label: "9 AM", revenue: 420, expenses: 260 },
    { label: "11 AM", revenue: 680, expenses: 410 },
    { label: "1 PM", revenue: 510, expenses: 390 },
    { label: "3 PM", revenue: 860, expenses: 500 },
    { label: "5 PM", revenue: 720, expenses: 460 },
    { label: "7 PM", revenue: 940, expenses: 570 },
  ]),
  Week: withProfit([
    { label: "Mon", revenue: 1800, expenses: 1220 },
    { label: "Tue", revenue: 2250, expenses: 1540 },
    { label: "Wed", revenue: 1960, expenses: 1430 },
    { label: "Thu", revenue: 2780, expenses: 1810 },
    { label: "Fri", revenue: 2410, expenses: 1620 },
    { label: "Sat", revenue: 1480, expenses: 1090 },
    { label: "Sun", revenue: 1710, expenses: 1180 },
  ]),
  Month: withProfit([
    { label: "Jan", revenue: 12000, expenses: 9000 },
    { label: "Feb", revenue: 14500, expenses: 10400 },
    { label: "Mar", revenue: 13200, expenses: 9800 },
    { label: "Apr", revenue: 18100, expenses: 12600 },
    { label: "May", revenue: 16800, expenses: 11900 },
    { label: "Jun", revenue: 19400, expenses: 13200 },
    { label: "Jul", revenue: 17300, expenses: 12400 },
    { label: "Aug", revenue: 21100, expenses: 14500 },
    { label: "Sep", revenue: 18700, expenses: 13200 },
    { label: "Oct", revenue: 22400, expenses: 15300 },
    { label: "Nov", revenue: 23800, expenses: 16100 },
    { label: "Dec", revenue: 20500, expenses: 14200 },
  ]),
} satisfies Record<"Day" | "Week" | "Month", RevenuePoint[]>;

export type DashboardRevenuePeriod = keyof typeof dashboardFinance;

export const dashboardInternshipApplications = [
  { id: "intern-1", learner: "Ada Field", role: "Product Design Intern", company: "Northstar Studio" },
  { id: "intern-2", learner: "Mika Lane", role: "Frontend Intern", company: "Squareleaf" },
  { id: "intern-3", learner: "Sam River", role: "Data Analyst Intern", company: "Brightspace" },
  { id: "intern-4", learner: "Robin Hart", role: "UX Research Intern", company: "Orchard" },
  { id: "intern-5", learner: "Alex Rowan", role: "Software Engineering Intern", company: "Cloudline" },
];
