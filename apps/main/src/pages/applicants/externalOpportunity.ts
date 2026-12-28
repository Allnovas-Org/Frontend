import type { ExternalOpportunity } from "../../services/jobs.service";

export const getExternalApplicationUrl = (
  opportunity?: ExternalOpportunity,
): string | null => {
  if (!opportunity || opportunity.source !== "himalayas") {
    return null;
  }

  try {
    const url = new URL(opportunity.application_url);

    if (
      url.protocol !== "https:" ||
      !["himalayas.app", "www.himalayas.app"].includes(url.hostname) ||
      url.username ||
      url.password ||
      url.port
    ) {
      return null;
    }

    return opportunity.application_url;
  } catch {
    return null;
  }
};

export const externalCompensation = (
  opportunity: ExternalOpportunity,
): string => {
  const { minimum, maximum, currency, period } =
    opportunity.compensation;

  if (!currency || !period) {
    return "Compensation not specified";
  }

  const format = (value: string | null) => {
    if (value === null) return null;

    const amount = Number(value);

    if (!Number.isFinite(amount) || amount < 0) return null;

    return amount.toLocaleString();
  };

  const low = format(minimum);
  const high = format(maximum);

  const periods: Record<string, string> = {
    hourly: "/ hour",
    daily: "/ day",
    weekly: "/ week",
    monthly: "/ month",
    annual: "/ year",
    yearly: "/ year",
  };

  const suffix = periods[period];

  if ((!low && !high) || !suffix) {
    return "Compensation not specified";
  }

  if (low && high && low !== high) {
    return `${currency} ${low} – ${high} ${suffix}`;
  }

  if (low && high) {
    return `${currency} ${low} ${suffix}`;
  }

  if (low) return `From ${currency} ${low} ${suffix}`;

  return `Up to ${currency} ${high} ${suffix}`;
};
