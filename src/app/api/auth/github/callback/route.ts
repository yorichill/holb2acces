import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { createSession } from "@/lib/session";

// Étape 2 : GitHub revient ici avec un code qu'on échange contre un token
export async function GET(req: NextRequest) {
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const jar = await cookies();
  const expected = jar.get("sh_oauth_state")?.value;
  jar.delete("sh_oauth_state");

  if (!code || !state || state !== expected) {
    return NextResponse.redirect(`${appUrl}/login?error=state`);
  }

  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${appUrl}/api/auth/github/callback`,
    }),
  });
  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenJson.access_token) {
    return NextResponse.redirect(`${appUrl}/login?error=token`);
  }

  const userRes = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${tokenJson.access_token}`,
      Accept: "application/vnd.github+json",
    },
  });
  if (!userRes.ok) {
    return NextResponse.redirect(`${appUrl}/login?error=profile`);
  }
  const gh = (await userRes.json()) as {
    id: number;
    login: string;
    name: string | null;
    avatar_url: string;
  };

  const user = await db.user.upsert({
    where: { githubId: gh.id },
    create: {
      githubId: gh.id,
      login: gh.login,
      name: gh.name,
      avatarUrl: gh.avatar_url,
      accessToken: tokenJson.access_token,
    },
    update: {
      login: gh.login,
      name: gh.name,
      avatarUrl: gh.avatar_url,
      accessToken: tokenJson.access_token,
    },
  });

  await createSession(user.id);
  return NextResponse.redirect(`${appUrl}/`);
}
