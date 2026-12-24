import { useEffect, useState } from "react";
import { Sun, Moon, Monitor, CheckCircle2 } from "lucide-react";

export type Appearance = "light" | "dark" | "system";

const STORAGE_KEY = "allnova-learning-appearance";
const EVENT_NAME = "allnova-appearance-change";

function getAppearance(): Appearance {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "light" || value === "dark" || value === "system") {
      return value;
    }
  } catch {
    // Storage may be unavailable.
  }

  return "light";
}

function applyAppearance(value: Appearance) {
  const dark = value === "dark" || (
    value === "system" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  document.documentElement.dataset.learningTheme =
    dark ? "dark" : "light";
}

export function initializeAppearance() {
  applyAppearance(getAppearance());

  const media = window.matchMedia("(prefers-color-scheme: dark)");

  media.addEventListener("change", () => {
    applyAppearance(getAppearance());
  });

  window.addEventListener("storage", event => {
    if (event.key === STORAGE_KEY || event.key === null) {
      applyAppearance(getAppearance());
      window.dispatchEvent(new Event(EVENT_NAME));
    }
  });
}

const options = [
  {
    value: "light" as const,
    title: "Light",
    description: "Clean, bright workspace",
    icon: Sun,
  },
  {
    value: "dark" as const,
    title: "Dark",
    description: "Low-light workspace",
    icon: Moon,
  },
  {
    value: "system" as const,
    title: "System",
    description: "Match your device",
    icon: Monitor,
  },
];

export function AppearanceSettings() {
  const [appearance, setAppearance] = useState(getAppearance);
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    const sync = () => setAppearance(getAppearance());

    window.addEventListener(EVENT_NAME, sync);
    return () => window.removeEventListener(EVENT_NAME, sync);
  }, []);

  function select(value: Appearance) {
    setAppearance(value);
    applyAppearance(value);

    try {
      localStorage.setItem(STORAGE_KEY, value);
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }

  return (
    <div className="appearance-settings">
      <div className="appearance-options"
        role="group" aria-label="Display theme">
        {options.map(({ value, title, description, icon: Icon }) => (
          <button
            type="button"
            key={value}
            aria-pressed={appearance === value}
            className={`appearance-option ${
              appearance === value ? "is-selected" : ""
            }`}
            onClick={() => select(value)}
          >
            <div className={`appearance-preview appearance-preview-${value}`}>
              <div className="appearance-preview-top">
                <i /><i /><i />
              </div>
              <div className="appearance-preview-body">
                <div className="appearance-preview-sidebar">
                  <i /><i /><i /><i />
                </div>
                <div className="appearance-preview-content">
                  <i />
                  <div><i /><i /></div>
                  <i />
                </div>
              </div>
            </div>

            <div className="appearance-option-title">
              <Icon size={18} />
              <strong>{title}</strong>
              {appearance === value && <CheckCircle2 size={17} />}
            </div>

            <small>{description}</small>
          </button>
        ))}
      </div>

      <p className="aps-description" role="status">
        {saved
          ? "Your appearance preference is saved on this browser."
          : "Theme applied. Browser storage is unavailable."}
      </p>
    </div>
  );
}
