import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Image from "next/image";
import loadingImage from "@/assets/images/loading.svg";
import { TodoApp } from "@/component/todo/todo-app";
import { auth } from "@/lib/auth";

export default function Home() {
  return (
    <Suspense
      fallback={
        <main
          aria-label="Loading your lists"
          className="page-loading"
          role="status"
        >
          <Image alt="" height={48} src={loadingImage} width={48} />
        </main>
      }
    >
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
