"use client";
import { CalendarEvent } from "@/types";

interface Props {
  events: CalendarEvent[];
  loading: boolean;
  label: string;
}

export default function CalendarEvents({ events, loading, label }: Props) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <p className="text-gray-400 text-sm py-4 text-center">
        {label}の予定はありません
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {events.map((event) => (
        <div
          key={event.id}
          className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100"
        >
          <span className="text-blue-400 mt-0.5 text-lg">📅</span>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-800 text-sm truncate">
              {event.summary}
            </p>
            <p className="text-xs text-blue-500 mt-0.5">
              {event.isAllDay ? "終日" : `${event.start} - ${event.end}`}
            </p>
            {event.location && (
              <p className="text-xs text-gray-400 mt-0.5 truncate">
                📍 {event.location}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
