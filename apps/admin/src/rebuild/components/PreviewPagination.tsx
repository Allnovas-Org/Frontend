import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PreviewPagination({
  page, total, size, onChange,
}: {
  page: number;
  total: number;
  size: number;
  onChange: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(page, pages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-white px-4 py-4 text-sm">
      <span className="text-gray-500">
        Showing {total ? (current - 1) * size + 1 : 0}
        {" - "}{Math.min(current * size, total)} of {total}
      </span>
      <div className="flex items-center gap-2">
        <button type="button"
          aria-label="Previous page"
          disabled={current === 1}
          onClick={() => onChange(current - 1)}
          className="rounded border border-gray-200 p-2 disabled:opacity-40">
          <ChevronLeft size={16} />
        </button>
        {Array.from({ length: pages }, (_, i) => i + 1).map(n => (
          <button type="button" key={n}
            aria-current={n === current ? "page" : undefined}
            onClick={() => onChange(n)}
            className={`rounded px-3 py-2 ${
              n === current
                ? "bg-[#8700D4] text-white"
                : "border border-gray-200 text-gray-600"
            }`}>
            {n}
          </button>
        ))}
        <button type="button"
          aria-label="Next page"
          disabled={current === pages}
          onClick={() => onChange(current + 1)}
          className="rounded border border-gray-200 p-2 disabled:opacity-40">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
