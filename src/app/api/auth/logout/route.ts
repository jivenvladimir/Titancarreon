import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/shared/config/firebase";
import { isSameOrigin } from "@/shared/http/origin";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  (await cookies()).delete(SESSION_COOKIE_NAME);
  return Response.json({ ok: true });
}
