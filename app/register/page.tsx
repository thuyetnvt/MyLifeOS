"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { BrainCircuit, UserPlus } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!supabase) {
      setMessage("Supabase keys are missing. Add them to .env.local first.");
      return;
    }

    setLoading(true);
    setMessage("");
    setSuccess(false);

    const redirectTo = typeof window !== "undefined" ? `${window.location.origin}/dashboard` : undefined;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectTo,
        data: {
          full_name: fullName
        }
      }
    });

    if (error) {
      setLoading(false);
      setMessage(error.message);
      return;
    }

    if (!data.user) {
      setLoading(false);
      setMessage("Supabase did not return a user. Check your Auth settings and try again.");
      return;
    }

    if (data.session) {
      const slugBase = email.split("@")[0].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "user";
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: fullName,
        headline: "MyLifeOS user",
        public_slug: `${slugBase}-${data.user.id.slice(0, 8)}`
      });

      if (profileError) {
        setLoading(false);
        setMessage(`Account created, but profile setup failed: ${profileError.message}. Did you run supabase/schema.sql?`);
        return;
      }

      setLoading(false);
      router.replace("/dashboard");
      router.refresh();
      return;
    }

    setLoading(false);
    setSuccess(true);
    setMessage("Account created. Check your email to confirm your account, then login. For local demo, you can disable Confirm email in Supabase Auth settings.");
  }

  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-4 py-8">
      <main className="w-full max-w-md rounded-lg border border-line bg-panel p-6 shadow-soft sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-ink text-panel">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-ink">Create MyLifeOS account</h1>
            <p className="text-sm text-muted">Start your personal dashboard.</p>
          </div>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mb-5 rounded-md border border-amber/40 bg-amber/10 p-4 text-sm leading-6 text-ink">
            Supabase is not configured yet. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`, then restart the dev server.
          </div>
        ) : null}

        {success ? (
          <div className="mb-5 rounded-md border border-mint/40 bg-mint/10 p-4 text-sm leading-6 text-ink">
            {message}
            <Link href="/login" className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-panel">
              Go to login
            </Link>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-ink">Full name</span>
            <input value={fullName} onChange={(event) => setFullName(event.target.value)} required className="mt-2 h-11 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-ink">Email</span>
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="mt-2 h-11 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-ink">Password</span>
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required minLength={6} className="mt-2 h-11 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand" />
          </label>
          {message && !success ? <p className="rounded-md bg-canvas p-3 text-sm text-coral">{message}</p> : null}
          <button disabled={loading || !isSupabaseConfigured} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-panel disabled:cursor-not-allowed disabled:opacity-60">
            <UserPlus className="h-4 w-4" />
            {loading ? "Creating account" : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account? <Link href="/login" className="font-semibold text-brand">Login</Link>
        </p>
      </main>
    </div>
  );
}
