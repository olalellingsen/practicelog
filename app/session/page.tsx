"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Timestamp } from "firebase/firestore";
import { useAuth } from "@/lib/AuthContext";
import { getExercises, getPieces, finalizeSession, getUserConfig } from "@/lib/firestore";
import { PIECE_CATEGORIES, DEFAULT_USER_CONFIG } from "@/types";
import type {
  Exercise,
  Piece,
  SessionBlock,
  ActiveBlock,
  PieceCategory,
  UserConfig,
} from "@/types";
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
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [config, setConfig] = useState<UserConfig>(DEFAULT_USER_CONFIG);
  const [sessionStartTime] = useState(() => new Date());
  const [blocks, setBlocks] = useState<SessionBlock[]>([]);
  const [active, setActive] = useState<ActiveBlock | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    getExercises().then(setExercises);
    getPieces().then(setPieces);
    getUserConfig(user.uid).then(setConfig);
  }, [user]);

  useEffect(() => {
    setElapsed(0);
    setPaused(false);
  }, [active]);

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
    if (active) saveCurrentBlock();
    setActive({
      exerciseId: exercise.id,
      label: exercise.title,
      category: "Technique",
      startTime: new Date(),
    });
  }

  function startPieceBlock(piece: Piece) {
    if (active) saveCurrentBlock();
    setActive({
      pieceId: piece.id,
      label: piece.title,
      category: piece.category,
      startTime: new Date(),
    });
  }

  function startCategoryBlock(category: string) {
    if (active) saveCurrentBlock();
    setActive({
      label: category,
      category,
      startTime: new Date(),
    });
  }

  function saveCurrentBlock() {
    if (!active || elapsed < 3) {
      setActive(null);
      return;
    }
    const block: SessionBlock = {
      id: crypto.randomUUID(),
      exerciseId: active.exerciseId,
      pieceId: active.pieceId,
      label: active.label,
      category: active.category,
      startTime: Timestamp.fromDate(active.startTime),
      endTime: Timestamp.fromDate(new Date()),
      durationSeconds: elapsed,
    };
    setBlocks((prev) => [...prev, block]);
    setActive(null);
  }

  function discardCurrentBlock() {
    setActive(null);
  }

  async function finishSession() {
    if (!user) return;
    setSaving(true);
    let finalBlocks = blocks;
    if (active && elapsed >= 3) {
      finalBlocks = [
        ...blocks,
        {
          id: crypto.randomUUID(),
          exerciseId: active.exerciseId,
          pieceId: active.pieceId,
          label: active.label,
          category: active.category,
          startTime: Timestamp.fromDate(active.startTime),
          endTime: Timestamp.fromDate(new Date()),
          durationSeconds: elapsed,
        },
      ];
    }
    await finalizeSession(user.uid, sessionStartTime, finalBlocks);
    router.replace("/dashboard");
  }

  const totalSessionSeconds =
    blocks.reduce((s, b) => s + b.durationSeconds, 0) + (active ? elapsed : 0);

  const piecesByCategory = PIECE_CATEGORIES.map((cat) => ({
    cat,
    items: pieces.filter((p) => p.category === cat),
  })).filter((g) => g.items.length > 0);

  if (loading || !user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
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
              <Button
                variant="destructive"
                size="sm"
                onClick={() => router.replace("/dashboard")}
              >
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

      {/* Active block */}
      {active && (
        <Card>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider text-center">
              {paused ? "Stopped" : active.category}
            </p>

            <button
              onClick={() => setPaused((p) => !p)}
              className="size-40 hover:bg-muted hover:cursor-pointer border rounded-full flex items-center justify-center mx-auto"
            >
              <p className="text-2xl font-mono font-bold">
                {formatElapsed(elapsed)}
              </p>
            </button>

            <div className="flex gap-2 justify-between">
              {paused && (
                <>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={discardCurrentBlock}
                  >
                    Discard
                  </Button>
                  <Button size="sm" onClick={saveCurrentBlock}>
                    Save
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Logged blocks */}
      {blocks.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            Logged this session
          </p>
          {blocks.map((b) => (
            <div
              key={b.id}
              className="flex justify-between text-sm py-1.5 border-b border-border"
            >
              <span>{b.label}</span>
              <span className="font-mono text-muted-foreground">
                {formatElapsed(b.durationSeconds)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Technique exercises */}
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">
          Technique
        </p>
        {exercises.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No exercises yet.{" "}
            <a href="/exercises" className="text-primary hover:underline">
              Add some
            </a>
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {exercises.map((ex) => (
              <button
                key={ex.id}
                onClick={() => startExercise(ex)}
                className="text-left"
              >
                <Card
                  size="sm"
                  className={
                    active?.exerciseId === ex.id
                      ? "ring-2 ring-primary"
                      : "hover:bg-muted cursor-pointer"
                  }
                >
                  <CardContent>
                    <p className="font-medium text-sm">{ex.title}</p>
                    {ex.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {ex.tags.slice(0, 3).map((tag) => (
                          <Badge
                            key={tag}
                            variant="outline"
                            className="text-xs capitalize"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Pieces — grouped by category */}
      {piecesByCategory.length > 0 &&
        piecesByCategory.map(({ cat, items }) => (
          <div key={cat} className="space-y-3">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">
              {cat}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {items.map((p) => (
                <button
                  key={p.id}
                  onClick={() => startPieceBlock(p)}
                  className="text-left"
                >
                  <Card
                    size="sm"
                    className={
                      active?.pieceId === p.id
                        ? "ring-2 ring-primary"
                        : "hover:bg-muted cursor-pointer"
                    }
                  >
                    <CardContent>
                      <p className="font-medium text-sm">{p.title}</p>
                      {p.composer && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {p.composer}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </button>
              ))}
            </div>
          </div>
        ))}

      {/* Quick-log categories */}
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">
          Quick log
        </p>
        <div className="flex flex-wrap gap-2">
          {([...PIECE_CATEGORIES, ...config.quickLogCategories]).map((cat) => (
            <Button
              key={cat}
              onClick={() => startCategoryBlock(cat)}
              variant={
                active?.category === cat &&
                !active.exerciseId &&
                !active.pieceId
                  ? "default"
                  : "outline"
              }
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
