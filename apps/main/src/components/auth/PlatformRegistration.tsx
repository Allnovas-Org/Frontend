import { AllnovaSignatureArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import * as React from "react";
import { useState } from "react";
import { BriefcaseBusiness, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/axios";
import { useAuthStore } from "../../store/useAuthStore";

type Role = "Freelancer" | "Client";

export default function PlatformRegistration() {
  const navigate = useNavigate();
  const { user, token, fetchUser, logout } = useAuthStore();
  const [role, setRole] = useState<Role | null>(() => {
    const requested = new URLSearchParams(window.location.search).get("workspace");
    return requested === "Freelancer" || requested === "Client"
      ? requested : null;
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function activate() {
    if (busy || !token || !role) return;

    setBusy(true);
    setError("");

    try {
      const response = await api.post("/auth/platforms/freelance/activate/", {
        role,
      });

      await fetchUser();

      const current = useAuthStore.getState();

      if (
        current.token !== token ||
        current.user?.userType !== role
      ) {
        throw new Error("Please sign in again to continue.");
      }

      navigate(
        response.data.freelance.status === "active"
          ? role === "Freelancer" ? "/applicants" : "/clients"
          : "/profile-completion",
        { replace: true }
      );
    } catch (failure) {
      const message = (failure as { message?: string })?.message;

      setError(
        message || "Unable to activate your profile. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[80vh] bg-[#faf7fc] px-4 py-12 flex items-center justify-center">
      <section className="w-full max-w-xl rounded-3xl border border-purple-100 bg-white p-6 shadow-xl shadow-purple-900/5 sm:p-10">
        <div className="mb-6 inline-flex rounded-full bg-purple-50 px-4 py-2 text-xs font-semibold text-purple-700">
          ONE ALLNOVA ACCOUNT
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Your next opportunity starts here.
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          Welcome{user?.firstName ? `, ${user.firstName}` : ""}.
          You already have an Allnova account. Complete your
          Freelance registration to get started.
        </p>

        <div className="mt-8 space-y-3">
          {([
            {
              value: "Freelancer",
              title: "Work as a Freelancer",
              description: "Showcase your skills, find projects and grow your career.",
              Icon: BriefcaseBusiness,
            },
            {
              value: "Client",
              title: "Hire talented professionals",
              description: "Find skilled talent and bring your projects to life.",
              Icon: Users,
            },
          ] as const).map(({ value, title, description, Icon }) => (
            <button
              key={value}
              type="button"
              disabled={busy}
              aria-pressed={role === value}
              onClick={() => setRole(value)}
              className={`flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition ${
                role === value
                  ? "border-purple-600 bg-purple-50"
                  : "border-slate-100 hover:border-purple-200"
              }`}
            >
              <span className="rounded-xl bg-white p-3 text-purple-700">
                <Icon size={24} />
              </span>

              <span className="flex-1">
                <span className="block font-semibold text-slate-900">
                  {title}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                  {description}
                </span>
              </span>

              <span className={`h-5 w-5 rounded-full border-2 ${
                role === value
                  ? "border-purple-600 bg-purple-600 ring-2 ring-purple-200"
                  : "border-slate-300"
              }`} />
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={busy || !role}
          onClick={() => void activate()}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#8700D4] px-5 py-4 font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Setting up your account..." : "Continue registration"}
          <ArrowRight size={18} />
        </button>

        <p className="mt-5 text-center text-xs leading-relaxed text-slate-500">
          Your existing Learning profile, courses and achievements
          will remain unchanged.
        </p>

        <div className="mt-6 flex justify-center gap-5 text-sm">
          <a href="https://learn.allnovas.com" className="font-medium text-purple-700">
            Return to Learning
          </a>

          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              await logout();
              navigate("/", { replace: true });
            }}
            className="text-slate-500"
          >
            Sign out
          </button>
        </div>
      </section>
    </main>
  );
}
