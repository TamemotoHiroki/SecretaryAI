export interface UserProfile {
  name: string;
  priorities: string[];
  workStartTime: string;
  workEndTime: string;
  notificationTime: string;
  goals: string;
}

export interface CalendarEvent {
  id: string;
  summary: string;
  start: string;
  end: string;
  description?: string;
  location?: string;
  isAllDay?: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes?: string;
  due?: string;
  status: "needsAction" | "completed";
  listTitle?: string;
}

export interface DailySummary {
  summary: string;
  suggestions: string[];
  priorityActions: string[];
  generatedAt: string;
}

declare module "next-auth" {
  interface Session {
    accessToken?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
  }
}
