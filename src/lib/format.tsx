import { Fragment } from "react";

const dateFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
export const fmtDate = (d: Date) => dateFmt.format(d);

export function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setUTCDate(r.getUTCDate() + n);
  return r;
}

export function projectEnd(p: { startAt: Date; durationDays: number }) {
  return addDays(p.startAt, p.durationDays);
}

/** Mini-rendu Markdown : `code` et listes "- ". Suffisant pour les énoncés courts. */
function inline(text: string) {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code key={i}>{part.slice(1, -1)}</code>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export function Md({ text }: { text: string }) {
  const lines = text.split("\n").filter((l) => l.trim());
  const isList = lines.length > 0 && lines.every((l) => l.trim().startsWith("- "));
  if (isList) {
    return (
      <ul className="md list-disc space-y-1 pl-5">
        {lines.map((l, i) => (
          <li key={i}>{inline(l.trim().slice(2))}</li>
        ))}
      </ul>
    );
  }
  return (
    <div className="md space-y-2">
      {lines.map((l, i) => (
        <p key={i}>{inline(l)}</p>
      ))}
    </div>
  );
}
