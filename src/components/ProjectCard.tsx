import Link from "next/link";
import { fmtDate, projectEnd } from "@/lib/format";
import type { ProjectWithProgress } from "@/lib/progress";

export function ProgressBar({ percent }: { percent: number }) {
  const color = percent === 100 ? "bg-emerald-400" : percent > 0 ? "grad" : "bg-white/15";
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(percent, 2)}%` }} />
    </div>
  );
}

export function ProjectCard({ p, showTrack = false }: { p: ProjectWithProgress; showTrack?: boolean }) {
  return (
    <Link
      href={`/projects/${p.slug}`}
      className="block rounded-2xl border border-line bg-surface p-5 transition hover:border-white/15 hover:bg-surface-2"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold tracking-tight">{p.title}</p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {showTrack && `${p.track.name} · `}
            {fmtDate(p.startAt)} → {fmtDate(projectEnd(p))}
          </p>
        </div>
        <span className="shrink-0 text-sm font-semibold tabular-nums">{p.percent}%</span>
      </div>
      <ProgressBar percent={p.percent} />
      {(p.curated || p.locked) && (
        <div className="mt-3 flex gap-1.5">
          {p.curated && <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-soft">corrigé auto</span>}
          {p.locked && <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-muted">pas encore ouvert</span>}
        </div>
      )}
    </Link>
  );
}
