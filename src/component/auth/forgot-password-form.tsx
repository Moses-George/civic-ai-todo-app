"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { requestPasswordReset } from "@/lib/auth-client";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Enter the email address associated with your account.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await requestPasswordReset({
        email: email.trim(),
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (result.error) {
        setError(result.error.message ?? "Unable to send a reset link.");
        return;
      }
      setSubmitted(true);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "We couldn't connect. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_10%_12%,rgb(220_213_255_/_75%),transparent_32%),radial-gradient(ellipse_at_93%_88%,rgb(231_221_255_/_70%),transparent_34%),#f6f5ff] p-3.5 sm:p-7">
      <section
        aria-labelledby="forgot-password-title"
        className="relative w-full max-w-[680px] bg-white px-6 py-12 shadow-[0_24px_70px_rgb(53_45_100_/_10%)] sm:px-14 sm:py-16"
      >
        <Link
          className="absolute left-5 top-5 flex size-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-violet-50 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:left-8 sm:top-8"
          href="/signin"
        >
          <ArrowLeft aria-hidden="true" size={18} />
          <span className="sr-only">Back to sign in</span>
        </Link>
        <div className="mx-auto max-w-[460px] text-center">
          <p className="mb-6 ml-[0.42em] text-xl font-bold tracking-[0.42em] text-accent">
            TODO
          </p>
          {submitted ? (
            <>
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <Mail aria-hidden="true" size={25} />
              </div>
              <h1
                className="text-3xl font-bold tracking-tight text-slate-900"
                id="forgot-password-title"
              >
                Check your inbox
              </h1>
              <p className="mt-3 text-base leading-6 text-slate-600" role="status">
                If an account uses <strong>{email.trim()}</strong>, a secure
                password reset link is on its way.
              </p>
              <Link
                className="mt-7 inline-flex min-h-12 items-center justify-center rounded-lg bg-accent px-6 font-bold text-white! hover:brightness-105 focus-visible:ring-4 focus-visible:ring-accent/30 focus-visible:outline-none"
                href="/signin"
              >
                Back to sign in
              </Link>
            </>
          ) : (
            <>
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-accent/10 text-accent">
                <Mail aria-hidden="true" size={25} />
              </div>
              <h1
                className="text-3xl font-bold tracking-tight text-slate-900"
                id="forgot-password-title"
              >
                Forgot your password?
              </h1>
              <p className="mb-8 mt-3 text-base leading-6 text-slate-600">
                No worries. Enter your email and we’ll send you a secure link to
                reset it.
              </p>
              <form className="grid gap-4 text-left" onSubmit={handleSubmit}>
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  <span>Email address</span>
                  <input
                    autoComplete="email"
                    className="h-14 rounded-lg border border-slate-300 bg-white px-4 text-base font-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-4 focus:ring-accent/15"
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    required
                    type="email"
                    value={email}
                  />
                </label>
                {error && (
                  <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                    {error}
                  </p>
                )}
                <button
                  className="mt-2 flex h-14 items-center justify-center gap-2 rounded-lg bg-accent font-bold text-white! transition hover:brightness-105 focus-visible:ring-4 focus-visible:ring-accent/30 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
                  disabled={isSubmitting}
                  type="submit"
                >
                  {isSubmitting ? "Sending..." : "Send reset link"}
                </button>
              </form>
              <p className="mt-6 text-sm text-slate-500">
                Remember your password?{" "}
                <Link className="font-bold text-violet-800 hover:underline" href="/signin">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
