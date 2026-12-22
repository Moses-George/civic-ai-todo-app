import { auth } from "@/lib/auth";
import { consumePasswordResetEmailFailure } from "@/lib/password-reset-email-failures";
import { toNextJsHandler } from "better-auth/next-js";

const handlers = toNextJsHandler(auth);

export const GET = handlers.GET;

export async function POST(request: Request) {
  const response = await handlers.POST(request);
  // Better Auth logs callback failures but otherwise returns a generic success response.
  if (!consumePasswordResetEmailFailure(request)) return response;

  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.set("content-type", "application/json");
  return new Response(
    JSON.stringify({
      code: "PASSWORD_RESET_EMAIL_FAILED",
      message: "Unable to send the reset email. Please try again later.",
    }),
    { status: 502, headers },
  );
}