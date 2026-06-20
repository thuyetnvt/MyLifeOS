"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Lock, LogOut } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { LoadingState } from "@/components/status-state";

const publicRoutes = new Set(["/login", "/register"]);

export function AuthShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const isPublicRoute = useMemo(() => publicRoutes.has(pathname) || pathname.startsWith("/u/"), [pathname]);

  useEffect(() => {
    if (isPublicRoute || !isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setLoading(false);

      if (!data.session) {
        const next = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;
        router.replace(`/login?next=${encodeURIComponent(next)}`);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);

      if (!nextSession) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [isPublicRoute, pathname, router, searchParams]);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <div className="rounded-lg border border-line bg-panel p-6 shadow-soft sm:p-8">
          <div className="mb-5 grid h-12 w-12 place-items-center rounded-lg bg-canvas text-brand">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold text-ink">Supabase is not configured</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Add your Supabase project URL and anon key to `.env.local`, then restart the dev server. Auth routes are ready, but the app cannot check sessions until those keys exist.
          </p>
          <pre className="mt-5 overflow-x-auto rounded-md bg-canvas p-4 text-xs text-ink">NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...</pre>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/login" className="inline-flex h-10 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-panel">
              Open login
            </Link>
            <Link href="/register" className="inline-flex h-10 items-center justify-center rounded-md border border-line px-4 text-sm font-semibold text-ink">
              Create account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !session) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
        <LoadingState title="Checking your session" message="MyLifeOS is verifying your Supabase login." />
      </div>
    );
  }

  return <>{children}</>;
}

export function LogoutButton() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleLogout() {
    if (!supabase) return;

    setIsSigningOut(true);
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <button onClick={handleLogout} disabled={isSigningOut || !supabase} className="flex h-10 w-full items-center justify-between rounded-md border border-line px-3 text-sm font-semibold text-ink transition hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-60">
      <span>{isSigningOut ? "Signing out" : "Logout"}</span>
      <LogOut className="h-4 w-4" />
    </button>
  );
}

