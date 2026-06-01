"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Timestamp } from "firebase/firestore";
import { useAuth } from "@/lib/AuthContext";
import { getExercises, finalizeSession } from "@/lib/firestore";
import type { Exercise, SessionBlock, ActiveBlock } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function SessionPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [sessionStartTime] = useState(() => new Date());
  const [blocks, setBlocks] = useState<SessionBlock[]>([]);
  const [active, setActive] = useState<ActiveBlock | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const totalTickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    getExercises().then(setExercises);
    totalTickRef.current = setInterval(
      () => setTotalElapsed((t) => t + 1),
      1000,
    );
    return () => {
      if (totalTickRef.current) clearInterval(totalTickRef.current);
    };
  }, [user]);

  // Reset elapsed and paused whenever a new exercise starts
  useEffect(() => {
    setElapsed(0);
    setPaused(false);
  }, [active]);

  // Start/stop the tick based on active + paused
  useEffect(() => {
    if (active && !paused) {
      tickRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } else {
      if (tickRef.current) clearInterval(tickRef.current);
    }
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [active, paused]);

  function startExercise(exercise: Exercise) {
    if (active) stopCurrentBlock();
    setActive({
      exerciseId: exercise.id,
      exerciseTitle: exercise.title,
      startTime: new Date(),
    });
  }

  function stopCurrentBlock() {
    if (!active) return;
    if (elapsed < 3) {
      setActive(null);
      return;
    }
    const block: SessionBlock = {
      id: crypto.randomUUID(),
      exerciseId: active.exerciseId,
      exerciseTitle: active.exerciseTitle,
      startTime: Timestamp.fromDate(active.startTime),
      endTime: Timestamp.fromDate(new Date()),
      durationSeconds: elapsed,
    };
    setBlocks((prev) => [...prev, block]);
    setActive(null);
  }

  function pauseCurrentBlock() {
    setPaused(true);
  }

  function resumeCurrentBlock() {
    setPaused(false);
  }

  function discardCurrentBlock() {
    setActive(null);
  }

  function discardSession() {
    router.replace("/dashboard");
  }

  async function finishSession() {
    if (!user) return;
    setSaving(true);

    // Flush any active block without touching state
    let finalBlocks = blocks;
    if (active && elapsed >= 3) {
      finalBlocks = [
        ...blocks,
        {
          id: crypto.randomUUID(),
          exerciseId: active.exerciseId,
          exerciseTitle: active.exerciseTitle,
          startTime: Timestamp.fromDate(active.startTime),
          endTime: Timestamp.fromDate(new Date()),
          durationSeconds: elapsed,
        },
      ];
    }

    await finalizeSession(user.uid, sessionStartTime, finalBlocks);
    router.replace("/dashboard");
  }

  const categories = [...new Set(exercises.map((e) => e.category))];
  const filtered =
    filter === "all"
      ? exercises
      : exercises.filter((e) => e.category === filter);

  const totalSessionSeconds =
    blocks.reduce((s, b) => s + b.durationSeconds, 0) + (active ? elapsed : 0);

  if (loading || !user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Session time</p>
          <p className="text-3xl font-bold font-mono">
            {formatElapsed(totalSessionSeconds)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {confirmDiscard ? (
            <>
              <span className="text-sm text-muted-foreground">
                Discard session?
              </span>
              <Button variant="destructive" size="sm" onClick={discardSession}>
                Yes, discard
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmDiscard(false)}
              >
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDiscard(true)}
              >
                Discard
              </Button>
              <Button
                onClick={finishSession}
                disabled={saving || (blocks.length === 0 && !active)}
                size="lg"
              >
                {saving ? "Saving..." : "Finish"}
              </Button>
            </>
          )}
        </div>
      </div>

      {active && (
        <Card>
          <CardContent className="space-y-6">
            <div className="flex justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  {paused ? "Paused" : "Now playing"}
                </p>
                <p className="font-semibold mt-0.5">{active.exerciseTitle}</p>
              </div>

              <p className="text-2xl font-mono font-bold">
                {formatElapsed(elapsed)}
              </p>
            </div>
            <div className="flex gap-2 justify-center">
              {paused ? (
                <>
                  <Button
                    variant="destructive"
                    size="lg"
                    onClick={discardCurrentBlock}
                    className="text-destructive hover:text-destructive"
                  >
                    Discard
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={resumeCurrentBlock}
                    className="bg-orange-100"
                  >
                    Resume
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="bg-green-200"
                    onClick={stopCurrentBlock}
                  >
                    Save
                  </Button>
                </>
              ) : (
                <Button
                  variant="destructive"
                  size="lg"
                  onClick={pauseCurrentBlock}
                >
                  Stop
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {blocks.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            Logged this session
          </p>
          {[...blocks].reverse().map((b) => (
            <div
              key={b.id}
              className="flex justify-between text-sm py-1.5 border-b border-border"
            >
              <span>{b.exerciseTitle}</span>
              <span className="font-mono text-muted-foreground">
                {formatElapsed(b.durationSeconds)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div>
        <div className="flex gap-2 flex-wrap mb-4">
          <button onClick={() => setFilter("all")}>
            <Badge variant={filter === "all" ? "default" : "outline"}>
              All
            </Badge>
          </button>
          {categories.map((c) => (
            <button key={c} onClick={() => setFilter(c)}>
              <Badge
                variant={filter === c ? "default" : "outline"}
                className="capitalize"
              >
                {c}
              </Badge>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          {filtered.map((ex) => (
            <button
              key={ex.id}
              onClick={() => startExercise(ex)}
              className="text-left"
            >
              <Card
                size="sm"
                className={
                  active?.exerciseId === ex.id ? "bg-accent ring-1" : undefined
                }
              >
                <CardContent>
                  <p className="font-medium text-sm">{ex.title}</p>
                  {ex.tags.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {ex.tags.slice(0, 2).join(", ")}
                    </p>
                  )}
                </CardContent>
              </Card>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-muted-foreground text-sm text-center py-8">
            No exercises yet.{" "}
            <a href="/exercises" className="text-primary hover:underline">
              Add some
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
