import { useEffect, useState } from "react";
import { getAdminSession } from "../auth/adminAuth";

export function useFinancialData<T>(
  load: (signal: AbortSignal) => Promise<T>,
  queryKey = "",
) {
  const accountKey = getAdminSession()?.accessToken;

  const [state, setState] = useState<{
    data: T | null;
    loading: boolean;
    error: string;
    accountKey: string | undefined;
    queryKey: string;
  }>({
    data: null,
    loading: true,
    error: "",
    accountKey: undefined,
    queryKey: "",
  });

  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setState({
      data: null,
      loading: true,
      error: "",
      accountKey,
      queryKey,
    });

    load(controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setState({
            data,
            loading: false,
            error: "",
            accountKey,
            queryKey,
          });
        }
      })
      .catch(failure => {
        if (!controller.signal.aborted) {
          setState({
            data: null,
            loading: false,
            error: failure instanceof Error
              ? failure.message
              : "Unable to load financial records.",
            accountKey,
            queryKey,
          });
        }
      });

    return () => controller.abort();
  }, [accountKey, queryKey, revision]);

  const current =
    state.accountKey === accountKey &&
    state.queryKey === queryKey;

  return {
    data: current ? state.data : null,
    loading: !current || state.loading,
    error: current ? state.error : "",
    retry: () => setRevision(value => value + 1),
  };
}

export function financialMoney(minor: unknown) {
  if (
    typeof minor !== "number" ||
    !Number.isSafeInteger(minor)
  ) {
    return "—";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}
