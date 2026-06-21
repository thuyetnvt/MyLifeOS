"use client";

import { FormEvent, useEffect, useState } from "react";
import { Github, Linkedin, Mail, Rocket } from "lucide-react";
import { EmptyState, LoadingState } from "@/components/status-state";
import { supabase } from "@/lib/supabase";
import type { Tables } from "@/lib/database.types";

type Profile = Tables<"profiles">;
type Project = Tables<"projects">;

export default function ProfilePage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadProfile() {
    if (!supabase) return;
    setLoading(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const id = sessionData.session?.user.id ?? null;
    setUserId(id);
    if (!id) {
      setLoading(false);
      return;
    }
    const [profileResult, projectResult] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", id).maybeSingle(),
      supabase.from("projects").select("*").order("created_at", { ascending: false })
    ]);
    setProfile(profileResult.data ?? null);
    setProjects(projectResult.data ?? []);
    setLoading(false);
  }

  useEffect(() => { loadProfile(); }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userId) return;
    const form = new FormData(event.currentTarget);
    await supabase.from("profiles").upsert({
      id: userId,
      full_name: String(form.get("full_name") ?? ""),
      headline: String(form.get("headline") ?? ""),
      bio: String(form.get("bio") ?? ""),
      avatar_url: String(form.get("avatar_url") ?? ""),
      public_slug: String(form.get("public_slug") ?? "").toLowerCase().replace(/[^a-z0-9-]+/g, "-")
    });
    await loadProfile();
  }

  async function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userId) return;
    const form = new FormData(event.currentTarget);
    await supabase.from("projects").insert({
      user_id: userId,
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      tech_stack: String(form.get("tech_stack") ?? "").split(",").map((item) => item.trim()).filter(Boolean),
      github_url: String(form.get("github_url") ?? ""),
      demo_url: String(form.get("demo_url") ?? ""),
      cover_image: String(form.get("cover_image") ?? ""),
      public: form.get("public") === "on"
    });
    event.currentTarget.reset();
    await loadProfile();
  }

  if (loading) return <div className="mx-auto w-full max-w-6xl px-4 py-5"><LoadingState title="Đang tải hồ sơ" message="Đang đọc hồ sơ portfolio của bạn." /></div>;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
      <section className="rounded-lg border border-line bg-panel p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div><p className="text-sm font-semibold text-brand">Hồ sơ portfolio công khai</p><h1 className="mt-2 text-3xl font-semibold text-ink sm:text-4xl">{profile?.full_name || "Tên của bạn"}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{profile?.headline || "Thêm headline của bạn bên dưới."}</p></div>
          <div className="flex gap-2"><button className="grid h-10 w-10 place-items-center rounded-md border border-line text-ink"><Github className="h-5 w-5" /></button><button className="grid h-10 w-10 place-items-center rounded-md border border-line text-ink"><Linkedin className="h-5 w-5" /></button><button className="grid h-10 w-10 place-items-center rounded-md border border-line text-ink"><Mail className="h-5 w-5" /></button></div>
        </div>
        {profile?.public_slug ? <p className="mt-4 text-sm text-muted">Link công khai: /u/{profile.public_slug}</p> : null}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveProfile} className="rounded-lg border border-line bg-panel p-5 shadow-soft"><h2 className="text-lg font-semibold text-ink">Chỉnh hồ sơ</h2><div className="mt-4 space-y-3"><Field label="Họ tên" name="full_name" defaultValue={profile?.full_name ?? ""} /><Field label="Headline" name="headline" defaultValue={profile?.headline ?? ""} /><Field label="URL ảnh đại diện" name="avatar_url" defaultValue={profile?.avatar_url ?? ""} /><Field label="Slug công khai" name="public_slug" defaultValue={profile?.public_slug ?? ""} /><label className="block"><span className="text-sm font-medium text-ink">Giới thiệu</span><textarea name="bio" defaultValue={profile?.bio ?? ""} className="mt-2 min-h-24 w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink" /></label><button className="h-10 w-full rounded-md bg-ink text-sm font-semibold text-panel">Lưu hồ sơ</button></div></form>
        <form onSubmit={addProject} className="rounded-lg border border-line bg-panel p-5 shadow-soft"><h2 className="text-lg font-semibold text-ink">Thêm project</h2><div className="mt-4 space-y-3"><Field label="Tiêu đề" name="title" /><Field label="Mô tả" name="description" /><Field label="Tech stack, cách nhau bằng dấu phẩy" name="tech_stack" /><Field label="URL GitHub" name="github_url" /><Field label="URL demo" name="demo_url" /><Field label="Ảnh bìa" name="cover_image" /><label className="flex items-center gap-2 text-sm text-ink"><input name="public" type="checkbox" defaultChecked /> Public</label><button className="h-10 w-full rounded-md bg-ink text-sm font-semibold text-panel">Thêm project</button></div></form>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {projects.length ? projects.map((project) => <article key={project.id} className="rounded-lg border border-line bg-panel p-5 shadow-soft"><Rocket className="h-5 w-5 text-brand" /><h2 className="mt-4 font-semibold text-ink">{project.title}</h2><p className="mt-2 text-sm leading-6 text-muted">{project.description}</p><p className="mt-3 text-xs text-muted">{project.tech_stack?.join(" · ")}</p></article>) : <div className="md:col-span-3"><EmptyState title="Chưa có project" message="Thêm projects to build your public portfolio." /></div>}
      </section>
    </div>
  );
}

function Field({ label, name, defaultValue = "" }: { label: string; name: string; defaultValue?: string }) {
  return <label className="block"><span className="text-sm font-medium text-ink">{label}</span><input name={name} defaultValue={defaultValue} className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink" /></label>;
}
