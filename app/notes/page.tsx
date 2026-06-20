import { BrainCircuit, FileUp, Search } from "lucide-react";

export default function NotesPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold text-ink">AI Notes</h1>
        <p className="mt-2 text-sm text-muted">Upload documents, summarize lessons, and ask questions from your own materials.</p>
      </header>
      <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-lg border border-line bg-panel p-6 shadow-soft">
          <FileUp className="h-6 w-6 text-brand" />
          <h2 className="mt-4 text-lg font-semibold text-ink">Upload PDF</h2>
          <p className="mt-2 text-sm text-muted">Phase 2 will connect this to Supabase Storage and OpenAI summarization.</p>
          <button className="mt-5 h-10 rounded-md bg-ink px-4 text-sm font-semibold text-white">Choose file</button>
        </div>
        <div className="rounded-lg border border-line bg-panel p-6 shadow-soft">
          <div className="mb-5 flex items-center gap-3"><BrainCircuit className="h-5 w-5 text-mint" /><h2 className="text-lg font-semibold text-ink">Ask Your Documents</h2></div>
          <div className="flex items-center gap-3 rounded-md border border-line px-4 py-3">
            <Search className="h-5 w-5 text-muted" />
            <span className="text-sm text-muted">Ask: tom tat bai nay, y chinh la gi, cau nao quan trong?</span>
          </div>
          <div className="mt-5 rounded-md bg-canvas p-4 text-sm leading-6 text-muted">AI response preview will appear here after the OpenAI route is implemented.</div>
        </div>
      </section>
    </div>
  );
}
