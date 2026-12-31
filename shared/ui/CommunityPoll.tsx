import React, { useState, useEffect } from "react";

void React;
import "./community-poll.css";

export interface PollData {
  closed: boolean;
  closes_at: string;
  selected: number | null;
  total_votes: number | null;
  options: { id: number; label: string; votes: number | null }[];
}

export function validPoll(options: string[]) {
  const cleaned = options.map(item => item.trim());
  return cleaned.length >= 2 && cleaned.length <= 6 &&
    cleaned.every(item => item.length > 0 && item.length <= 120) &&
    new Set(cleaned.map(item => item.toLowerCase())).size === cleaned.length;
}

export function PollEditor({ options, setOptions, duration, setDuration, disabled }: {
  options: string[];
  setOptions: (value: string[]) => void;
  duration: number;
  setDuration: (value: number) => void;
  disabled?: boolean;
}) {
  return <div className="nova-poll-editor">
    <strong>Voting options</strong>
    <p>Add between two and six different answers.</p>
    {options.map((option, index) => <div className="nova-poll-input" key={index}>
      <span>{index + 1}</span>
      <input aria-label={`Option ${index + 1}`}
        placeholder={`Option ${index + 1}`} value={option}
        maxLength={120} required disabled={disabled}
        onChange={event => setOptions(options.map((item, i) =>
          i === index ? event.target.value : item))}/>
      {options.length > 2 && <button type="button" disabled={disabled}
        aria-label={`Remove option ${index + 1}`}
        onClick={() => setOptions(options.filter((_, i) => i !== index))}>×</button>}
    </div>)}
    {options.length < 6 && <button type="button" disabled={disabled}
      className="nova-poll-add"
      onClick={() => setOptions([...options, ""])}>+ Add option</button>}
    <strong>Poll duration</strong>
    <div className="nova-poll-durations">
      {[1, 3, 7].map(days => <button key={days} type="button"
        disabled={disabled} aria-pressed={duration === days}
        onClick={() => setDuration(days)}>
        {days} {days === 1 ? "day" : "days"}
      </button>)}
    </div>
    <small>One vote per account. Results appear after voting or when the poll closes.</small>
  </div>;
}

export function PollCard({ poll, vote, locked }: {
  poll: PollData;
  vote?: (option: number) => Promise<PollData>;
  locked?: boolean;
}) {
  const [result, setResult] = useState<PollData | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setResult(null);
  }, [poll]);

  const data = result ?? poll;
  const closed = data.closed || Date.now() >= Date.parse(data.closes_at);
  const reveal = data.total_votes !== null;
  async function submit(option: number) {
    if (!vote || busy || closed || locked || data.selected !== null) return;
    setBusy(true);
    setError("");
    try {
      setResult(await vote(option));
    } catch {
      setError("Unable to submit your vote. Refresh the post and try again.");
    } finally {
      setBusy(false);
    }
  }
  return <section className="nova-poll-card" aria-label="Community poll">
    <div className="nova-poll-top">
      <strong>Community poll</strong>
      <span>{closed ? "Closed" : locked ? "Locked" : "Open for voting"}</span>
    </div>
    {data.options.map(option => {
      const percent = data.total_votes
        ? Math.round((option.votes ?? 0) / data.total_votes * 100) : 0;
      return <button type="button" key={option.id}
        className="nova-poll-option"
        disabled={!vote || busy || closed || locked || reveal}
        aria-pressed={data.selected === option.id}
        onClick={() => void submit(option.id)}>
        {reveal && <span className="nova-poll-fill" style={{width: `${percent}%`}}/>}
        <span className="nova-poll-label">
          {option.label}{data.selected === option.id ? " ✓" : ""}
        </span>
        {reveal && <strong>{percent}%</strong>}
      </button>;
    })}
    <div className="nova-poll-meta">
      {reveal ? `${data.total_votes} votes` : (vote ? "Choose one answer" : "Sign in to vote")}
      {" · "}{closed ? "Poll ended" :
        `Closes ${new Date(data.closes_at).toLocaleDateString()}`}
    </div>
    {closed && !reveal && <small>Refresh to see final results.</small>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
