"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const icons: Record<string, React.ReactNode> = {
  home: <path d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.4-6.4-1.4 1.4M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />,
  projects: <path d="M4 5h16M4 12h16M4 19h10" />,
  calendar: <path d="M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />,
  quiz: <path d="M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V14m0 3h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
  track: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  settings: <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4" />,
};

export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
}

const main = [
  { href: "/", label: "Aujourd'hui", icon: "home" },
  { href: "/projects", label: "Projets", icon: "projects" },
  { href: "/calendar", label: "Calendrier", icon: "calendar" },
  { href: "/quizzes", label: "QCM", icon: "quiz" },
] as const;

export function SidebarNav({ tracks }: { tracks: { slug: string; name: string }[] }) {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const item = (on: boolean) =>
    `flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] transition ${on ? "bg-surface-2 text-white" : "text-soft hover:bg-surface hover:text-white"}`;

  return (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3">
      <div className="space-y-0.5">
        {main.map((n) => (
          <Link key={n.href} href={n.href} className={item(active(n.href))}>
            <Icon name={n.icon} />
            {n.label}
          </Link>
        ))}
      </div>
      {tracks.length > 0 && (
        <div className="space-y-0.5">
          <p className="px-3 pb-1 text-[10px] font-medium uppercase tracking-[0.12em] text-muted">Mes cursus</p>
          {tracks.map((t) => (
            <Link key={t.slug} href={`/projects?track=${t.slug}`} className={item(false)}>
              <Icon name="track" />
              <span className="truncate">{t.name}</span>
            </Link>
          ))}
          <Link href="/welcome" className={item(false)}>
            <Icon name="settings" />
            Mes formations
          </Link>
        </div>
      )}
    </nav>
  );
}
