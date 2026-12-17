import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

const errors: Record<string, string> = {
  config: "La connexion GitHub n'est pas encore configurée (GITHUB_CLIENT_ID manquant dans .env).",
  state: "La connexion a expiré ou a été interrompue. Réessaie.",
  token: "GitHub a refusé l'échange du code. Vérifie GITHUB_CLIENT_SECRET.",
  profile: "Impossible de lire ton profil GitHub.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getCurrentUser()) redirect("/");
  const { error } = await searchParams;
  const githubReady = Boolean(process.env.GITHUB_CLIENT_ID);
  const devMode = process.env.NODE_ENV !== "production";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black p-6">
      <div className="iris pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="w-full max-w-sm relative rounded-3xl border border-white/10 bg-black/75 p-8 backdrop-blur-xl">
        <div className="mb-6 flex items-center gap-2">
          <span className="text-2xl font-semibold tracking-tight">holb2acces<sup className="ml-0.5 text-[10px] font-medium text-muted">ML</sup></span>
        </div>
        <h1 className="mb-1 mt-6 text-lg font-semibold">Connexion</h1>
        <p className="mb-6 text-sm text-muted">Projets, corrections, QCM et planning.</p>

        {error && <p className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{errors[error] ?? "Erreur de connexion."}</p>}

        <a
          href="/api/auth/github"
          className="btn w-full px-4 py-2.5 text-sm"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4 fill-current" aria-hidden>
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          Se connecter avec GitHub
        </a>

        {!githubReady && devMode && (
          <form action="/api/auth/local" method="post" className="mt-3">
            <button className="w-full rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium hover:bg-white/5">
              Continuer en mode local
            </button>
            <p className="mt-2 text-xs text-muted">Disponible tant que GitHub n&apos;est pas configuré.</p>
          </form>
        )}
      </div>
    </main>
  );
}
