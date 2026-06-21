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
        <div className="relative overflow-hidden rounded-lg border border-line/80 bg-panel p-6 shadow-soft sm:p-8">
          <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-brand/10 blur-3xl" />
          <div className="relative mb-5 grid h-14 w-14 place-items-center rounded-lg border border-line bg-canvas text-brand shadow-sm">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="relative text-2xl font-semibold text-ink">Supabase is not configured</h1>
          <p className="relative mt-3 text-sm leading-6 text-muted">
            Add your Supabase project URL and anon key to `.env.local`, then restart the dev server. Auth routes are ready, but the app cannot check sessions until those keys exist.
          </p>
          <pre className="relative mt-5 overflow-x-auto rounded-md border border-line bg-canvas p-4 text-xs text-ink shadow-sm">NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...</pre>
          <div className="relative mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/login" className="inline-flex h-10 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-panel shadow-soft hover:-translate-y-0.5">
              Open login
            </Link>
            <Link href="/register" className="inline-flex h-10 items-center justify-center rounded-md border border-line bg-panel px-4 text-sm font-semibold text-ink shadow-sm hover:border-brand/30 hover:bg-canvas">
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
    <button onClick={handleLogout} disabled={isSigningOut || !supabase} className="group flex h-10 w-full items-center justify-between rounded-md border border-line bg-panel px-3 text-sm font-semibold text-ink shadow-sm hover:border-coral/30 hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-60">
      <span>{isSigningOut ? "Signing out" : "Logout"}</span>
      <span className="grid h-7 w-7 place-items-center rounded-md bg-canvas text-muted transition group-hover:bg-panel group-hover:text-coral">
        <LogOut className="h-4 w-4" />
      </span>
    </button>
  );
}