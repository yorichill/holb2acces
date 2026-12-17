import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { SidebarNav } from "@/components/Sidebar";
import { getSchedule, getUserQuizzes } from "@/lib/schedule";
import { evaluationStatus } from "@/lib/quiz";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const now = new Date();
  // Première connexion : choisir sa ou ses formations
  const schedule = await getSchedule(user.id);
  if (schedule.size === 0) redirect("/welcome");
  const tracks = [...schedule.values()].sort((a, b) => a.startAt.getTime() - b.startAt.getTime()).map(({ slug, name }) => ({ slug, name }));

  // Prochaine évaluation QCM (planning personnel), mise en avant en bas de la barre latérale
  const nextEval = (await getUserQuizzes(user.id, schedule)).find(
    (q) => q.kind === "evaluation" && ["open", "upcoming"].includes(evaluationStatus(q.opensAt, q.attempts.some((a) => a.submittedAt), now)),
  );
  // « Jeudi » cette semaine, sinon la date complète
  const soon = nextEval?.opensAt && nextEval.opensAt.getTime() - now.getTime() < 6 * 86400000;
  const day =
    nextEval?.opensAt &&
    new Intl.DateTimeFormat("fr-FR", soon ? { weekday: "long", timeZone: "UTC" } : { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(nextEval.opensAt);

  return (
    <div className="flex min-h-screen bg-black">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-line">
        <Link href="/" className="px-5 pb-6 pt-6 text-lg font-semibold tracking-tight text-white">
          holb2acces<sup className="ml-0.5 text-[9px] font-medium text-muted">ML</sup>
        </Link>
        <SidebarNav tracks={tracks} />

        {nextEval && (
          <div className="mx-3 mb-3 rounded-2xl border border-line bg-surface p-4">
            <p className="bg-gradient-to-r from-sky-300 via-violet-300 to-orange-300 bg-clip-text text-xs font-medium capitalize text-transparent">{day}</p>
            <p className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug">{nextEval.title.replace("Évaluation : ", "QCM · ")}</p>
            <Link href={`/quizzes/${nextEval.slug}`} className="btn mt-3 w-full px-3 py-1.5 text-xs">
              Commencer · {nextEval.durationMin} min
            </Link>
          </div>
        )}

        <div className="flex items-center gap-3 border-t border-line px-5 py-4">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatarUrl} alt="" className="h-7 w-7 rounded-full" />
          ) : (
            <span className="grid h-7 w-7 place-items-center rounded-full bg-surface-2 text-xs">{user.login[0]?.toUpperCase()}</span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] text-white">{user.name ?? user.login}</p>
            <form action="/api/auth/logout" method="post">
              <button className="text-[11px] text-muted hover:text-white">Se déconnecter</button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-8 py-7">{children}</main>
    </div>
  );
}
