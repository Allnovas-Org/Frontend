import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { ShieldCheck, ShieldAlert, Award } from "lucide-react";

type Verification = {
  valid: boolean;
  status: "issued" | "revoked" | "not_found";
  title?: string;
  kind?: string;
  issuer_name?: string;
  issued_at?: string;
  verification_id?: string;
  recipient_matches?: boolean;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function verify(
  id: string,
  signal: AbortSignal,
  recipient?: string
): Promise<Verification> {
  const url = new URL(
    `/api/v1/learning/certificates/verify/${id}/`,
    import.meta.env.VITE_API_URL || "https://backend.allnovas.com"
  );

  if (url.protocol !== "https:" &&
      !["localhost", "127.0.0.1"].includes(url.hostname)) {
    throw new Error("Secure connection required.");
  }

  const response = await fetch(url, {
    method: recipient === undefined ? "GET" : "POST",
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
    referrerPolicy: "no-referrer",
    signal,
    headers: {
      Accept: "application/json",
      ...(recipient === undefined ? {} : {
        "Content-Type": "application/json",
      }),
    },
    ...(recipient === undefined ? {} : {
      body: JSON.stringify({ recipient_name: recipient }),
    }),
  });

  if (response.status === 429) {
    throw new Error("Too many verification requests. Please try again later.");
  }

  if (!response.ok && response.status !== 404) {
    throw new Error("Verification is temporarily unavailable.");
  }

  const data = await response.json();

  if (
    typeof data.valid !== "boolean" ||
    !["issued", "revoked", "not_found"].includes(data.status) ||
    data.valid !== (data.status === "issued")
  ) {
    throw new Error("Invalid verification response.");
  }

  return data;
}

export function CertificateVerificationPage() {
  const { verificationId = "" } = useParams();

  return (
    <VerificationContent
      key={verificationId}
      id={verificationId}
    />
  );
}

function VerificationContent({ id }: { id: string }) {
  const [data, setData] = useState<Verification | null>(null);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [match, setMatch] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);
  const [nameError, setNameError] = useState("");
  const nameController = useRef<AbortController | null>(null);
  const lock = useRef(false);

  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";

    const referrer = document.createElement("meta");
    referrer.name = "referrer";
    referrer.content = "no-referrer";

    document.head.append(robots, referrer);

    return () => {
      robots.remove();
      referrer.remove();
      nameController.current?.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setData(null);
    setError("");
    setMatch(null);
    setLoading(true);

    if (!uuidPattern.test(id)) {
      setData({ valid: false, status: "not_found" });
      setLoading(false);
      return;
    }

    verify(id, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(error => {
        if (!controller.signal.aborted) setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id, revision]);

  async function checkRecipient() {
    if (!name.trim() || lock.current || !data?.valid) return;

    lock.current = true;

    const controller = new AbortController();
    nameController.current = controller;

    setChecking(true);
    setMatch(null);
    setNameError("");

    try {
      const result = await verify(id, controller.signal, name.trim());

      if (controller.signal.aborted) return;

      if (!result.valid) {
        setData(result);
        setName("");
      } else if (typeof result.recipient_matches === "boolean") {
        setMatch(result.recipient_matches);
      } else {
        throw new Error("Invalid recipient verification response.");
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setNameError(
          error instanceof Error ? error.message : "Verification failed."
        );
      }
    } finally {
      lock.current = false;
      if (!controller.signal.aborted) setChecking(false);
    }
  }

  return (
    <main className="min-h-[65vh] bg-gray-50 px-4 py-16">
      <section className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-10">
        <div className="flex items-center gap-3 text-primary">
          <Award size={28} />
          <span className="font-semibold">Allnova Learning</span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900">
          Certificate verification
        </h1>

        {loading ? (
          <p role="status">Verifying certificate...</p>
        ) : error ? (
          <div className="space-y-3">
            <p role="alert" className="text-red-700">{error}</p>
            <button
              className="rounded-lg bg-primary px-4 py-2 text-white"
              onClick={() => setRevision(value => value + 1)}
            >
              Try again
            </button>
          </div>
        ) : data?.valid ? (
          <>
            <div className="flex items-center gap-3 rounded-xl bg-green-50 p-4 text-green-800">
              <ShieldCheck size={28} />
              <div>
                <p className="font-semibold">Valid certificate</p>
                <p className="text-sm">Confirmed by Allnova Learning.</p>
              </div>
            </div>

            <div className="space-y-4">
              {[
                ["Certificate", data.title],
                ["Type", data.kind === "course" ? "Course completion" : "Learning path completion"],
                ["Issuer", data.issuer_name],
                ["Issued", data.issued_at],
                ["Verification ID", id],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="break-words font-medium text-gray-900">{value}</p>
                </div>
              ))}
            </div>

            <form
              className="space-y-3 border-t pt-5"
              onSubmit={event => {
                event.preventDefault();
                checkRecipient();
              }}
            >
              <h2 className="font-semibold">Verify certificate recipient</h2>
              <p className="text-sm text-gray-500">
                Enter the name printed on the certificate to confirm
                that it matches our records.
              </p>

              <input
                aria-label="Recipient full name"
                autoComplete="off"
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Recipient full name"
                value={name}
                maxLength={300}
                required
                disabled={checking}
                onChange={event => {
                  setName(event.target.value);
                  setMatch(null);
                  setNameError("");
                }}
              />

              <button
                className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                disabled={checking || !name.trim()}
              >
                {checking ? "Checking..." : "Verify recipient"}
              </button>

              {nameError && <p role="alert" className="text-red-700">{nameError}</p>}

              {match !== null && (
                <p
                  role="status"
                  className={match ? "text-green-700" : "text-red-700"}
                >
                  {match
                    ? "Recipient name matches our records."
                    : "Recipient name does not match our records."}
                </p>
              )}
            </form>
          </>
        ) : (
          <div className="flex gap-3 rounded-xl bg-red-50 p-4 text-red-800">
            <ShieldAlert size={26} />
            <div>
              <p className="font-semibold">
                {data?.status === "revoked"
                  ? "Certificate revoked"
                  : "Certificate not found"}
              </p>
              <p className="mt-1 text-sm">
                This reference does not identify a currently valid certificate.
              </p>
            </div>
          </div>
        )}

        <p className="border-t pt-4 text-xs text-gray-500">
          Verification confirms the certificate record and its current status.
          Recipient names are not publicly disclosed.
        </p>
      </section>
    </main>
  );
}
