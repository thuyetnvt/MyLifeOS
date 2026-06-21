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
      setMessage("Thiếu Supabase key. Thêm vào .env.local trước đã.");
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
      setMessage("Supabase không trả về user. Kiểm tra cài đặt Auth rồi thử lại.");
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
        setMessage(`Tạo tài khoản xong, nhưng tạo hồ sơ bị lỗi: ${profileError.message}. Bạn đã chạy supabase/schema.sql chưa?`);
        return;
      }

      setLoading(false);
      router.replace("/dashboard");
      router.refresh();
      return;
    }

    setLoading(false);
    setSuccess(true);
    setMessage("Tạo tài khoản xong. Kiểm tra email để xác nhận tài khoản rồi đăng nhập. Nếu demo local, có thể tắt Confirm email trong Supabase Auth settings.");
  }

  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-4 py-8">
      <main className="w-full max-w-md rounded-lg border border-line bg-panel p-6 shadow-soft sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-ink text-panel">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-ink">Tạo tài khoản MyLifeOS</h1>
            <p className="text-sm text-muted">Bắt đầu dashboard cá nhân của bạn.</p>
          </div>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mb-5 rounded-md border border-amber/40 bg-amber/10 p-4 text-sm leading-6 text-ink">
            Chưa cấu hình Supabase. Thêm `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` vào `.env.local`, rồi khởi động lại dev server.
          </div>
        ) : null}

        {success ? (
          <div className="mb-5 rounded-md border border-mint/40 bg-mint/10 p-4 text-sm leading-6 text-ink">
            {message}
            <Link href="/login" className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-panel">
              Đi tới đăng nhập
            </Link>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-ink">Họ tên</span>
            <input value={fullName} onChange={(event) => setPassword(event.target.value)} required className="mt-2 h-11 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-ink">Email</span>
            <input value={email} onChange={(event) => setPassword(event.target.value)} type="email" required className="mt-2 h-11 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-ink">Mật khẩu</span>
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required minLength={6} className="mt-2 h-11 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand" />
          </label>
          {message && !success ? <p className="rounded-md bg-canvas p-3 text-sm text-coral">{message}</p> : null}
          <button disabled={loading || !isSupabaseConfigured} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-panel disabled:cursor-not-allowed disabled:opacity-60">
            <UserPlus className="h-4 w-4" />
            {loading ? "Đang tạo tài khoản" : "Đăng ký"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Đã có tài khoản? <Link href="/login" className="font-semibold text-brand">Đăng nhập</Link>
        </p>
      </main>
    </div>
  );
}
