"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { resetPassword } from "@/lib/auth-client";

export function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!token) {
      setError("This reset link is missing its token. Request a new link.");
      return;
    }
    if (password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await resetPassword({ newPassword: password, token });
      if (result.error) {
        setError(result.error.message ?? "This reset link is invalid or expired.");
        return;
      }
      setMessage("Your password has been changed. You can now sign in.");
      window.setTimeout(() => {
        router.replace("/signin");
        router.refresh();
      }, 1200);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "We couldn't reset your password.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "h-[58px] w-full rounded-[3px] border border-slate-200 bg-white px-4 text-base font-normal text-slate-800 outline-none focus:border-accent focus:ring-4 focus:ring-accent/15";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_10%_12%,rgb(220_213_255_/_75%),transparent_32%),radial-gradient(ellipse_at_93%_88%,rgb(231_221_255_/_70%),transparent_34%),#f6f5ff] p-3.5 sm:p-7">
      <section
        aria-labelledby="reset-title"
        className="w-full max-w-[650px] bg-white px-6 py-12 shadow-[0_24px_70px_rgb(53_45_100_/_10%)] sm:px-12 sm:py-16"
      >
        <p className="mb-5 ml-[0.42em] text-center text-xl font-bold tracking-[0.42em] text-accent">
          TODO
        </p>
        <h1
          className="text-center text-3xl font-bold tracking-tight text-slate-900"
          id="reset-title"
        >
          Choose a new password
        </h1>
        <p className="mb-8 mt-3 text-center text-base text-slate-500">
          Use at least 8 characters for your new password.
        </p>
        <form className="grid gap-4" onSubmit={submit}>
          <label className="grid gap-2 text-sm font-bold text-slate-600">
            <span>New password</span>
            <input
              autoComplete="new-password"
              className={inputClass}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <label className="grid gap-2 text-sm font-bold text-slate-600">
            <span>Confirm new password</span>
            <input
              autoComplete="new-password"
              className={inputClass}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              type="password"
              value={confirmPassword}
            />
          </label>
          {error && (
            <p className="rounded bg-red-50 px-3.5 py-3 text-sm text-red-800" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800" role="status">
              {message}
            </p>
          )}
          <button
            className="mt-3 h-14 rounded bg-accent font-bold text-white! hover:brightness-105 focus-visible:ring-4 focus-visible:ring-accent/30 disabled:opacity-60"
            disabled={submitting}
            type="submit"
          >
            {submitting ? "Updating..." : "Update password"}
          </button>
        </form>
      </section>
    </main>
  );
}
