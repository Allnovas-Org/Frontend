import { ContentSkeleton } from "../../../components/loading/Loading";
import ClassificationDropdown from "./ClassificationDropdown";
import React, { useState } from "react";
import { useTaxonomy } from "../../../hooks/useTaxonomy";
import { useProfessionalClassifications } from "../../../hooks/useProfessionalClassifications";
import type { FreelancerClassifications } from "../../../services/freelancer-onboarding.service";

export function ClassificationFields({ value, onChange, dropdown = false }: { value: FreelancerClassifications; onChange: (value: FreelancerClassifications) => void; dropdown?: boolean }) {
  const taxonomy = useTaxonomy();
  const currentIds = new Set((taxonomy.data ?? []).map((item) => item.id));
  const childIds = new Set((taxonomy.data ?? []).flatMap((item) => item.subcategories.map((child) => child.id)));
  const toggleCategory = (id: number) => {
    if (value.categories.includes(id)) {
      const children = taxonomy.data?.find((item) => item.id === id)?.subcategories.map((item) => item.id) ?? [];
      onChange({ categories: value.categories.filter((item) => item !== id), subcategories: value.subcategories.filter((item) => !children.includes(item)) });
    } else onChange({ ...value, categories: [...value.categories, id] });
  };
  if (dropdown) {
    return <div>
      {taxonomy.isPending && <ContentSkeleton variant="form" label="Loading categories..."/>}
      {taxonomy.isError && (
        <p role="alert" className="text-sm text-red-600">
          Could not load categories.{" "}
          <button type="button" className="underline" onClick={() => void taxonomy.refetch()}>Retry</button>
        </p>
      )}

      {taxonomy.data && <>
        <ClassificationDropdown
          label="Professional categories"
          placeholder="Select or search categories"
          options={taxonomy.data}
          selected={value.categories}
          onChange={(categories) => {
            const removedChildren = taxonomy.data
              ?.filter(item => value.categories.includes(item.id) && !categories.includes(item.id))
              .flatMap(item => item.subcategories.map(child => child.id)) ?? [];

            onChange({
              categories,
              subcategories: value.subcategories.filter(id => !removedChildren.includes(id)),
            });
          }}
        />

        {taxonomy.data
          .filter(category => value.categories.includes(category.id))
          .map(category => {
            const ids = category.subcategories.map(item => item.id);
            return (
              <ClassificationDropdown
                key={category.id}
                label={`${category.name} specializations`}
                placeholder="Select or search specializations"
                options={category.subcategories}
                selected={value.subcategories.filter(id => ids.includes(id))}
                onChange={(selected) => onChange({
                  ...value,
                  subcategories: [
                    ...value.subcategories.filter(id => !ids.includes(id)),
                    ...selected,
                  ],
                })}
              />
            );
          })}

        {value.categories.filter(id => !currentIds.has(id)).map(id => (
          <p key={id} className="text-sm mb-2">
            Previously selected inactive category #{id}{" "}
            <button type="button" className="text-purple-600 underline" onClick={() => toggleCategory(id)}>Remove</button>
          </p>
        ))}

        {value.subcategories.filter(id => !childIds.has(id)).map(id => (
          <p key={id} className="text-sm mb-2">
            Previously selected inactive specialization #{id}{" "}
            <button type="button" className="text-purple-600 underline" onClick={() => onChange({
              ...value,
              subcategories: value.subcategories.filter(item => item !== id),
            })}>Remove</button>
          </p>
        ))}
      </>}
    </div>;
  }

  return <div>
    <h3 className="font-medium mb-3">Professional categories</h3>
    {taxonomy.isPending && <ContentSkeleton variant="form" label="Loading categories..."/>}
    {taxonomy.isError && <p role="alert" className="text-sm text-red-600">Could not load categories. <button type="button" className="underline" onClick={() => void taxonomy.refetch()}>Retry</button></p>}
    <div className="grid lg:grid-cols-3 sm:grid-cols-2 gap-3">{taxonomy.data?.map((category) => <label key={category.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={value.categories.includes(category.id)} onChange={() => toggleCategory(category.id)} />{category.name}</label>)}</div>
    {taxonomy.data && value.categories.filter((id) => !currentIds.has(id)).map((id) => <p key={id} className="mt-2 text-sm">Previously selected inactive category #{id} <button type="button" onClick={() => toggleCategory(id)} className="text-purple-600 underline">Remove</button></p>)}
    {taxonomy.data?.filter((item) => value.categories.includes(item.id)).map((category) => <div key={category.id} className="mt-4"><h4 className="text-sm font-medium mb-2">{category.name} specializations</h4><div className="grid lg:grid-cols-3 sm:grid-cols-2 gap-2">{category.subcategories.map((item) => <label key={item.id} className="text-sm flex items-center gap-2"><input type="checkbox" checked={value.subcategories.includes(item.id)} onChange={() => onChange({ ...value, subcategories: value.subcategories.includes(item.id) ? value.subcategories.filter((selected) => selected !== item.id) : [...value.subcategories, item.id] })} />{item.name}</label>)}</div></div>)}
    {taxonomy.data && value.subcategories.filter((id) => !childIds.has(id)).map((id) => <p key={id} className="mt-2 text-sm">Previously selected inactive specialization #{id} <button type="button" onClick={() => onChange({ ...value, subcategories: value.subcategories.filter((item) => item !== id) })} className="text-purple-600 underline">Remove</button></p>)}
  </div>;
}

export default function ProfessionalClassifications() {
  const { query, value, setValue, save: saveClassifications } = useProfessionalClassifications();
  const taxonomy = useTaxonomy();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    setError("");
    try { await saveClassifications(value); setEditing(false); }
    catch { setError("Could not save your professional categories. Please try again."); }
    finally { setSaving(false); }
  };
  return <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
    {query.isPending ? <ContentSkeleton variant="form" label="Loading professional categories..."/> : query.isError ? <p role="alert" className="text-red-600">Could not load saved categories. <button type="button" className="underline" onClick={() => void query.refetch()}>Retry</button></p> : <>
      <div className="flex justify-between items-center gap-3 mb-3"><h3 className="font-semibold">Professional categories</h3><button type="button" className="text-[#650b83] text-sm font-medium" onClick={() => setEditing(!editing)} disabled={saving}>{editing ? "Hide editor" : "Edit categories"}</button></div>
      {!editing && <div className="flex flex-wrap gap-2">{taxonomy.isPending ? <ContentSkeleton variant="form" label="Loading categories..."/> : taxonomy.isError ? <button type="button" onClick={() => void taxonomy.refetch()}>Retry loading categories</button> : <>{taxonomy.data?.filter(c => value.categories.includes(c.id)).map(c => <span key={c.id} className="rounded-full bg-[#f5edf9] text-[#650b83] px-3 py-1 text-sm">{c.name}</span>)}{taxonomy.data?.flatMap(c => c.subcategories).filter(c => value.subcategories.includes(c.id)).map(c => <span key={c.id} className="rounded-full bg-gray-100 px-3 py-1 text-sm">{c.name}</span>)}{!value.categories.length && <p className="text-sm text-gray-500">No categories selected.</p>}</>}</div>}
      {editing && <ClassificationFields value={value} onChange={setValue} />}
      {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}
      {editing && <button type="button" disabled={saving} onClick={() => void save()} className="mt-4 px-4 py-2 bg-[#650b83] text-white rounded-lg">Save categories</button>}
    </>}
  </div>;
}
