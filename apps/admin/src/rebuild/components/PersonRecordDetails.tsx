import { useEffect, useState } from "react";
import { request } from "../data/liveAccount";

type Fields = Record<string, unknown>;

interface RecordCollection {
  count: number;
  results: Array<Fields & { id: string; title: string }>;
}

interface ProfileData {
  user_id: string;
  overview: Fields;
  [key: string]: unknown;
}

interface Tab {
  key: string;
  label: string;
}

function DisplayValue({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === "") {
    return <span className="text-gray-500">Not available</span>;
  }

  if (typeof value === "boolean") {
    return <span>{value ? "Yes" : "No"}</span>;
  }

  if (typeof value === "number" || typeof value === "string") {
    return (
      <span className="whitespace-pre-wrap break-words">
        {String(value)}
      </span>
    );
  }

  if (Array.isArray(value)) {
    const items = value.filter(
      item => typeof item === "string" || typeof item === "number"
    );

    return items.length ? (
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, i) => (
          <span key={i}
            className="rounded-full bg-purple-50 px-2.5 py-1 text-xs text-purple-700">
            {String(item)}
          </span>
        ))}
      </div>
    ) : <span className="text-gray-500">No entries</span>;
  }

  return <span className="text-gray-500">Structured record</span>;
}

function FieldList({ fields }: { fields: Fields }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {Object.entries(fields)
        .filter(([key]) => !["id", "title"].includes(key))
        .map(([key, value]) => (
          <div key={key}
            className="min-w-0 rounded-lg bg-gray-50 p-3">
            <dt className="mb-1 text-xs font-medium text-gray-500">
              {key}
            </dt>
            <dd><DisplayValue value={value} /></dd>
          </div>
        ))}
    </dl>
  );
}

export default function PersonRecordDetails({
  userId,
  endpoint, endpointSuffix = "/",
  tabs,
}: {
  userId: string;
  endpoint: string;
  endpointSuffix?: string;
  tabs: Tab[];
}) {
  const [data, setData] = useState<ProfileData | null>(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);
  const [active, setActive] = useState("overview");

  useEffect(() => {
    const controller = new AbortController();

    setData(null);
    setError(false);

    request<ProfileData>(
      `${endpoint}${encodeURIComponent(userId)}${endpointSuffix}`,
      { signal: controller.signal }
    ).then(result => {
      if (controller.signal.aborted) return;

      if (result.user_id !== userId || !result.overview) {
        throw new Error("Invalid profile record");
      }

      setData(result);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });

    return () => controller.abort();
  }, [userId, endpoint, endpointSuffix, revision]);

  if (error) return (
    <div className="mt-5 rounded-lg bg-amber-50 p-4">
      <p>Unable to load record details.</p>
      <button type="button"
        className="mt-2 font-medium text-purple-700"
        onClick={() => setRevision(v => v + 1)}>
        Try again
      </button>
    </div>
  );

  if (!data) return (
    <div role="status"
      className="mt-5 animate-pulse rounded-lg bg-gray-100 p-5">
      Loading record details...
    </div>
  );

  const collection = data[active] as RecordCollection | null | undefined;

  return (
    <div className="mt-6 border-t border-gray-200 pt-4">
      <div className="mb-4 flex flex-wrap gap-x-4 gap-y-2 border-b border-gray-200">
        {[{ key: "overview", label: "Overview" }, ...tabs].map(tab => (
          <button key={tab.key}
            type="button"
            aria-pressed={active === tab.key}
            onClick={() => setActive(tab.key)}
            className={`border-b-2 px-1 pb-3 font-medium ${
              active === tab.key
                ? "border-purple-700 text-purple-700"
                : "border-transparent text-gray-500"
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {active === "overview" ? (
        <FieldList fields={data.overview} />
      ) : !collection ? (
        <p className="rounded-lg bg-gray-50 p-5 text-gray-500">
          These records are unavailable or restricted.
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-gray-500">
            {collection.count} records
          </p>

          {!collection.results.length && (
            <div className="rounded-lg border border-dashed border-gray-200 p-6 text-center">
              <p className="font-medium">No records yet</p>
              <p className="mt-1 text-gray-500">
                Activity will appear here when available.
              </p>
            </div>
          )}

          {collection.results.map(record => (
            <article key={record.id}
              className="rounded-xl border border-gray-200 p-4">
              <h3 className="mb-3 font-semibold break-words">
                {record.title || "Untitled record"}
              </h3>
              <FieldList fields={record} />
            </article>
          ))}

          {collection.count > collection.results.length && (
            <p className="text-xs text-gray-500">
              Showing {collection.results.length} of {collection.count} records.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
