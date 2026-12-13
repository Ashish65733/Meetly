import { useState } from "react";
import { loadPreferences, savePreferences } from "../utils/preferences";
import { TIME_ZONE, formatTimeOfDay, tzLabel } from "../utils/time";

function Toggle({ id, label, text, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <label htmlFor={id} className="text-title-md text-on-surface">
          {label}
        </label>
        <p className="text-body-md text-on-surface-variant">{text}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/50 ${
          checked ? "bg-primary-container" : "bg-outline-variant"
        }`}>
        <span
          className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
    </div>
  );
}

export default function Settings() {
  const [prefs, setPrefs] = useState(loadPreferences);

  const update = (patch) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    savePreferences(next);
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <header>
        <h1 className="text-headline-md text-on-surface">Settings</h1>
        <p className="text-body-md text-on-surface-variant">
          Saved in this browser only.
        </p>
      </header>

      <section className="rounded-2xl bg-surface-container-lowest px-5 shadow-sm sm:px-6">
        <h2 className="pt-5 text-label-sm uppercase text-primary">
          When you join a meeting
        </h2>
        <div className="divide-y divide-outline-variant/40">
          <Toggle
            id="pref-camera"
            label="Camera on"
            text="Start with your camera turned on."
            checked={prefs.camera}
            onChange={(camera) => update({ camera })}
          />
          <Toggle
            id="pref-mic"
            label="Microphone on"
            text="Start with your microphone unmuted."
            checked={prefs.mic}
            onChange={(mic) => update({ mic })}
          />
        </div>
      </section>

      <section className="rounded-2xl bg-surface-container-lowest p-5 shadow-sm sm:p-6">
        <h2 className="text-label-sm uppercase text-primary">Time zone</h2>
        <p className="mt-2 text-body-md text-on-surface">
          Meetly shows times in your browser's time zone: {TIME_ZONE} (
          {tzLabel()}).
        </p>
        <p className="text-body-sm text-on-surface-variant">
          It's {formatTimeOfDay(new Date())} {tzLabel()} right now.
        </p>
      </section>
    </div>
  );
}
