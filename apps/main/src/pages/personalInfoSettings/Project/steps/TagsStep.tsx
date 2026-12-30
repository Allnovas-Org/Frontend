import React, { useState } from "react";
import { X, Plus } from "lucide-react";

interface TagsStepProps {
  values: { tags: string[] };
  errors: { tags?: string };
  push: (tag: string) => void;
  remove: (index: number) => void;
}

export default function TagsStep({
  values, errors, push, remove,
}: TagsStepProps) {
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");

  const add = () => {
    const skill = draft.trim();
    if (!skill) return;

    if (values.tags.length >= 30) {
      setNotice("You can add up to 30 skills.");
      return;
    }

    if (values.tags.some(
      item => item.toLowerCase() === skill.toLowerCase()
    )) {
      setNotice("This skill has already been added.");
      return;
    }

    push(skill);
    setDraft("");
    setNotice("");
  };

  return (
    <section className="nova-portfolio-editor space-y-4">
      <div>
        <h3>Skills demonstrated in this project</h3>
        <p>Add relevant skills, tools or professional capabilities.</p>
      </div>

      <div className="nova-editor-input-row">
        <input
          aria-label="Project skill"
          placeholder="e.g. Financial analysis"
          value={draft}
          maxLength={100}
          onChange={event => {
            setDraft(event.target.value);
            setNotice("");
          }}
          onKeyDown={event => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
        />
        <button type="button" onClick={add}
          disabled={!draft.trim() || values.tags.length >= 30}
          className="nova-portfolio-primary">
          <Plus size={16}/> Add
        </button>
      </div>

      <div className="nova-editor-tags">
        {values.tags.map((skill, index) => (
          <span key={`${skill}-${index}`}>
            {skill}
            <button type="button"
              aria-label={`Remove ${skill}`}
              onClick={() => remove(index)}>
              <X size={14}/>
            </button>
          </span>
        ))}
      </div>

      <p>{values.tags.length}/30 skills added</p>
      {(notice || errors.tags) && (
        <p role="alert" className="text-red-600">
          {notice || errors.tags}
        </p>
      )}
    </section>
  );
}
