import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  listCategories,
  listSpecialisations,
  saveCategory,
  saveSpecialisation,
} from "../../services/adminTaxonomyApi";
import type {
  Category,
  Specialisation,
} from "../../services/adminTaxonomyApi";

const legacy = new Set([
  "finance-accounting",
  "engineering-architecture",
  "human-resources-recruitment",
  "education-training",
  "legal-compliance",
  "languages-translation",
  "science-research",
  "healthcare-life-sciences",

  "graphic-design",
  "uiux-design",
  "web-development",
  "mobile-app-development",
  "programming-tech",
  "video-editing-animation",
  "social-media-design-management",
  "presentation-design",
  "illustration-digital-art",
]);

const retiredSkills = new Set(["business-consulting/monitoring-evaluation", "business-consulting/procurement-supply-chain", "video-photography-audio/photography", "writing-content/journalism"]);

const restricted = new Set([
  "clinical-services",
  "corporate-law",
  "contract-drafting",
  "tax-consulting",
  "auditing",
  "financial-planning",
]);

const slugify = (name: string) => name
  .normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^\w\s-]/g, "")
  .trim()
  .replace(/[\s-]+/g, "-");

const field =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2";
const primary =
  "rounded-lg bg-[#650b83] px-4 py-2 font-medium text-white disabled:opacity-50";
const secondary =
  "rounded-lg border border-gray-200 px-3 py-2 text-[#650b83] hover:bg-purple-50 disabled:opacity-50";

export default function ProfessionalTaxonomyManagement() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [children, setChildren] = useState<Specialisation[]>([]);
  const [selected, setSelected] = useState("");
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingChildren, setLoadingChildren] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editor, setEditor] = useState<{
    kind: "category" | "specialisation";
    record?: Category | Specialisation;
  } | null>(null);

  const [name, setName] = useState("");
  const [order, setOrder] = useState("0");
  const [aliases, setAliases] = useState("");

  const parent = categories.find(c => c.slug === selected);
  const archived = legacy.has(selected);

  const message = (e: unknown) =>
    e instanceof Error ? e.message : "Unable to complete request.";

  async function refresh() {
    setLoading(true);
    setError("");

    try {
      const data = await listCategories();
      setCategories(data);
      setSelected(previous =>
        data.some(c => c.slug === previous)
          ? previous
          : data.find(c => c.active)?.slug || ""
      );
    } catch (e) {
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    let current = true;
    setChildren([]);

    if (!selected) return;

    setLoadingChildren(true);

    listSpecialisations(selected)
      .then(data => {
        if (current) setChildren(data);
      })
      .catch(e => {
        if (current) setError(message(e));
      })
      .finally(() => {
        if (current) setLoadingChildren(false);
      });

    return () => { current = false; };
  }, [selected]);

  function openEditor(
    kind: "category" | "specialisation",
    record?: Category | Specialisation,
  ) {
    setError("");
    setNotice("");
    setName(record?.name || "");
    setOrder(String(
      record?.display_order ??
      (kind === "category" ? categories.length : children.length)
    ));
    setAliases(
      record && "aliases" in record
        ? record.aliases.join(", ")
        : ""
    );
    setEditor({ kind, record });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();

    if (!editor || busy) return;

    const cleanName = name.trim();
    const displayOrder = Number(order);
    const slug = slugify(cleanName);

    if (
      !cleanName || !slug ||
      !Number.isSafeInteger(displayOrder) ||
      displayOrder < 0 ||
      displayOrder > 2147483647
    ) {
      setError("Enter a valid name and display order.");
      return;
    }

    if (editor.kind === "specialisation" &&
        (!parent || !parent.active || archived)) {
      setError("Select an active professional category.");
      return;
    }

    if (!editor.record && restricted.has(slug)) {
      setError("This specialisation requires qualification controls.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const data = {
        name: cleanName,
        display_order: displayOrder,
      };

      if (editor.kind === "category") {
        const saved = await saveCategory(
          editor.record
            ? data
            : { ...data, slug, active: true },
          editor.record?.slug,
        );

        setCategories(old => [
          ...old.filter(c => c.id !== saved.id),
          saved,
        ]);

        setSelected(saved.slug);
      } else {
        const aliasList = [...new Set(
          aliases.split(",")
            .map(item => item.trim())
            .filter(Boolean)
        )];

        if (aliasList.length > 20) {
          throw new Error("A maximum of 20 aliases is allowed.");
        }

        const saved = await saveSpecialisation(
          editor.record
            ? { ...data, aliases: aliasList }
            : {
                ...data,
                aliases: aliasList,
                category: parent!.id,
                slug,
                active: true,
              },
          editor.record?.id,
        );

        setChildren(old => [
          ...old.filter(c => c.id !== saved.id),
          saved,
        ]);
      }

      setEditor(null);
      setNotice("Changes saved successfully.");
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  async function toggle(
    record: Category | Specialisation,
    kind: "category" | "specialisation",
  ) {
    if (busy) return;

    if (legacy.has(record.slug) && kind === "category") return;
    if (kind === "specialisation" && archived) return;

    if (!record.active && restricted.has(record.slug)) {
      setError("Qualification controls must be implemented first.");
      return;
    }

    if (record.active && !window.confirm(
      `Deactivate "${record.name}"? Existing records will be retained, ` +
      "but this classification will no longer be selectable."
    )) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (kind === "category") {
        const saved = await saveCategory(
          { active: !record.active }, record.slug
        );

        setCategories(old =>
          old.map(c => c.id === saved.id ? saved : c)
        );
      } else {
        const saved = await saveSpecialisation(
          { active: !record.active }, record.id
        );

        setChildren(old =>
          old.map(c => c.id === saved.id ? saved : c)
        );
      }

      setNotice("Visibility updated successfully.");
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  const visible = categories
    .filter(c => showArchived || !legacy.has(c.slug))
    .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.display_order - b.display_order || a.id - b.id);

  const sortedChildren = [...children].sort(
    (a, b) => a.display_order - b.display_order || a.id - b.id
  );

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Professional taxonomy</h2>
          <p className="mt-1 text-gray-500">
            Manage classifications across the professional marketplace.
          </p>
        </div>
        <button className={primary} disabled={busy}
          onClick={() => openEditor("category")}>
          + New category
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          ["Active categories", categories.filter(c => c.active).length],
          ["Archived categories", categories.filter(c => legacy.has(c.slug)).length],
          ["Selected specialisations", children.length],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-gray-50 p-4">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="mt-1 text-2xl font-semibold text-[#650b83]">{value}</p>
          </div>
        ))}
      </div>

      {error && <div role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</div>}
      {notice && <div role="status" className="rounded-lg bg-green-50 p-3 text-green-700">{notice}</div>}

      <div className="flex flex-wrap items-center gap-3">
        <input className={`${field} flex-1 min-w-[160px]`}
          placeholder="Search professional categories"
          aria-label="Search professional categories"
          value={search} onChange={e => setSearch(e.target.value)} />
        <label className="flex items-center gap-2 text-gray-600">
          <input type="checkbox" checked={showArchived}
            onChange={e => {
              setShowArchived(e.target.checked);
              if (!e.target.checked && archived) {
                setSelected(categories.find(c => c.active)?.slug || "");
              }
            }} />
          Show archived categories
        </label>
        <button className={secondary} disabled={loading || busy}
          onClick={() => void refresh()}>Refresh</button>
      </div>

      {loading ? <p>Loading categories...</p> :
        <div className="grid gap-4 lg:grid-cols-[minmax(220px,1fr)_minmax(0,2fr)]">
          <div className="space-y-2">
            {visible.map(c => (
              <button key={c.id}
                disabled={busy}
                onClick={() => {
                  setSelected(c.slug);
                  setEditor(null);
                }}
                className={`w-full rounded-xl border p-3 text-left ${
                  selected === c.slug
                    ? "border-[#650b83] bg-purple-50"
                    : "border-gray-200 hover:bg-gray-50"
                }`}>
                <p className="font-medium">{c.name}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {legacy.has(c.slug) ? "Archived classification" : c.active ? "Active" : "Inactive"}
                </p>
              </button>
            ))}
          </div>

          {parent && <div className="min-w-0 rounded-xl border border-gray-200 p-4">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h3 className="font-semibold text-base">{parent.name}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  {parent.slug} · {children.length} specialisations
                </p>
              </div>

              {!archived && <div className="flex flex-wrap gap-2">
                <button className={secondary} disabled={busy}
                  onClick={() => openEditor("category", parent)}>Edit</button>
                <button className={secondary} disabled={busy}
                  onClick={() => void toggle(parent, "category")}>
                  {parent.active ? "Deactivate" : "Activate"}
                </button>
                <button className={primary} disabled={busy || !parent.active}
                  onClick={() => openEditor("specialisation")}>
                  + Specialisation
                </button>
              </div>}
            </div>

            {archived && <p className="mt-4 rounded-lg bg-gray-50 p-3 text-gray-600">
              Historical classifications are preserved as read-only records.
            </p>}

            <div className="mt-4 divide-y divide-gray-100">
              {loadingChildren ? <p>Loading specialisations...</p> :
                sortedChildren.map(child => (
                  <div key={child.id} className="flex flex-wrap justify-between items-center gap-3 py-3">
                    <div className="min-w-0">
                      <p className="font-medium">{child.name}</p>
                      <p className="text-xs mt-1 text-gray-500">
                        {retiredSkills.has(`${selected}/${child.slug}`)
                          ? "Retired classification"
                          : restricted.has(child.slug)
                          ? "Qualification controls required"
                          : child.active && parent.active
                            ? "Active" : "Inactive"}
                      </p>
                    </div>
                    {!archived && <div className="flex gap-2">
                      <button className={secondary} disabled={busy || restricted.has(child.slug) || retiredSkills.has(`${selected}/${child.slug}`)}
                        onClick={() => openEditor("specialisation", child)}>
                        Edit
                      </button>
                      <button className={secondary}
                        disabled={busy || !parent.active || retiredSkills.has(`${selected}/${child.slug}`) || (!child.active && restricted.has(child.slug))}
                        onClick={() => void toggle(child, "specialisation")}>
                        {child.active ? "Deactivate" : "Activate"}
                      </button>
                    </div>}
                  </div>
                ))}
              {!loadingChildren && !children.length && <p className="py-5 text-gray-500">No specialisations yet.</p>}
            </div>
          </div>}
        </div>
      }

      {editor && <form onSubmit={submit}
        className="space-y-4 rounded-xl border border-purple-200 bg-purple-50/50 p-5">
        <h3 className="font-semibold">
          {editor.record ? "Edit" : "Create"} {editor.kind}
        </h3>

        <label className="block space-y-1">
          <span>Name</span>
          <input className={field} required
            maxLength={editor.kind === "category" ? 100 : 150}
            value={name} onChange={e => setName(e.target.value)} />
        </label>

        <label className="block space-y-1">
          <span>Display order</span>
          <input className={field} type="number" min="0" step="1"
            required value={order}
            onChange={e => setOrder(e.target.value)} />
        </label>

        {editor.kind === "specialisation" && <label className="block space-y-1">
          <span>Search aliases, separated by commas</span>
          <textarea className={field}
            value={aliases} onChange={e => setAliases(e.target.value)} />
        </label>}

        <p className="text-xs text-gray-500">
          Permanent identifier: {editor.record?.slug || slugify(name)}
        </p>

        <div className="flex gap-2">
          <button className={primary} type="submit" disabled={busy}>
            {busy ? "Saving..." : "Save changes"}
          </button>
          <button className={secondary} type="button" disabled={busy}
            onClick={() => setEditor(null)}>Cancel</button>
        </div>
      </form>}
    </section>
  );
}
