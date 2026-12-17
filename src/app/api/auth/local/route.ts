import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession } from "@/lib/session";

// Connexion locale sans GitHub, uniquement en développement et tant que l'OAuth n'est pas configuré.
export async function POST() {
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  if (process.env.NODE_ENV === "production" || process.env.GITHUB_CLIENT_ID) {
    return NextResponse.redirect(`${appUrl}/login`, 303);
  }
  const user = await db.user.upsert({
    where: { githubId: 0 },
    create: { githubId: 0, login: "local", name: "Mode local" },
    update: {},
  });
  await createSession(user.id);
  return NextResponse.redirect(`${appUrl}/`, 303);
}
