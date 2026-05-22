import Anthropic from "@anthropic-ai/sdk";
import { CalendarEvent, Task, UserProfile } from "@/types";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateDailySummary(
  profile: UserProfile,
  events: CalendarEvent[],
  tasks: Task[]
) {
  const today = new Date().toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  const eventsText =
    events.length > 0
      ? events
          .map(
            (e) =>
              `- ${e.summary} (${e.isAllDay ? "終日" : `${e.start} - ${e.end}`})${e.location ? ` @ ${e.location}` : ""}`
          )
          .join("\n")
      : "予定なし";

  const tasksText =
    tasks.length > 0
      ? tasks.map((t) => `- ${t.title}${t.due ? ` (期限: ${t.due})` : ""}`).join("\n")
      : "タスクなし";

  const prompt = `あなたはパーソナル秘書です。以下のユーザー情報と今日・明日の予定・タスクを基に、朝の日次サマリーを作成してください。

## ユーザープロフィール
- 名前: ${profile.name}
- 優先事項: ${profile.priorities.join(", ")}
- 目標: ${profile.goals}
- 勤務時間: ${profile.workStartTime} - ${profile.workEndTime}

## 今日: ${today}

### カレンダー予定
${eventsText}

### タスク
${tasksText}

## 出力形式（JSON）
以下のJSON形式で回答してください：
{
  "summary": "今日の状況の簡潔なまとめ（2-3文）",
  "suggestions": ["具体的な行動提案1", "具体的な行動提案2", "具体的な行動提案3"],
  "priorityActions": ["最優先タスク1", "最優先タスク2"]
}

ユーザーの優先事項と目標を踏まえ、実用的で具体的なアドバイスをしてください。`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");

  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No JSON found in response");

  return JSON.parse(jsonMatch[0]);
}
