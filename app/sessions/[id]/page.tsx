"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { getSession } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Session } from "@/types";

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export default function SessionDetailPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [session, setSession] = useState<Session | null>(null);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    getSession(id)
      .then(setSession)
      .finally(() => setFetching(false));
  }, [user, id]);

  if (loading || !user) return null;

  if (fetching) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
        <p className="text-muted-foreground">Session not found.</p>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard">← Dashboard</Link>
        </Button>
      </div>
    );
  }

  const date = session.date.toDate();

  // Aggregate time by category
  const byCategory: Record<string, number> = {};
  for (const b of session.blocks) {
    byCategory[b.category] = (byCategory[b.category] ?? 0) + b.durationSeconds;
  }
  const categorySummary = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard">← Dashboard</Link>
        </Button>
      </div>

      <div>
        <h1 className="text-xl font-bold">
          {date.toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          {date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
          {session.totalDurationSeconds
            ? ` · ${formatDuration(session.totalDurationSeconds)} total`
            : ""}
        </p>
      </div>

      {/* Category breakdown */}
      {categorySummary.length > 1 && (
        <Card size="sm">
          <CardContent className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Breakdown</p>
            {categorySummary.map(([cat, secs]) => (
              <div key={cat} className="flex items-center justify-between text-sm">
                <span>{cat}</span>
                <span className="font-mono text-muted-foreground">{formatDuration(secs)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Block list */}
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">Blocks</p>
        {session.blocks.map((b) => (
          <Card key={b.id} size="sm">
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{b.label}</p>
                <Badge variant="outline" className="mt-1 capitalize text-xs">
                  {b.category}
                </Badge>
              </div>
              <p className="font-mono text-sm text-muted-foreground shrink-0 ml-4">
                {formatDuration(b.durationSeconds)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
