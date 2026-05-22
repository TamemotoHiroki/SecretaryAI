"use client";
import { Task } from "@/types";

interface Props {
  tasks: Task[];
  loading: boolean;
}

export default function TaskList({ tasks, loading }: Props) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <p className="text-gray-400 text-sm py-4 text-center">
        タスクはありません
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {tasks.map((task) => (
        <div
          key={task.id}
          className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-100"
        >
          <span className="text-green-400 mt-0.5 text-lg">✅</span>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-800 text-sm truncate">
              {task.title}
            </p>
            <div className="flex gap-2 mt-0.5 flex-wrap">
              {task.listTitle && (
                <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">
                  {task.listTitle}
                </span>
              )}
              {task.due && (
                <span className="text-xs text-orange-500">
                  期限: {task.due}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
