import OpenAI from "openai";

export async function POST(request: Request) {
  const { text = "", mode = "summary" } = await request.json().catch(() => ({}));
  const source = String(text).slice(0, 12000);
  if (!source.trim()) return Response.json({ result: "No text provided." });

  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ result: localSummary(source), provider: "local" });
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: mode === "qa" ? "Answer from the provided note/document text. Be concise." : "Summarize the provided note/document into key ideas and action items." },
        { role: "user", content: source }
      ],
      temperature: 0.3,
      max_tokens: 300
    });
    return Response.json({ result: completion.choices[0]?.message.content?.trim() || localSummary(source), provider: "openai" });
  } catch {
    return Response.json({ result: localSummary(source), provider: "local-fallback" });
  }
}

function localSummary(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  const sentences = clean.split(/(?<=[.!?])\s+/).slice(0, 4);
  return sentences.length ? sentences.join(" ") : clean.slice(0, 500);
}
