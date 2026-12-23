"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";

type AuthFormProps = {
  mode: "signin" | "signup";
};

function getAuthError(status: number | undefined, message: string | undefined) {
  const detail = message?.trim() ?? "";
  if (
    status === 409 ||
    /already exists|already registered|already taken/i.test(detail)
  ) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (
    status === 401 ||
    /invalid.*(credential|password)|incorrect.*password/i.test(detail)
  ) {
    return "That email or password is not correct.";
  }
  return detail || "We couldn't complete that request. Please try again.";
}

const fieldClass =
  "h-[58px] w-full rounded-[3px] border border-slate-200 bg-white px-4 text-base font-normal text-slate-800 outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15";

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isSignUp = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password || (isSignUp && !name.trim())) {
      setError("Please fill in every field.");
      return;
    }
    if (isSignUp && password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = isSignUp
        ? await signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
          })
        : await signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError(getAuthError(result.error.status, result.error.message));
        return;
      }

      router.replace("/");
      router.refresh();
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

  const title = isSignUp ? "Create your account" : "Welcome back";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_10%_12%,rgb(220_213_255_/_75%),transparent_32%),radial-gradient(ellipse_at_93%_88%,rgb(231_221_255_/_70%),transparent_34%),#f6f5ff] p-3.5 sm:p-7">
      <section
        aria-labelledby="auth-title"
        className="relative flex min-h-[min(650px,calc(100vh-28px))] w-full max-w-[1120px] items-center justify-center bg-white px-6 pb-11 pt-24 shadow-[0_24px_70px_rgb(53_45_100_/_10%)] sm:min-h-[650px] sm:px-8 sm:pb-[54px] sm:pt-[72px]"
      >
        <Link
          aria-label="Back to sign in"
          className="absolute left-5 top-5 flex size-11 items-center justify-center rounded-full border border-slate-200 font-sans text-[34px] leading-none text-slate-800 hover:bg-violet-50 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:left-10 sm:top-10 sm:size-14"
          href="/"
        >
          <span aria-hidden="true">‹</span>
        </Link>
        <div className="w-full max-w-[560px] text-center">
          <Link
            aria-label="CivicAi Todo home"
            className="mb-7 inline-block text-[22px] font-bold tracking-tight text-accent"
            href="/"
          >
            CivicAi Todo
          </Link>
          <p className="mb-3 text-xs font-bold tracking-[0.16em] text-violet-700">
            YOUR DAY, A LITTLE MORE ORGANIZED
          </p>
          <h1
            className="text-[clamp(26px,4vw,34px)] font-bold tracking-[-0.035em] text-slate-900"
            id="auth-title"
          >
            {title}
          </h1>
          <p className="mb-8 mt-3.5 text-base leading-6 text-slate-500">
            {isSignUp
              ? "Sign up to keep your lists with you everywhere."
              : "Sign in to pick up right where you left off."}
          </p>

          <form className="grid gap-[18px] text-left" onSubmit={handleSubmit} noValidate>
            {isSignUp && (
              <label className="grid gap-2 text-sm font-bold text-slate-600">
                <span>Your name</span>
                <input
                  autoComplete="name"
                  className={fieldClass}
                  name="name"
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  value={name}
                />
              </label>
            )}
            <label className="grid gap-2 text-sm font-bold text-slate-600">
              <span>Email address</span>
              <input
                autoComplete="email"
                className={fieldClass}
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email address"
                type="email"
                value={email}
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-slate-600">
              <span>Password</span>
              <span className="relative">
                <input
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  className={`${fieldClass} pr-14`}
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-1 flex w-11 items-center justify-center rounded text-slate-500 hover:text-slate-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" size={19} />
                  ) : (
                    <Eye aria-hidden="true" size={19} />
                  )}
                </button>
              </span>
            </label>
            {error && (
              <p
                aria-live="assertive"
                className="m-0 rounded bg-red-50 px-3.5 py-3 text-sm leading-5 text-red-800"
                role="alert"
              >
                {error}
              </p>
            )}
            <button
              className="mt-2 h-16 rounded-[3px] bg-accent text-base font-bold text-white! transition hover:brightness-105 cursor-pointer transition-transform duration-150 active:scale-95 focus-visible:ring-4 focus-visible:ring-accent/30 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting
                ? "Please wait..."
                : isSignUp
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <p className="mt-[22px] text-base text-slate-500">
            {!isSignUp && (
              <Link
                className="mb-3 block font-bold text-violet-800 hover:underline"
                href="/forgot-password"
              >
                Forgot password?
              </Link>
            )}
            {isSignUp ? "Already have an account?" : "New to CivicAi Todo?"}{" "}
            <Link
              className="font-bold text-violet-800 hover:underline"
              href={isSignUp ? "/signin" : "/signup"}
            >
              {isSignUp ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
