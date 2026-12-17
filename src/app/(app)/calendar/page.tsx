import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { getProjectsWithProgress } from "@/lib/progress";
import { addDays, projectEnd } from "@/lib/format";

const monthFmt = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
const days = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const user = (await getCurrentUser())!;
  const projects = await getProjectsWithProgress(user.id);
  const { m } = await searchParams;

  // Mois affiché : ?m=2027-01, sinon le mois courant
  const now = new Date();
  const ref = m && /^\d{4}-\d{2}$/.test(m) ? new Date(`${m}-01T00:00:00Z`) : now;
  const month = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), 1));
  const prev = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() - 1, 1));
  const next = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1));
  const key = (d: Date) => d.toISOString().slice(0, 7);

  const gridStart = addDays(month, -((month.getUTCDay() + 6) % 7)); // lundi
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).getTime();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight capitalize">{monthFmt.format(month)}</h1>
          <p className="text-sm text-muted">Projets et échéances.</p>
        </div>
        <div className="flex gap-2 text-sm">
          <Link href={`/calendar?m=${key(prev)}`} className="rounded-lg border border-line bg-surface px-3 py-1.5 hover:bg-surface-2">←</Link>
          <Link href={`/calendar?m=${key(new Date())}`} className="rounded-lg border border-line bg-surface px-3 py-1.5 hover:bg-surface-2">Aujourd&apos;hui</Link>
          <Link href={`/calendar?m=${key(next)}`} className="rounded-lg border border-line bg-surface px-3 py-1.5 hover:bg-surface-2">→</Link>
        </div>
      </header>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="grid grid-cols-7 border-b border-line bg-surface-2 text-center text-xs font-medium text-muted">
          {days.map((d) => (
            <div key={d} className="py-2">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((d) => {
            const inMonth = d.getUTCMonth() === month.getUTCMonth();
            const list = projects.filter((p) => p.startAt <= d && projectEnd(p) > d);
            return (
              <div key={d.toISOString()} className={`min-h-28 border-b border-r border-line p-1.5 ${inMonth ? "" : "bg-surface-2/60 text-muted"}`}>
                <p className={`mb-1 text-xs ${d.getTime() === today ? "inline-block rounded-full bg-white px-1.5 font-semibold text-black" : ""}`}>
                  {d.getUTCDate()}
                </p>
                <div className="space-y-1">
                  {list.length > 4 && <p className="text-[10px] text-muted">+{list.length - 3} autres</p>}
                  {list.slice(0, list.length > 4 ? 3 : 4).map((p) => (
                    <Link
                      key={p.id}
                      href={`/projects/${p.slug}`}
                      className={`block truncate rounded px-1.5 py-0.5 text-[11px] ${p.percent === 100 ? "bg-emerald-500/15 text-emerald-300" : "bg-white/[0.06] text-soft"}`}
                    >
                      {p.title}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
