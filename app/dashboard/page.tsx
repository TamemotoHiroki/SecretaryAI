"use client";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { CalendarEvent, Task, DailySummary, UserProfile } from "@/types";
import CalendarEvents from "@/components/CalendarEvents";
import TaskList from "@/components/TaskList";
import DailySummaryCard from "@/components/DailySummary";
import NotificationManager from "@/components/NotificationManager";

const DEFAULT_PROFILE: UserProfile = {
  name: "",
  priorities: [],
  workStartTime: "09:00",
  workEndTime: "18:00",
  notificationTime: "07:30",
  goals: "",
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [activeTab, setActiveTab] = useState<"today" | "tomorrow">("today");

  // Load profile
  useEffect(() => {
    const stored = localStorage.getItem("userProfile");
    if (stored) {
      setProfile(JSON.parse(stored));
    } else {
      router.push("/setup");
    }
  }, [router]);

  // Auth redirect
  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  // Fetch calendar events
  useEffect(() => {
    if (!session) return;
    setLoadingEvents(true);
    fetch("/api/calendar")
      .then((r) => r.json())
      .then((data) => setEvents(data.events || []))
      .catch(console.error)
      .finally(() => setLoadingEvents(false));
  }, [session]);

  // Fetch tasks
  useEffect(() => {
    if (!session) return;
    setLoadingTasks(true);
    fetch("/api/tasks")
      .then((r) => r.json())
      .then((data) => setTasks(data.tasks || []))
      .catch(console.error)
      .finally(() => setLoadingTasks(false));
  }, [session]);

  const generateSummary = useCallback(async () => {
    if (!session || !profile.name) return;
    setLoadingSummary(true);
    try {
      const res = await fetch("/api/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, events, tasks }),
      });
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSummary(false);
    }
  }, [session, profile, events, tasks]);

  // Auto-generate summary on mount if events+tasks loaded
  useEffect(() => {
    if (
      !loadingEvents &&
      !loadingTasks &&
      events.length > 0 &&
      !summary &&
      profile.name
    ) {
      generateSummary();
    }
  }, [loadingEvents, loadingTasks]); // eslint-disable-line

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayStr = today.toLocaleDateString("ja-JP", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });
  const tomorrowStr = tomorrow.toLocaleDateString("ja-JP", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });

  // Filter events by tab
  const todayDate = today.toISOString().split("T")[0];
  const tomorrowDate = tomorrow.toISOString().split("T")[0];

  const filteredEvents = events.filter((e) => {
    const dateStr = e.isAllDay ? e.start : "";
    if (activeTab === "today") {
      if (e.isAllDay) return e.start === todayDate;
      return true; // timed events from today onwards are shown in today tab
    } else {
      if (e.isAllDay) return e.start === tomorrowDate;
      return false; // timed events only shown in today tab for now
    }
  });

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400">読み込み中...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🤖</span>
            <div>
              <h1 className="font-bold text-gray-800 text-lg leading-none">
                SecretaryAI
              </h1>
              <p className="text-xs text-gray-400">
                {profile.name
                  ? `${profile.name}さん、おはようございます`
                  : "おはようございます"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {profile.notificationTime && (
              <NotificationManager
                notificationTime={profile.notificationTime}
                summaryText={summary?.summary || ""}
              />
            )}
            <button
              onClick={() => router.push("/setup")}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              ⚙️ 設定
            </button>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-xs text-gray-500 hover:text-red-500"
            >
              ログアウト
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Summary + Calendar */}
          <div className="lg:col-span-2 space-y-6">
            {/* AI Summary Card */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-800 flex items-center gap-2">
                  <span>✨</span> 今日のAIブリーフィング
                </h2>
                <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded-full">
                  Claude AI
                </span>
              </div>
              <DailySummaryCard
                summary={summary}
                loading={loadingSummary}
                onRegenerate={generateSummary}
              />
            </div>

            {/* Calendar Events */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-800 flex items-center gap-2">
                  <span>📅</span> カレンダー
                </h2>
                {/* Tab */}
                <div className="flex bg-gray-100 rounded-lg p-0.5 text-xs">
                  <button
                    onClick={() => setActiveTab("today")}
                    className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                      activeTab === "today"
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    今日
                  </button>
                  <button
                    onClick={() => setActiveTab("tomorrow")}
                    className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                      activeTab === "tomorrow"
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    明日
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-400 mb-3">
                {activeTab === "today" ? todayStr : tomorrowStr}
              </p>
              <CalendarEvents
                events={activeTab === "today" ? events : filteredEvents}
                loading={loadingEvents}
                label={activeTab === "today" ? "今日" : "明日"}
              />
            </div>
          </div>

          {/* Right: Tasks + Profile */}
          <div className="space-y-6">
            {/* Tasks */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                <span>✅</span> タスク
                {tasks.length > 0 && (
                  <span className="ml-auto text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">
                    {tasks.length}件
                  </span>
                )}
              </h2>
              <TaskList tasks={tasks} loading={loadingTasks} />
            </div>

            {/* Profile Summary */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-3">
                <span>👤</span> プロフィール
              </h2>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-gray-400 text-xs">勤務時間</span>
                  <p className="text-gray-700">
                    {profile.workStartTime} - {profile.workEndTime}
                  </p>
                </div>
                {profile.priorities.length > 0 && (
                  <div>
                    <span className="text-gray-400 text-xs">優先事項</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {profile.priorities.map((p, i) => (
                        <span
                          key={i}
                          className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {profile.goals && (
                  <div>
                    <span className="text-gray-400 text-xs">目標</span>
                    <p className="text-gray-700 text-xs leading-relaxed mt-0.5">
                      {profile.goals}
                    </p>
                  </div>
                )}
              </div>
              <button
                onClick={() => router.push("/setup")}
                className="w-full mt-4 text-xs text-center text-blue-500 hover:text-blue-700 border border-blue-100 hover:border-blue-300 rounded-lg py-2 transition-colors"
              >
                プロフィールを編集
              </button>
            </div>

            {/* Date display */}
            <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl p-5 text-white text-center">
              <p className="text-indigo-200 text-xs mb-1">Today</p>
              <p className="text-2xl font-bold">
                {today.toLocaleDateString("ja-JP", {
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <p className="text-indigo-200 text-sm">
                {today.toLocaleDateString("ja-JP", { weekday: "long" })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
