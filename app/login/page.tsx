"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { BrainCircuit, LogIn, MailCheck } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!supabase) {
      setMessage("Supabase keys are missing. Add them to .env.local first.");
      return;
    }

    setLoading(true);
    setMessage("");
    setNeedsEmailConfirmation(false);

    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

    setLoading(false);

    if (error) {
      const isEmailNotConfirmed = error.message.toLowerCase().includes("email not confirmed");

      if (isEmailNotConfirmed) {
        setNeedsEmailConfirmation(true);
        setMessage("Email này đã đăng ký nhưng chưa xác nhận. Bấm gửi lại mail xác nhận, hoặc tắt Confirm email trong Supabase Auth cho bản demo.");
        return;
      }

      setMessage(error.message);
      return;
    }

    router.replace(next);
    router.refresh();
  }

  async function handleResendConfirmation() {
    if (!supabase || !email.trim()) return;

    setResending(true);
    const redirectTo = typeof window !== "undefined" ? `${window.location.origin}/dashboard` : undefined;
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: {
        emailRedirectTo: redirectTo
      }
    });

    setResending(false);

    if (error) {
      setMessage(`Không gửi lại được mail xác nhận: ${error.message}`);
      return;
    }

    setMessage("Đã gửi lại mail xác nhận. Mở Gmail, bấm link confirm rồi quay lại đăng nhập.");
  }

  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-4 py-8">
      <main className="w-full max-w-md rounded-lg border border-line bg-panel p-6 shadow-soft sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-ink text-panel">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-ink">Login to MyLifeOS</h1>
            <p className="text-sm text-muted">Open your personal command center.</p>
          </div>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mb-5 rounded-md border border-amber/40 bg-amber/10 p-4 text-sm leading-6 text-ink">
            Supabase is not configured yet. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`, then restart the dev server.
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-ink">Email</span>
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="mt-2 h-11 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-ink">Password</span>
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required minLength={6} className="mt-2 h-11 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand" />
          </label>
          {message ? (
            <div className={needsEmailConfirmation ? "rounded-md border border-amber/40 bg-amber/10 p-3 text-sm leading-6 text-ink" : "rounded-md bg-canvas p-3 text-sm text-coral"}>
              <p>{message}</p>
              {needsEmailConfirmation ? (
                <button type="button" onClick={handleResendConfirmation} disabled={resending || !email.trim()} className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-panel disabled:cursor-not-allowed disabled:opacity-60">
                  <MailCheck className="h-4 w-4" />
                  {resending ? "Đang gửi lại" : "Gửi lại mail xác nhận"}
                </button>
              ) : null}
            </div>
          ) : null}
          <button disabled={loading || !isSupabaseConfigured} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-panel disabled:cursor-not-allowed disabled:opacity-60">
            <LogIn className="h-4 w-4" />
            {loading ? "Logging in" : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          No account yet? <Link href="/register" className="font-semibold text-brand">Create one</Link>
        </p>
      </main>
    </div>
  );
}