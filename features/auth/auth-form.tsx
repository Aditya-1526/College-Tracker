"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/constants/app";
import { useAuth } from "@/hooks/use-auth";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/";
  const { login, signup } = useAuth();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const form = new FormData(event.currentTarget);

    try {
      if (mode === "signup") {
        await signup({
          name: String(form.get("name") ?? ""),
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? "")
        });
      } else {
        await login({
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? "")
        });
      }
      router.push(redirect);
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Authentication failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-4 py-12">
      <section className="w-full rounded-lg border border-line bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">{APP_NAME}</p>
        <h1 className="mt-2 text-2xl font-semibold text-ink">{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 text-sm text-muted">
          {mode === "signup" ? "Save colleges and keep comparison sets ready for review." : "Log in to manage your shortlist and saved comparisons."}
        </p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          {mode === "signup" ? (
            <label className="block text-sm">
              <span className="font-medium text-ink">Name</span>
              <input name="name" required minLength={2} className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3" autoComplete="name" />
            </label>
          ) : null}
          <label className="block text-sm">
            <span className="font-medium text-ink">Email</span>
            <input name="email" required type="email" className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3" autoComplete="email" />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-ink">Password</span>
            <input name="password" required type="password" minLength={mode === "signup" ? 8 : 1} className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3" autoComplete={mode === "signup" ? "new-password" : "current-password"} />
          </label>
          {error ? <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p> : null}
          <Button className="w-full" disabled={pending}>
            {pending ? "Please wait" : mode === "signup" ? "Create account" : "Log in"}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          {mode === "signup" ? "Already have an account?" : "New to CampusCompass?"}{" "}
          <Link className="font-medium text-brand-700 hover:underline" href={mode === "signup" ? "/login" : "/signup"}>
            {mode === "signup" ? "Log in" : "Create an account"}
          </Link>
        </p>
        <p className="mt-3 text-center text-xs text-muted">Demo: student@campuscompass.dev / Password@123</p>
      </section>
    </div>
  );
}
