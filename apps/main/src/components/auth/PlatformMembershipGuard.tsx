import * as React from "react";
import { useEffect, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api } from "../../lib/axios";
import { useAuthStore } from "../../store/useAuthStore";

type Membership = {
  account_id: string;
  roles: Record<string, { status: string }>;
  freelance: {
    role: "Freelancer" | "Client" | null;
    status: "active" | "not_registered" | "onboarding_required";
  };
};

export default function PlatformMembershipGuard({
  children,
}: {
  children: ReactNode;
}) {
  const location = useLocation();
  const { user, token, logout } = useAuthStore();
  const [result, setResult] = useState<{
    key: string;
    data: Membership;
  } | null>(null);
  const [failure, setFailure] = useState("");
  const [revision, setRevision] = useState(0);

  const key = [
    token,
    user?.id,
    user?.userType,
    user?.profileCompleted,
    revision,
  ].join(":");

  useEffect(() => {
    const controller = new AbortController();

    setFailure("");

    api.get<Membership>("/auth/platforms/", {
      signal: controller.signal,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;

      if (String(data.account_id) !== String(user?.id)) {
        throw new Error("Account verification failed.");
      }

      if (!["active", "not_registered", "onboarding_required"].includes(
        data.freelance.status
      )) {
        throw new Error("Invalid membership status.");
      }

      setResult({ key, data });
    }).catch(() => {
      if (!controller.signal.aborted) {
        setFailure("We could not verify your Freelance registration.");
      }
    });

    return () => controller.abort();
  }, [key, user?.id]);

  if (failure) {
    return (
      <div className="mx-auto max-w-md px-5 py-16 text-center">
        <p role="alert" className="text-sm text-slate-600">{failure}</p>

        <button
          type="button"
          onClick={() => {
            setFailure("");
            setRevision((value) => value + 1);
          }}
          className="mt-4 font-semibold text-purple-700"
        >
          Try again
        </button>

        <button
          type="button"
          onClick={() => void logout()}
          className="ml-5 text-sm text-slate-500"
        >
          Sign out
        </button>
      </div>
    );
  }

  if (!result || result.key !== key) {
    return (
      <div role="status" className="px-4 py-12 text-center text-sm text-slate-500">
        Checking your Allnova account...
      </div>
    );
  }

  const membership = result.data.freelance;
  const path = location.pathname.replace(/\/+$/, "");

  if (membership.status === "not_registered") {
    if (path !== "/join-freelance") {
      return <Navigate to="/join-freelance" replace />;
    }

    return <>{children}</>;
  }

  if (
    membership.role !== "Freelancer" &&
    membership.role !== "Client"
  ) {
    return <p role="alert">Unable to verify your platform role.</p>;
  }

  if (membership.role !== user?.userType) {
    return (
      <div className="p-8 text-center">
        <p>Your account has changed. Please sign in again.</p>
        <button
          type="button"
          onClick={() => void logout()}
          className="mt-4 text-purple-700"
        >
          Sign out
        </button>
      </div>
    );
  }

  const requested = new URLSearchParams(location.search).get("workspace");

  if (
    path === "/join-freelance" &&
    (requested === "Freelancer" || requested === "Client")
  ) {
    const target = result.data.roles?.[requested];

    if (target?.status === "not_registered") {
      return <>{children}</>;
    }

    if (requested === membership.role) {
      return (
        <Navigate
          to={
            membership.status === "onboarding_required"
              ? "/profile-completion"
              : requested === "Freelancer"
                ? "/applicants"
                : "/clients"
          }
          replace
        />
      );
    }

    // A different existing role must be activated before
    // accessing its role-specific dashboard.
    return (
      <Navigate
        to={
          membership.status === "onboarding_required"
            ? "/profile-completion"
            : membership.role === "Freelancer"
              ? "/applicants"
              : "/clients"
        }
        replace
      />
    );
  }

  if (membership.status === "onboarding_required") {
    if (path !== "/profile-completion") {
      return <Navigate to="/profile-completion" replace />;
    }

    return <>{children}</>;
  }

  if (path === "/join-freelance") {
    return (
      <Navigate
        to={membership.role === "Freelancer" ? "/applicants" : "/clients"}
        replace
      />
    );
  }

  return <>{children}</>;
}
