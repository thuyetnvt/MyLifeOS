"use client";

import { FormEvent, useState } from "react";
import { BrainCircuit, Send } from "lucide-react";

export default function AssistantPage() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("Ask MyLifeOS to plan your day, review spending, or suggest habit recovery.");
  const [loading, setLoading] = useState(false);

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, context: { source: "assistant-page" } })
    });
    const data = (await response.json()) as { answer: string };
    setAnswer(data.answer);
    setLoading(false);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
      <header className="mb-6"><p className="text-sm font-medium text-brand">AI Assistant</p><h1 className="mt-1 text-2xl font-semibold text-ink sm:text-3xl">Ask MyLifeOS</h1><p className="mt-2 text-sm text-muted">Use it for planning, finance review, habit recovery, and learning support.</p></header>
      <section className="rounded-lg border border-line bg-panel p-5 shadow-soft sm:p-6">
        <div className="mb-5 flex items-center gap-3"><BrainCircuit className="h-5 w-5 text-mint" /><h2 className="text-lg font-semibold text-ink">Command Chat</h2></div>
        <div className="min-h-48 rounded-md bg-canvas p-4 text-sm leading-6 text-muted">{answer}</div>
        <form onSubmit={ask} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input value={question} onChange={(event) => setQuestion(event.target.value)} required placeholder="Example: Sap xep viec hom nay cho toi" className="h-11 flex-1 rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand" />
          <button disabled={loading} className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-panel disabled:opacity-70"><Send className="h-4 w-4" />{loading ? "Thinking" : "Ask"}</button>
        </form>
      </section>
    </div>
  );
}
