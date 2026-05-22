import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getTaskLists } from "@/lib/google";
import { Task } from "@/types";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawTasks = await getTaskLists(session.accessToken);
    const tasks: Task[] = rawTasks.map((t: any) => ({
      id: t.id!,
      title: t.title || "無題",
      notes: t.notes || undefined,
      due: t.due ? new Date(t.due).toLocaleDateString("ja-JP") : undefined,
      status: t.status as "needsAction" | "completed",
      listTitle: t.listTitle,
    }));
    return NextResponse.json({ tasks });
  } catch (error) {
    console.error("Tasks API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}
