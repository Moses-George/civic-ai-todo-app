"use client";

import { LogOut, Moon, Sun } from "lucide-react";

type TodoHeaderProps = {
  userName: string;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onSignOut: () => void;
};

export function TodoHeader({
  userName,
  theme,
  onToggleTheme,
  onSignOut,
}: TodoHeaderProps) {
  const nextTheme = theme === "light" ? "dark" : "light";

  return (
    <header className="flex items-center justify-between text-white">
      <div>
        <p className="mb-2 ml-[0.42em] text-[29px] font-bold tracking-[0.42em] sm:text-[34px]">
          TODO
        </p>
        <p className="hidden text-[15px] opacity-85 sm:block">
          Make room for what matters.
        </p>
      </div>
      <div className="flex items-center gap-2 sm:gap-[18px]">
        <span className="hidden max-w-[190px] truncate text-sm sm:inline">
          {userName}
        </span>
        <button
          aria-label={`Switch to ${nextTheme} theme`}
          className="flex size-10 items-center justify-center rounded-full transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none"
          onClick={onToggleTheme}
          type="button"
        >
          {theme === "light" ? (
            <Moon aria-hidden="true" size={23} strokeWidth={2} />
          ) : (
            <Sun aria-hidden="true" size={24} strokeWidth={2} />
          )}
        </button>
        <button
          className="flex items-center gap-2 rounded-full border border-current/30 bg-white/15 px-3 py-2 text-[13px] hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none sm:px-4 sm:text-sm"
          onClick={onSignOut}
          type="button"
        >
          <LogOut aria-hidden="true" size={16} />
          <span>Sign out</span>
        </button>
      </div>
    </header>
  );
}
