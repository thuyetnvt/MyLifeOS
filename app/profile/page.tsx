import { Github, Linkedin, Mail, Rocket } from "lucide-react";

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-6 lg:px-8">
      <section className="rounded-lg border border-line bg-panel p-8 shadow-soft">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-brand">Public Portfolio Profile</p>
            <h1 className="mt-2 text-4xl font-semibold text-ink">Thuyet Nguyen</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">Full-stack developer building practical AI tools, dashboards, and student management systems.</p>
          </div>
          <div className="flex gap-2">
            <button className="grid h-10 w-10 place-items-center rounded-md border border-line"><Github className="h-5 w-5" /></button>
            <button className="grid h-10 w-10 place-items-center rounded-md border border-line"><Linkedin className="h-5 w-5" /></button>
            <button className="grid h-10 w-10 place-items-center rounded-md border border-line"><Mail className="h-5 w-5" /></button>
          </div>
        </div>
      </section>
      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {['MyLifeOS', 'Student Management API', 'Smart Campus'].map((project) => (
          <article key={project} className="rounded-lg border border-line bg-panel p-5 shadow-soft">
            <Rocket className="h-5 w-5 text-brand" />
            <h2 className="mt-4 font-semibold text-ink">{project}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">Case study card for portfolio. Add tech stack, GitHub link, live demo, and screenshots later.</p>
          </article>
        ))}
      </section>
    </div>
  );
}
