import { NextResponse } from "next/server";
import { cookies } from "next/headers";

// Étape 1 : redirige vers GitHub
export async function GET() {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  if (!clientId) {
    return NextResponse.redirect(`${appUrl}/login?error=config`);
  }
  const state = crypto.randomUUID();
  (await cookies()).set("sh_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${appUrl}/api/auth/github/callback`,
    scope: "read:user",
    state,
  });
  return NextResponse.redirect(`https://github.com/login/oauth/authorize?${params}`);
}
