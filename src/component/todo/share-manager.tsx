"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { todoApi } from "@/lib/todo-api";

type ShareManagerProps = {
  listId: string;
  onClose: () => void;
};

export function ShareManager({ listId, onClose }: ShareManagerProps) {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const shares = useQuery({
    queryKey: ["shares", listId],
    queryFn: () => todoApi.getShares(listId),
  });
  const addShare = useMutation({
    mutationFn: (recipient: string) => todoApi.addShare(listId, recipient),
    onSuccess: async () => {
      setEmail("");
      setMessage("List shared successfully.");
      await queryClient.invalidateQueries({ queryKey: ["shares", listId] });
      await queryClient.invalidateQueries({ queryKey: ["lists"] });
    },
    onError: (error: Error) => setMessage(error.message),
  });
  const removeShare = useMutation({
    mutationFn: (shareId: string) => todoApi.removeShare(listId, shareId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["shares", listId] });
      await queryClient.invalidateQueries({ queryKey: ["lists"] });
    },
    onError: (error: Error) => setMessage(error.message),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const recipient = email.trim();
    if (!recipient) return;
    setMessage("");
    addShare.mutate(recipient);
  }

  return (
    <section
      aria-labelledby="share-heading"
      className="mb-4 rounded-md border border-border bg-surface p-4 shadow-xl shadow-slate-950/10"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-foreground" id="share-heading">
            Share this list
          </h2>
          <p className="mt-1 text-sm text-muted">
            Add someone with an existing CivicAi Todo account.
          </p>
        </div>
        <button
          aria-label="Close share settings"
          className="rounded px-2 text-2xl leading-none text-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
          onClick={onClose}
          type="button"
        >
          ×
        </button>
      </div>
      <form className="flex flex-wrap gap-2" onSubmit={submit}>
        <label className="sr-only" htmlFor="share-email">
          Collaborator email
        </label>
        <input
          autoComplete="email"
          className="min-h-10 min-w-0 flex-1 rounded border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent"
          id="share-email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          required
          type="email"
          value={email}
        />
        <button
          className="rounded bg-accent px-4 py-2 text-sm font-bold text-white focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-50"
          disabled={addShare.isPending}
          type="submit"
        >
          {addShare.isPending ? "Sharing..." : "Share list"}
        </button>
      </form>
      {message && (
        <p aria-live="polite" className="mt-3 text-sm text-accent">
          {message}
        </p>
      )}
      {shares.isLoading ? (
        <p className="mt-3 text-sm text-muted">Loading collaborators...</p>
      ) : shares.isError ? (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {shares.error.message}
        </p>
      ) : shares.data?.length ? (
        <ul className="mt-3 divide-y divide-border">
          {shares.data.map((share) => (
            <li
              className="flex items-center justify-between gap-3 py-2 text-sm"
              key={share.id}
            >
              <span className="min-w-0">
                <span className="block truncate font-bold text-foreground">
                  {share.name}
                </span>
                <span className="block truncate text-muted">{share.email}</span>
              </span>
              <button
                className="rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 dark:hover:bg-red-950/30"
                disabled={removeShare.isPending}
                onClick={() => removeShare.mutate(share.id)}
                type="button"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">No collaborators yet.</p>
      )}
    </section>
  );
}
