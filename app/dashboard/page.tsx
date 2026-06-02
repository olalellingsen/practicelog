"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { getUserSessions } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Session } from "@/types";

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
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    getUserSessions(user.uid)
      .then(setSessions)
      .finally(() => setFetching(false));
  }, [user]);

  if (loading || !user) return null;

  const totalSeconds = sessions.reduce(
    (sum, s) => sum + (s.totalDurationSeconds ?? 0),
    0,
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      <header className="space-y-4">
        <h1 className="text-3xl font-bold text-center">PracticeLog</h1>
        <div className="flex justify-center">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/exercises">Exercises</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/pieces">Pieces</Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={logout}>
            Sign out
          </Button>
        </div>
      </header>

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

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Recent sessions
        </h2>
        {fetching ? (
          <p className="text-muted-foreground text-sm">Loading...</p>
        ) : sessions.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No sessions yet. Start your first one above.
          </p>
        ) : (
          <ul className="space-y-2">
            {sessions.slice(0, 5).map((s) => (
              <li key={s.id}>
                <Card size="sm">
                  <CardContent className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">
                        {s.date.toDate().toLocaleDateString("en-GB", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {s.blocks.length} exercise
                        {s.blocks.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <p className="text-lg font-semibold">
                      {s.totalDurationSeconds
                        ? formatDuration(s.totalDurationSeconds)
                        : "—"}
                    </p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="fixed sm:relative bottom-0 left-0 right-0 bg-background/80 backdrop-blur p-4 sm:p-0">
        <Button size="lg" className="w-full text-base" asChild>
          <Link href="/session">Start session</Link>
        </Button>
      </section>
    </div>
  );
}
