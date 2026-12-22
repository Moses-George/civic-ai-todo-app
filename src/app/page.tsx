import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TodoApp } from "@/component/todo/todo-app";
import { auth } from "@/lib/auth";

export default function Home() {
  return (
    <Suspense fallback={<main className="page-loading">Loading your lists...</main>}>
      <AuthenticatedTodoApp />
    </Suspense>
  );
}

async function AuthenticatedTodoApp() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    redirect("/signin");
  }

  return (
    <TodoApp
      user={{
        name: session.user.name,
        email: session.user.email,
      }}
    />
  );
}
