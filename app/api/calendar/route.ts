import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getCalendarEvents } from "@/lib/google";
import { CalendarEvent } from "@/types";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawEvents = await getCalendarEvents(session.accessToken);
    const events: CalendarEvent[] = rawEvents.map((e) => {
      const isAllDay = !e.start?.dateTime;
      return {
        id: e.id!,
        summary: e.summary || "無題",
        start: isAllDay
          ? e.start?.date!
          : new Date(e.start?.dateTime!).toLocaleTimeString("ja-JP", {
              hour: "2-digit",
              minute: "2-digit",
            }),
        end: isAllDay
          ? e.end?.date!
          : new Date(e.end?.dateTime!).toLocaleTimeString("ja-JP", {
              hour: "2-digit",
              minute: "2-digit",
            }),
        description: e.description || undefined,
        location: e.location || undefined,
        isAllDay,
      };
    });
    return NextResponse.json({ events });
  } catch (error) {
    console.error("Calendar API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch calendar events" },
      { status: 500 }
    );
  }
}
