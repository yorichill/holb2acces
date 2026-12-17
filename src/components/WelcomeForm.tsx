"use client";

import { useActionState, useState } from "react";
import { saveEnrollments, type EnrollState } from "@/app/welcome/actions";

type TrackOption = {
  slug: string;
  name: string;
  summary: string;
  projects: number;
  curated: number;
  lengthDays: number;
  enrolledStart: string | null;
};

const DAY = 86400000;
const toDate = (v: string) => new Date(`${v}T00:00:00Z`);
const toInput = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (v: string, n: number) => toInput(new Date(toDate(v).getTime() + n * DAY));
const longFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function today() {
  const d = new Date();
  return toInput(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())));
}
function nextMonday() {
  const t = toDate(today());
  return toInput(new Date(t.getTime() + (((8 - t.getUTCDay()) % 7) || 7) * DAY));
}

export function WelcomeForm({ tracks, editing }: { tracks: TrackOption[]; editing: boolean }) {
  const [state, action, pending] = useActionState<EnrollState, FormData>(saveEnrollments, {});
  const [checked, setChecked] = useState<Record<string, boolean>>(() => Object.fromEntries(tracks.map((t) => [t.slug, Boolean(t.enrolledStart)])));
  const [dates, setDates] = useState<Record<string, string>>(() => Object.fromEntries(tracks.map((t) => [t.slug, t.enrolledStart ?? today()])));
  // Une date modifiée à la main n'est plus recalculée automatiquement
  const [touched, setTouched] = useState<Record<string, boolean>>(() => Object.fromEntries(tracks.map((t) => [t.slug, Boolean(t.enrolledStart)])));

  /** Les formations cochées s'enchaînent : chacune démarre à la fin de la précédente, sauf date choisie à la main. */
  function chain(nextChecked: Record<string, boolean>, nextDates: Record<string, string>, nextTouched: Record<string, boolean>) {
    let prevEnd: string | null = null;
    const out = { ...nextDates };
    for (const t of tracks) {
      if (!nextChecked[t.slug]) continue;
      if (prevEnd && !nextTouched[t.slug]) out[t.slug] = prevEnd;
      prevEnd = addDays(out[t.slug], t.lengthDays);
    }
    return out;
  }

  function toggle(slug: string) {
    const c = { ...checked, [slug]: !checked[slug] };
    setChecked(c);
    setDates(chain(c, dates, touched));
  }
  function setDate(slug: string, v: string) {
    if (!v) return;
    const t = { ...touched, [slug]: true };
    // la première formation cochée entraîne les suivantes
    const first = tracks.find((x) => checked[x.slug])?.slug;
    if (slug === first) for (const x of tracks) if (x.slug !== slug) t[x.slug] = touched[x.slug] && Boolean(x.enrolledStart);
    setTouched(t);
    setDates(chain(checked, { ...dates, [slug]: v }, t));
  }

  const count = tracks.filter((t) => checked[t.slug]).length;

  return (
    <form action={action} className="mt-10 space-y-4">
      {tracks.map((t, i) => {
        const on = checked[t.slug];
        const start = dates[t.slug];
        const end = addDays(start, t.lengthDays);
        return (
          <div
            key={t.slug}
            className={`rounded-3xl border p-6 transition ${on ? "border-white/30 bg-surface-2" : "border-line bg-surface hover:border-white/15"}`}
          >
            <label className="flex cursor-pointer items-start gap-4">
              <input type="checkbox" name={`track:${t.slug}`} checked={on} onChange={() => toggle(t.slug)} className="peer sr-only" />
              <span
                className={`mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs peer-focus-visible:ring-2 peer-focus-visible:ring-white/60 ${on ? "border-white bg-white text-black" : "border-white/30"}`}
                aria-hidden
              >
                {on && "✓"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xl font-semibold tracking-tight">{t.name}</span>
                  <span className="text-xs text-muted">
                    {t.projects} projets · {Math.max(1, Math.round(t.lengthDays / 7))} semaine{t.lengthDays > 13 ? "s" : ""}
                  </span>
                </span>
                <span className="mt-1 block text-sm text-soft">{t.summary}</span>
                <span className="mt-3 flex h-1 gap-1" aria-hidden>
                  {Array.from({ length: Math.min(t.projects, 40) }, (_, k) => (
                    <span
                      key={k}
                      className="flex-1 rounded-full"
                      style={{ background: k < t.curated ? ["#60a5fa", "#a78bfa", "#f0abfc", "#fdba74"][(k + i) % 4] : "rgb(255 255 255 / 0.1)" }}
                    />
                  ))}
                </span>
                <span className="mt-1.5 block text-[11px] text-muted">
                  {t.curated === t.projects
                    ? "Tous les projets ont leurs consignes et leur correction automatique"
                    : `${t.curated} projet${t.curated > 1 ? "s" : ""} avec consignes et correction automatique, les autres arrivent au fil du cursus`}
                </span>
              </span>
            </label>

            {on && (
              <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-line pt-5 pl-10">
                <div>
                  <label htmlFor={`start-${t.slug}`} className="mb-1 block text-xs text-muted">
                    Je commence le
                  </label>
                  <input
                    id={`start-${t.slug}`}
                    type="date"
                    name={`start:${t.slug}`}
                    value={start}
                    onChange={(e) => setDate(t.slug, e.target.value)}
                    className="rounded-xl border border-line bg-black px-3 py-2 text-sm text-white [color-scheme:dark]"
                    required
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pb-1">
                  {[
                    ["Aujourd'hui", today()],
                    ["Lundi prochain", nextMonday()],
                  ].map(([label, v]) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setDate(t.slug, v)}
                      className={`rounded-full border px-3 py-1 text-xs ${start === v ? "border-white bg-white text-black" : "border-line text-soft hover:text-white"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="w-full text-xs text-muted">
                  Du {longFmt.format(toDate(start))} au {longFmt.format(toDate(end))}
                </p>
              </div>
            )}
          </div>
        );
      })}

      {state.error && <p className="rounded-2xl bg-red-500/10 p-3 text-sm text-red-300">{state.error}</p>}

      <div className="flex items-center justify-between pt-2">
        <p className="text-xs text-muted">
          {count === 0 ? "Coche au moins une formation." : count > 1 ? "Les formations s'enchaînent ; tu peux changer chaque date." : "Tu pourras modifier ce choix plus tard."}
        </p>
        <button disabled={pending || count === 0} className="btn py-2 pl-5 pr-2 text-sm">
          {pending ? "Enregistrement…" : editing ? "Enregistrer" : "Commencer ma formation"}
          <span className="btn-dot !mr-0">→</span>
        </button>
      </div>
    </form>
  );
}
