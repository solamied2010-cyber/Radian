"use client";

import { Eye, EyeOff, Timer } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const VISIBILITY_KEY = "radian:timer-visible";

function format(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function QuestionTimer({
  resetKey,
  paused = false,
}: {
  resetKey: string;
  paused?: boolean;
}) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const [visible, setVisible] = useState(true);
  const loaded = useRef(false);

  useEffect(() => {
    setVisible(window.localStorage.getItem(VISIBILITY_KEY) !== "0");
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (paused || !running) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running, paused]);

  useEffect(() => {
    setSeconds(0);
    setRunning(true);
  }, [resetKey]);

  function toggleVisible() {
    setVisible((v) => {
      window.localStorage.setItem(VISIBILITY_KEY, v ? "0" : "1");
      return !v;
    });
  }

  return (
    <div className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 shadow-xs">
      <Timer className="size-4 text-topic-ink" aria-hidden="true" />
      <span
        aria-live="off"
        className={cn(
          "font-display text-sm font-bold tabular-nums",
          !visible && "text-muted-foreground",
        )}
      >
        {visible ? format(seconds) : "--:--"}
      </span>
      <button
        type="button"
        onClick={toggleVisible}
        aria-pressed={visible}
        aria-label={visible ? "Hide timer" : "Show timer"}
        title={visible ? "Hide timer" : "Show timer"}
        className="grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-hidden"
      >
        {visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
      </button>
    </div>
  );
}
