import { createClient } from "@supabase/supabase-js";
import { Rocket } from "lucide-react";
import type { Database } from "@/lib/database.types";

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return <Shell title="Public profile unavailable" message="Supabase env vars are required to render public profiles." />;
  }

  const supabase = createClient<Database>(url, key);
  const { data: profile } = await supabase.from("profiles").select("*").eq("public_slug", username).maybeSingle();

  if (!profile) {
    return <Shell title="Profile not found" message="This public profile does not exist yet." />;
  }

  const { data: projects } = await supabase.from("projects").select("*").eq("user_id", profile.id).eq("public", true).order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-canvas px-4 py-8 text-ink">
      <section className="mx-auto w-full max-w-5xl rounded-lg border border-line bg-panel p-6 shadow-soft sm:p-8">
        <p className="text-sm font-semibold text-brand">Portfolio</p>
        <h1 className="mt-2 text-4xl font-semibold">{profile.full_name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{profile.headline}</p>
        <p className="mt-5 max-w-3xl text-sm leading-6 text-muted">{profile.bio}</p>
      </section>
      <section className="mx-auto mt-6 grid w-full max-w-5xl gap-4 md:grid-cols-3">
        {(projects ?? []).map((project) => (
          <article key={project.id} className="rounded-lg border border-line bg-panel p-5 shadow-soft">
            <Rocket className="h-5 w-5 text-brand" />
            <h2 className="mt-4 font-semibold text-ink">{project.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{project.description}</p>
            <p className="mt-3 text-xs text-muted">{project.tech_stack?.join(" · ")}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

function Shell({ title, message }: { title: string; message: string }) {
  return <main className="grid min-h-screen place-items-center bg-canvas px-4"><section className="max-w-md rounded-lg border border-line bg-panel p-6 text-center shadow-soft"><h1 className="text-2xl font-semibold text-ink">{title}</h1><p className="mt-3 text-sm text-muted">{message}</p></section></main>;
}