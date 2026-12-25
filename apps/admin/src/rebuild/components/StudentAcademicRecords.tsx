export interface AcademicRecord {
  id: string;
  title: string;
  date: string;
  status?: string;
  score?: number | null;
  passed?: boolean | null;
  kind?: string;
}

export interface AcademicCollection {
  count: number;
  results: AcademicRecord[];
}

export default function StudentAcademicRecords({
  collection,
  label,
}: {
  collection: AcademicCollection | null;
  label: string;
}) {
  if (collection === null || collection === undefined) {
    return (
      <div className="rounded-lg bg-gray-50 p-5 text-sm text-gray-500">
        These records are unavailable or restricted.
      </div>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{label}</h3>
        <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">
          {collection.count} records
        </span>
      </div>

      {!collection.results.length ? (
        <div className="rounded-lg border border-dashed border-gray-200 p-6 text-center">
          <p className="font-medium">No records yet</p>
          <p className="mt-1 text-sm text-gray-500">
            Student activity will appear here when available.
          </p>
        </div>
      ) : collection.results.map(record => (
        <article key={record.id}
          className="rounded-xl border border-gray-200 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="font-semibold break-words">
              {record.title}
            </p>
            {record.status && (
              <span className="rounded-full bg-purple-50 px-2.5 py-1 text-xs text-purple-700">
                {record.status}
              </span>
            )}
          </div>

          <p className="mt-2 text-xs text-gray-500">
            {new Date(record.date).toLocaleDateString("en-GB")}
          </p>

          {record.kind && (
            <p className="mt-2 text-sm text-gray-600">
              {record.kind}
            </p>
          )}

          {record.score !== undefined && (
            <div className="mt-3 rounded-lg bg-gray-50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Assessment score
                </span>
                <span className="font-semibold">
                  {record.score === null
                    ? "Awaiting grade"
                    : `${record.score}%`}
                </span>
              </div>

              {record.score !== null && (
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-purple-600"
                    style={{
                      width: `${Math.max(0, Math.min(100, record.score))}%`
                    }}
                  />
                </div>
              )}

              {typeof record.passed === "boolean" && (
                <p className={`mt-2 text-sm font-medium ${
                  record.passed ? "text-green-700" : "text-rose-700"
                }`}>
                  {record.passed ? "Passed" : "Not passed"}
                </p>
              )}
            </div>
          )}
        </article>
      ))}

      {collection.count > collection.results.length && (
        <p className="text-xs text-gray-500">
          Showing the latest {collection.results.length} of {collection.count} records.
        </p>
      )}
    </section>
  );
}
