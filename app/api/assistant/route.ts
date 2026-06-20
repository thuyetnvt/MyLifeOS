import OpenAI from "openai";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => ({}));
  const question = String(payload.question ?? "");
  const context = JSON.stringify(payload.context ?? {}).slice(0, 12000);

  if (!question.trim()) return Response.json({ answer: "Ask a question first." });

  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ answer: `Local assistant: prioritize the clearest next action for "${question}". Connect OPENAI_API_KEY for smarter answers.`, provider: "local" });
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are MyLifeOS assistant. Use the user's tasks, finance, habits, notes, and profile context to answer with practical next steps." },
        { role: "user", content: `Question: ${question}\nContext: ${context}` }
      ],
      temperature: 0.4,
      max_tokens: 350
    });
    return Response.json({ answer: completion.choices[0]?.message.content?.trim() || "No answer generated.", provider: "openai" });
  } catch {
    return Response.json({ answer: "AI provider failed. Try again later or check OPENAI_API_KEY.", provider: "error" });
  }
}
