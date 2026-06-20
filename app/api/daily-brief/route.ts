import OpenAI from "openai";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => ({}));
  const fallbackBrief = buildFallbackBrief(payload);

  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ brief: fallbackBrief, provider: "local" });
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You write concise daily operating briefs for a personal dashboard. Keep it practical, specific, and under 90 words."
        },
        {
          role: "user",
          content: JSON.stringify(payload)
        }
      ],
      temperature: 0.4,
      max_tokens: 140
    });

    return Response.json({
      brief: completion.choices[0]?.message.content?.trim() || fallbackBrief,
      provider: "openai"
    });
  } catch {
    return Response.json({ brief: fallbackBrief, provider: "local-fallback" });
  }
}

function buildFallbackBrief(payload: any) {
  const tasks = Array.isArray(payload.tasks) ? payload.tasks : [];
  const firstTask = tasks[0]?.title;
  const monthlyExpenses = Number(payload.monthlyExpenses ?? 0);
  const bestHabit = payload.bestHabit;
  const notesCount = Number(payload.notesCount ?? 0);
  const documentsCount = Number(payload.documentsCount ?? 0);

  const parts = [];

  if (firstTask) {
    parts.push(`Focus first on "${firstTask}" because it is highest in your current queue.`);
  } else {
    parts.push("You have no active task queue yet. Add one concrete task to define today's focus.");
  }

  if (monthlyExpenses > 0) {
    parts.push(`This month's tracked spending is ${formatVnd(monthlyExpenses)}.`);
  } else {
    parts.push("No expenses are tracked this month yet.");
  }

  if (bestHabit?.name) {
    parts.push(`Protect the ${bestHabit.name} habit streak at ${bestHabit.streak ?? 0} days.`);
  } else {
    parts.push("Create one habit to start building streak momentum.");
  }

  parts.push(`Knowledge base has ${notesCount} notes and ${documentsCount} documents.`);

  return parts.join(" ");
}

function formatVnd(amount: number) {
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(amount % 1000000 === 0 ? 0 : 1)}M VND`;
  if (amount >= 1000) return `${Math.round(amount / 1000)}K VND`;
  return `${amount} VND`;
}
