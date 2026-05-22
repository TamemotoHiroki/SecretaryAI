"use client";
import { useEffect, useRef, useState } from "react";

interface Props {
  notificationTime: string; // "HH:MM"
  summaryText: string;
}

export default function NotificationManager({
  notificationTime,
  summaryText,
}: Props) {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const lastNotifiedRef = useRef<string>("");

  useEffect(() => {
    if ("Notification" in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = async () => {
    if (!("Notification" in window)) return;
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === "granted") {
      new Notification("SecretaryAI", {
        body: "通知を有効にしました！毎朝ブリーフィングをお届けします。",
        icon: "/icon.png",
      });
    }
  };

  useEffect(() => {
    if (permission !== "granted" || !notificationTime) return;

    const checkTime = () => {
      const now = new Date();
      const [h, m] = notificationTime.split(":").map(Number);
      const isTime = now.getHours() === h && now.getMinutes() === m;
      const dateKey = now.toDateString() + notificationTime;

      if (isTime && lastNotifiedRef.current !== dateKey) {
        lastNotifiedRef.current = dateKey;
        new Notification("SecretaryAI - 朝のブリーフィング", {
          body: summaryText || "今日の予定とタスクを確認しましょう！",
          icon: "/icon.png",
          tag: "morning-briefing",
        });
      }
    };

    const interval = setInterval(checkTime, 30000); // 30秒ごとにチェック
    checkTime();
    return () => clearInterval(interval);
  }, [permission, notificationTime, summaryText]);

  if (typeof window === "undefined" || !("Notification" in window)) return null;

  return (
    <div className="flex items-center gap-2">
      {permission === "granted" ? (
        <span className="text-xs text-green-500 flex items-center gap-1">
          <span>🔔</span> {notificationTime} に通知
        </span>
      ) : (
        <button
          onClick={requestPermission}
          className="text-xs text-orange-500 hover:text-orange-700 flex items-center gap-1"
        >
          <span>🔕</span> 通知を有効にする
        </button>
      )}
    </div>
  );
}
