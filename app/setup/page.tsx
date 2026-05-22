"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UserProfile } from "@/types";

const DEFAULT_PROFILE: UserProfile = {
  name: "",
  priorities: [""],
  workStartTime: "09:00",
  workEndTime: "18:00",
  notificationTime: "07:30",
  goals: "",
};

export default function SetupPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile>({
    ...DEFAULT_PROFILE,
    name: session?.user?.name || "",
  });

  const handleSave = () => {
    const filtered = {
      ...profile,
      priorities: profile.priorities.filter((p) => p.trim() !== ""),
    };
    localStorage.setItem("userProfile", JSON.stringify(filtered));
    router.push("/dashboard");
  };

  const updatePriority = (idx: number, value: string) => {
    const next = [...profile.priorities];
    next[idx] = value;
    setProfile({ ...profile, priorities: next });
  };

  const addPriority = () => {
    setProfile({ ...profile, priorities: [...profile.priorities, ""] });
  };

  const removePriority = (idx: number) => {
    setProfile({
      ...profile,
      priorities: profile.priorities.filter((_, i) => i !== idx),
    });
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            プロフィール設定
          </h1>
          <p className="text-gray-500 mb-8 text-sm">
            あなたの情報を教えてください。AIがより的確な提案をします。
          </p>

          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                名前
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                placeholder="山田 太郎"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800"
              />
            </div>

            {/* Priorities */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                優先事項
              </label>
              <p className="text-xs text-gray-400 mb-2">
                AIが毎日の提案をする際に重視する事項
              </p>
              {profile.priorities.map((p, idx) => (
                <div key={idx} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={p}
                    onChange={(e) => updatePriority(idx, e.target.value)}
                    placeholder={`優先事項 ${idx + 1}（例：健康管理、プロジェクト完了）`}
                    className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800"
                  />
                  {profile.priorities.length > 1 && (
                    <button
                      onClick={() => removePriority(idx)}
                      className="text-red-400 hover:text-red-600 px-2"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={addPriority}
                className="text-blue-500 hover:text-blue-700 text-sm font-medium mt-1"
              >
                + 優先事項を追加
              </button>
            </div>

            {/* Goals */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                目標・ビジョン
              </label>
              <textarea
                value={profile.goals}
                onChange={(e) =>
                  setProfile({ ...profile, goals: e.target.value })
                }
                placeholder="例：今月中にプロジェクトAを完成させる。健康的な生活習慣を維持する。"
                rows={3}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800"
              />
            </div>

            {/* Work Hours */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                勤務時間
              </label>
              <div className="flex gap-4 items-center">
                <input
                  type="time"
                  value={profile.workStartTime}
                  onChange={(e) =>
                    setProfile({ ...profile, workStartTime: e.target.value })
                  }
                  className="border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800"
                />
                <span className="text-gray-400">〜</span>
                <input
                  type="time"
                  value={profile.workEndTime}
                  onChange={(e) =>
                    setProfile({ ...profile, workEndTime: e.target.value })
                  }
                  className="border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800"
                />
              </div>
            </div>

            {/* Notification Time */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                朝のブリーフィング通知時刻
              </label>
              <p className="text-xs text-gray-400 mb-2">
                毎朝この時刻にAIサマリー通知を送ります
              </p>
              <input
                type="time"
                value={profile.notificationTime}
                onChange={(e) =>
                  setProfile({ ...profile, notificationTime: e.target.value })
                }
                className="border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800"
              />
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <button
              onClick={() => router.push("/dashboard")}
              className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              スキップ
            </button>
            <button
              onClick={handleSave}
              disabled={!profile.name}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white py-3 rounded-xl transition-colors font-semibold"
            >
              保存してはじめる
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
