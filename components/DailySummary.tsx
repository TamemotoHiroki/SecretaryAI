"use client";
import { DailySummary } from "@/types";

interface Props {
  summary: DailySummary | null;
  loading: boolean;
  onRegenerate: () => void;
}

export default function DailySummaryCard({
  summary,
  loading,
  onRegenerate,
}: Props) {
  if (loading) {
    return (
      <div className="space-y-3">
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
        <div className="h-4 bg-gray-200 rounded animate-pulse w-4/5" />
        <div className="h-4 bg-gray-200 rounded animate-pulse w-3/5" />
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="text-center py-6">
        <p className="text-gray-400 text-sm mb-4">
          AIサマリーを生成して今日の予定を把握しましょう
        </p>
        <button
          onClick={onRegenerate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          ✨ サマリーを生成
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
        <p className="text-gray-700 leading-relaxed text-sm">
          {summary.summary}
        </p>
      </div>

      {/* Priority Actions */}
      {summary.priorityActions && summary.priorityActions.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-red-500 uppercase tracking-wide mb-2">
            最優先アクション
          </h4>
          <ul className="space-y-1.5">
            {summary.priorityActions.map((action, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-red-400 font-bold shrink-0">{i + 1}.</span>
                {action}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Suggestions */}
      {summary.suggestions && summary.suggestions.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-indigo-500 uppercase tracking-wide mb-2">
            AIからの提案
          </h4>
          <ul className="space-y-1.5">
            {summary.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-indigo-400 shrink-0">💡</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <p className="text-xs text-gray-400">
          {new Date(summary.generatedAt).toLocaleString("ja-JP")}
        </p>
        <button
          onClick={onRegenerate}
          className="text-xs text-indigo-500 hover:text-indigo-700 font-medium"
        >
          再生成
        </button>
      </div>
    </div>
  );
}
