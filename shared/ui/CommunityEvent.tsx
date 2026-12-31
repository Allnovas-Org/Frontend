import AllnovaPremiumSelect from "./PremiumSelect";
import React from "react";
import "./community-event.css";

void React;

export interface EventDetails {
  event_type: string;
  starts_at: string;
  ends_at: string;
  format: string;
  venue: string;
  organizer: string;
  admission: string;
  price: string;
  registration_url: string;
}

export const emptyEvent: EventDetails = {
  event_type: "conference",
  starts_at: "",
  ends_at: "",
  format: "online",
  venue: "",
  organizer: "",
  admission: "free",
  price: "",
  registration_url: "",
};

function localDate(value: string) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 16);
}

export function editableEvent(value?: EventDetails | null): EventDetails {
  if (!value?.starts_at) return {...emptyEvent};
  return {
    ...emptyEvent,
    ...value,
    starts_at: localDate(value.starts_at),
    ends_at: localDate(value.ends_at),
  };
}

export function validEvent(value: EventDetails) {
  return Boolean(
    value.organizer.trim() &&
    value.starts_at &&
    value.ends_at &&
    Date.parse(value.ends_at) > Date.parse(value.starts_at) &&
    (value.format === "online" || value.venue.trim()) &&
    (value.admission === "free" || value.price.trim())
  );
}

export function eventPayload(value: EventDetails) {
  return {
    ...value,
    starts_at: new Date(value.starts_at).toISOString(),
    ends_at: new Date(value.ends_at).toISOString(),
  };
}

export function EventEditor({ value, onChange }: {
  value: EventDetails;
  onChange: (value: EventDetails) => void;
}) {
  const set = (key: keyof EventDetails, text: string) =>
    onChange({...value, [key]: text});

  return <section className="nova-event-editor">
    <header>
      <strong>Event information</strong>
      <p>Help members plan their attendance.</p>
    </header>

    <label>Event type
      <AllnovaPremiumSelect value={value.event_type}
        onChange={e => set("event_type", e.target.value)}>
        {["conference", "webinar", "workshop", "hackathon",
          "networking", "meetup", "panel", "other"].map(item =>
          <option key={item} value={item}>
            {item[0].toUpperCase() + item.slice(1)}
          </option>)}
      </AllnovaPremiumSelect>
    </label>

    <div className="nova-event-grid">
      <label>Starts
        <input type="datetime-local" required
          value={value.starts_at}
          onChange={e => set("starts_at", e.target.value)}/>
      </label>
      <label>Ends
        <input type="datetime-local" required
          min={value.starts_at}
          value={value.ends_at}
          onChange={e => set("ends_at", e.target.value)}/>
      </label>
    </div>
    <small>Times use your device's local time zone.</small>

    <label>Event format</label>
    <div className="nova-event-options">
      {["online", "physical", "hybrid"].map(item =>
        <button key={item} type="button"
          aria-pressed={value.format === item}
          onClick={() => set("format", item)}>{item}</button>)}
    </div>

    {value.format !== "online" && <label>Venue and address
      <input required maxLength={300}
        value={value.venue}
        placeholder="Where will the event take place?"
        onChange={e => set("venue", e.target.value)}/>
    </label>}

    <label>Organizer
      <input required maxLength={150}
        value={value.organizer}
        placeholder="Organization or host name"
        onChange={e => set("organizer", e.target.value)}/>
    </label>

    <label>Admission</label>
    <div className="nova-event-options">
      {["free", "paid"].map(item =>
        <button key={item} type="button"
          aria-pressed={value.admission === item}
          onClick={() => set("admission", item)}>{item}</button>)}
    </div>

    {value.admission === "paid" && <label>Ticket price and currency
      <input required maxLength={80}
        value={value.price} placeholder="e.g. NGN 5,000"
        onChange={e => set("price", e.target.value)}/>
    </label>}

    <label>Registration link (optional)
      <input type="url" maxLength={500}
        value={value.registration_url}
        placeholder="https://"
        onChange={e => set("registration_url", e.target.value)}/>
    </label>
    <small>Share a public registration page, not a private meeting link.</small>
  </section>;
}

export function CommunityEventCard({ event }: {
  event?: EventDetails | null;
}) {
  if (!event?.starts_at) return null;
  const start = new Date(event.starts_at);
  const end = new Date(event.ends_at);
  const ended = end.getTime() <= Date.now();

  return <section className="nova-event-card">
    <div className="nova-event-card-top">
      <div className="nova-event-date">
        <span>{start.toLocaleDateString(undefined, {month:"short"})}</span>
        <strong>{start.getDate()}</strong>
      </div>
      <div>
        <small>COMMUNITY EVENT</small>
        <strong className="nova-event-type">{event.event_type}</strong>
        <span>Hosted by {event.organizer}</span>
      </div>
    </div>
    <div className="nova-event-facts">
      <div><small>Starts</small><strong>{start.toLocaleString()}</strong></div>
      <div><small>Ends</small><strong>{end.toLocaleString()}</strong></div>
      <div><small>Format</small><strong>{event.format}</strong></div>
      <div><small>Admission</small><strong>
        {event.admission === "free" ? "Free" : event.price}
      </strong></div>
      {event.venue && <div><small>Venue</small><strong>{event.venue}</strong></div>}
    </div>
    {ended ? <small>This event has ended.</small> :
      event.registration_url?.startsWith("https://") &&
      <a href={event.registration_url} target="_blank"
        rel="noopener noreferrer">Register for event</a>}
  </section>;
}
