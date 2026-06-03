"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { subscribeToUserSessions, getExercises } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PracticeChart } from "@/components/PracticeChart";
import { DistributionCharts } from "@/components/DistributionCharts";
import type { Exercise, Session } from "@/types";

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    getExercises().then(setExercises);
    const unsubscribe = subscribeToUserSessions(user.uid, (sessions) => {
      setSessions(sessions);
      setFetching(false);
    });
    return unsubscribe;
  }, [user]);

  if (loading || !user) return null;

  const totalSeconds = sessions.reduce(
    (sum, s) =>
      sum + s.blocks.reduce((b, block) => b + block.durationSeconds, 0),
    0,
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
      <header className="space-y-4">
        <h1 className="text-3xl font-bold text-center">PracticeLog</h1>
        <div className="flex justify-center">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/exercises">Exercises</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/pieces">Pieces</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/settings">Settings</Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={logout}>
            Sign out
          </Button>
        </div>
      </header>

      <section className="fixed sm:relative -bottom-4 sm:bottom-0 left-0 right-0 bg-background/20 backdrop-blur p-8 sm:p-0">
        <Button size="lg" className="w-full text-base" asChild>
          <Link href="/session">Start session</Link>
        </Button>
      </section>

      <div className="grid grid-cols-2 gap-4">
        <Card size="sm">
          <CardContent>
            <p className="text-sm text-muted-foreground">Total practice time</p>
            <p className="text-2xl font-bold mt-1">
              {totalSeconds > 0 ? formatDuration(totalSeconds) : "—"}
            </p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent>
            <p className="text-sm text-muted-foreground">Sessions logged</p>
            <p className="text-2xl font-bold mt-1">{sessions.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            Last 7 days
          </p>
          <PracticeChart sessions={sessions} />
        </CardContent>
      </Card>

      {sessions.length > 0 && (
        <Card>
          <CardContent className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">
              All-time distribution
            </p>
            <DistributionCharts sessions={sessions} exercises={exercises} />
          </CardContent>
        </Card>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Recent sessions
        </h2>
        {fetching ? (
          <p className="text-muted-foreground text-sm">Loading...</p>
        ) : sessions.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No sessions yet. Click the button below to start your first session!
          </p>
        ) : (
          <ul className="space-y-2">
            {sessions.slice(0, 5).map((s) => (
              <li key={s.id}>
                <Link href={`/sessions/${s.id}`}>
                  <Card
                    size="sm"
                    className="hover:bg-muted transition-shadow cursor-pointer"
                  >
                    <CardContent className="flex justify-between items-center">
                      <div>
                        <p className="font-medium">
                          {s.date.toDate().toLocaleDateString("en-GB", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                          })}
                          <span className="text-muted-foreground font-normal ml-2">
                            {s.date.toDate().toLocaleTimeString("en-GB", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {s.blocks.length} block
                          {s.blocks.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                      <p className="text-lg font-semibold">
                        {formatDuration(
                          s.blocks.reduce(
                            (sum, b) => sum + b.durationSeconds,
                            0,
                          ),
                        )}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
