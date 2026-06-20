"use client";

import { FormEvent, useEffect, useState } from "react";
import { BrainCircuit, FileText, Search } from "lucide-react";
import { EmptyState, LoadingState } from "@/components/status-state";
import { supabase } from "@/lib/supabase";
import type { Tables } from "@/lib/database.types";

type Note = Tables<"notes">;
type Document = Tables<"documents">;

export function NotesClient() {
  const [userId, setUserId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedText, setSelectedText] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("Select a note or document, then ask a question.");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadNotes() {
    if (!supabase) return;
    setLoading(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const currentUserId = sessionData.session?.user.id ?? null;
    setUserId(currentUserId);
    if (!currentUserId) {
      setLoading(false);
      return;
    }

    const [notesResult, documentsResult] = await Promise.all([
      supabase.from("notes").select("*").order("created_at", { ascending: false }),
      supabase.from("documents").select("*").order("created_at", { ascending: false })
    ]);
    setNotes(notesResult.data ?? []);
    setDocuments(documentsResult.data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadNotes();
  }, []);

  async function addNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userId) return;
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    if (!title) return;
    await supabase.from("notes").insert({
      user_id: userId,
      title,
      content: String(form.get("content") ?? ""),
      tags: String(form.get("tags") ?? "").split(",").map((tag) => tag.trim()).filter(Boolean)
    });
    event.currentTarget.reset();
    await loadNotes();
  }

  async function addDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userId) return;
    const form = new FormData(event.currentTarget);
    const fileName = String(form.get("file_name") ?? "").trim();
    if (!fileName) return;
    await supabase.from("documents").insert({
      user_id: userId,
      file_name: fileName,
      file_url: String(form.get("file_url") ?? "manual"),
      extracted_text: String(form.get("extracted_text") ?? ""),
      summary: ""
    });
    event.currentTarget.reset();
    await loadNotes();
  }

  async function summarize(text: string) {
    setSelectedText(text);
    const response = await fetch("/api/summarize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
    const data = (await response.json()) as { result: string };
    setSummary(data.result);
  }

  async function askQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/summarize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: `Question: ${question}\n\nContext: ${selectedText}`, mode: "qa" }) });
    const data = (await response.json()) as { result: string };
    setAnswer(data.result);
  }

  if (loading) return <LoadingState title="Loading notes" message="Reading your notes and documents." />;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
      <header className="mb-6"><h1 className="text-2xl font-semibold text-ink sm:text-3xl">AI Notes</h1><p className="mt-2 text-sm text-muted">Capture notes, store document text, summarize, and ask questions.</p></header>

      <section className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={addNote} className="rounded-lg border border-line bg-panel p-5 shadow-soft">
          <h2 className="text-lg font-semibold text-ink"><FileText className="mr-2 inline h-5 w-5" />New Note</h2>
          <div className="mt-4 space-y-3"><Field label="Title" name="title" required /><label className="block"><span className="text-sm font-medium text-ink">Content</span><textarea name="content" className="mt-2 min-h-32 w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink" /></label><Field label="Tags" name="tags" /><button className="h-10 w-full rounded-md bg-ink text-sm font-semibold text-panel">Save note</button></div>
        </form>

        <form onSubmit={addDocument} className="rounded-lg border border-line bg-panel p-5 shadow-soft">
          <h2 className="text-lg font-semibold text-ink"><BrainCircuit className="mr-2 inline h-5 w-5" />Document Text</h2>
          <div className="mt-4 space-y-3"><Field label="File name" name="file_name" required /><Field label="File URL" name="file_url" /><label className="block"><span className="text-sm font-medium text-ink">Extracted text / pasted PDF text</span><textarea name="extracted_text" className="mt-2 min-h-32 w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink" /></label><button className="h-10 w-full rounded-md bg-ink text-sm font-semibold text-panel">Save document</button></div>
        </form>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft">
          <h2 className="text-lg font-semibold text-ink">Knowledge Items</h2>
          <div className="mt-4 space-y-3">
            {[...notes.map((note) => ({ id: note.id, title: note.title, text: note.content ?? "", type: "note" })), ...documents.map((doc) => ({ id: doc.id, title: doc.file_name, text: doc.extracted_text ?? doc.summary ?? "", type: "document" }))].map((item) => (
              <button key={`${item.type}-${item.id}`} onClick={() => summarize(item.text)} className="block w-full rounded-md border border-line p-4 text-left hover:bg-canvas"><p className="font-medium text-ink">{item.title}</p><p className="mt-1 line-clamp-2 text-sm text-muted">{item.text || "No text saved yet"}</p></button>
            ))}
            {!notes.length && !documents.length ? <EmptyState title="No notes or documents" message="Create a note or paste document text to start using AI summaries." /> : null}
          </div>
        </div>

        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft">
          <h2 className="text-lg font-semibold text-ink">Summary & Q&A</h2>
          <div className="mt-4 rounded-md bg-canvas p-4 text-sm leading-6 text-muted">{summary || "Select an item to summarize it."}</div>
          <form onSubmit={askQuestion} className="mt-4 space-y-3"><div className="flex items-center gap-2 rounded-md border border-line bg-canvas px-3"><Search className="h-4 w-4 text-muted" /><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about selected text" className="h-10 flex-1 bg-transparent text-sm text-ink outline-none" /></div><button className="h-10 w-full rounded-md bg-ink text-sm font-semibold text-panel">Ask</button></form>
          <div className="mt-4 rounded-md bg-canvas p-4 text-sm leading-6 text-muted">{answer}</div>
        </div>
      </section>
    </div>
  );
}

function Field({ label, name, required = false }: { label: string; name: string; required?: boolean }) {
  return <label className="block"><span className="text-sm font-medium text-ink">{label}</span><input name={name} required={required} className="mt-2 h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink" /></label>;
}
