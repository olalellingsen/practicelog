"use client";

import { useState } from "react";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

function daysAgo(n: number, hour = 9, minute = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function block(
  label: string,
  category: string,
  durationMinutes: number,
  startDate: Date,
  offsetMinutes: number,
  extra: Record<string, string> = {}
) {
  const start = new Date(startDate.getTime() + offsetMinutes * 60 * 1000);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  return {
    id: crypto.randomUUID(),
    label,
    category,
    durationSeconds: durationMinutes * 60,
    startTime: Timestamp.fromDate(start),
    endTime: Timestamp.fromDate(end),
    ...extra,
  };
}

export default function SeedPage() {
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [log, setLog] = useState<string[]>([]);

  function append(msg: string) {
    setLog((prev) => [...prev, msg]);
  }

  async function seed() {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      setStatus("error");
      setLog(["Not signed in."]);
      return;
    }
    setStatus("running");
    setLog([]);

    try {
      // Exercises
      append("Creating exercises...");
      const exRef = collection(db, "exercises");

      const longTones = await addDoc(exRef, {
        title: "Long tones",
        tags: ["Tone", "Breathing"],
        createdAt: Timestamp.now(),
      });
      const clarkeOne = await addDoc(exRef, {
        title: "Clarke Study No. 1",
        tags: ["Scales", "Articulation"],
        source: "Clarke - Technical Studies",
        createdAt: Timestamp.now(),
      });
      const clarkeTwo = await addDoc(exRef, {
        title: "Clarke Study No. 2",
        tags: ["Flexibility", "Scales"],
        source: "Clarke - Technical Studies",
        createdAt: Timestamp.now(),
      });
      const flexibility = await addDoc(exRef, {
        title: "Flexibility exercises",
        tags: ["Flexibility"],
        createdAt: Timestamp.now(),
      });
      const highRegister = await addDoc(exRef, {
        title: "High register studies",
        tags: ["Register", "Endurance"],
        createdAt: Timestamp.now(),
      });
      const doubleTongue = await addDoc(exRef, {
        title: "Double tongue",
        tags: ["Articulation"],
        createdAt: Timestamp.now(),
      });
      const arpeggios = await addDoc(exRef, {
        title: "Arpeggios",
        tags: ["Arpeggios", "Scales"],
        createdAt: Timestamp.now(),
      });
      const breathing = await addDoc(exRef, {
        title: "Breathing exercises",
        tags: ["Breathing"],
        source: "Schlossberg",
        createdAt: Timestamp.now(),
      });
      append("✓ 8 exercises created");

      // Pieces
      append("Creating pieces...");
      const pieceRef = collection(db, "pieces");

      const joySpring = await addDoc(pieceRef, {
        title: "Joy Spring",
        category: "Repertoire",
        composer: "Clifford Brown",
        createdAt: Timestamp.now(),
      });
      const cliffordSolo = await addDoc(pieceRef, {
        title: "Joy Spring solo",
        category: "Transcriptions",
        composer: "Clifford Brown",
        createdAt: Timestamp.now(),
      });
      const donaldByrd = await addDoc(pieceRef, {
        title: "Autumn Leaves",
        category: "Repertoire",
        createdAt: Timestamp.now(),
      });
      append("✓ 3 pieces created");

      // Sessions
      append("Creating sessions...");
      const sessRef = collection(db, "sessions");

      // Day 6 ago — Mon — 1h 5min, focus: technique + repertoire
      const d1 = daysAgo(6, 8, 30);
      await addDoc(sessRef, {
        userId,
        date: Timestamp.fromDate(d1),
        startTime: Timestamp.fromDate(d1),
        endTime: Timestamp.fromDate(new Date(d1.getTime() + 65 * 60 * 1000)),
        totalDurationSeconds: 65 * 60,
        blocks: [
          block("Long tones", "Technique", 15, d1, 0, { exerciseId: longTones.id }),
          block("Clarke Study No. 1", "Technique", 20, d1, 15, { exerciseId: clarkeOne.id }),
          block("Flexibility exercises", "Technique", 15, d1, 35, { exerciseId: flexibility.id }),
          block("Joy Spring", "Repertoire", 15, d1, 50, { pieceId: joySpring.id }),
        ],
      });
      append("✓ Session 1 (Mon)");

      // Day 5 ago — Tue — 55min, focus: articulation + transcription
      const d2 = daysAgo(5, 17, 0);
      await addDoc(sessRef, {
        userId,
        date: Timestamp.fromDate(d2),
        startTime: Timestamp.fromDate(d2),
        endTime: Timestamp.fromDate(new Date(d2.getTime() + 55 * 60 * 1000)),
        totalDurationSeconds: 55 * 60,
        blocks: [
          block("Long tones", "Technique", 10, d2, 0, { exerciseId: longTones.id }),
          block("Double tongue", "Technique", 20, d2, 10, { exerciseId: doubleTongue.id }),
          block("Joy Spring solo", "Transcriptions", 25, d2, 30, { pieceId: cliffordSolo.id }),
        ],
      });
      append("✓ Session 2 (Tue)");

      // Day 3 ago — Thu — 1h 25min, focus: register + etude + repertoire
      const d3 = daysAgo(3, 9, 0);
      await addDoc(sessRef, {
        userId,
        date: Timestamp.fromDate(d3),
        startTime: Timestamp.fromDate(d3),
        endTime: Timestamp.fromDate(new Date(d3.getTime() + 85 * 60 * 1000)),
        totalDurationSeconds: 85 * 60,
        blocks: [
          block("Long tones", "Technique", 15, d3, 0, { exerciseId: longTones.id }),
          block("High register studies", "Technique", 20, d3, 15, { exerciseId: highRegister.id }),
          block("Arpeggios", "Technique", 15, d3, 35, { exerciseId: arpeggios.id }),
          block("Etudes", "Etudes", 20, d3, 50),
          block("Joy Spring", "Repertoire", 15, d3, 70, { pieceId: joySpring.id }),
        ],
      });
      append("✓ Session 3 (Thu)");

      // Day 2 ago — Fri — 45min, focus: breathing + scales + transcription
      const d4 = daysAgo(2, 18, 30);
      await addDoc(sessRef, {
        userId,
        date: Timestamp.fromDate(d4),
        startTime: Timestamp.fromDate(d4),
        endTime: Timestamp.fromDate(new Date(d4.getTime() + 45 * 60 * 1000)),
        totalDurationSeconds: 45 * 60,
        blocks: [
          block("Breathing exercises", "Technique", 10, d4, 0, { exerciseId: breathing.id }),
          block("Clarke Study No. 2", "Technique", 20, d4, 10, { exerciseId: clarkeTwo.id }),
          block("Joy Spring solo", "Transcriptions", 15, d4, 30, { pieceId: cliffordSolo.id }),
        ],
      });
      append("✓ Session 4 (Fri)");

      // Yesterday — 1h 15min, full session
      const d5 = daysAgo(1, 10, 0);
      await addDoc(sessRef, {
        userId,
        date: Timestamp.fromDate(d5),
        startTime: Timestamp.fromDate(d5),
        endTime: Timestamp.fromDate(new Date(d5.getTime() + 75 * 60 * 1000)),
        totalDurationSeconds: 75 * 60,
        blocks: [
          block("Long tones", "Technique", 15, d5, 0, { exerciseId: longTones.id }),
          block("Clarke Study No. 1", "Technique", 20, d5, 15, { exerciseId: clarkeOne.id }),
          block("Double tongue", "Technique", 15, d5, 35, { exerciseId: doubleTongue.id }),
          block("Ear-training", "Ear-training", 10, d5, 50),
          block("Autumn Leaves", "Repertoire", 15, d5, 60, { pieceId: donaldByrd.id }),
        ],
      });
      append("✓ Session 5 (Yesterday)");

      append("All done!");
      setStatus("done");
    } catch (err) {
      append(`Error: ${err instanceof Error ? err.message : String(err)}`);
      setStatus("error");
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
          ← Dashboard
        </Link>
        <h1 className="text-xl font-bold">Seed mock data</h1>
      </div>

      <Card>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Creates 8 exercises, 3 pieces, and 5 practice sessions spread across the past week.
            Only run this once.
          </p>
          <Button
            onClick={seed}
            disabled={status === "running" || status === "done"}
            className="w-full"
          >
            {status === "running" ? "Seeding..." : status === "done" ? "Done" : "Seed data"}
          </Button>
          {log.length > 0 && (
            <div className="text-sm font-mono space-y-1">
              {log.map((l, i) => (
                <p key={i} className={l.startsWith("Error") ? "text-destructive" : "text-muted-foreground"}>
                  {l}
                </p>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {status === "done" && (
        <Button variant="outline" className="w-full" asChild>
          <Link href="/dashboard">Go to dashboard</Link>
        </Button>
      )}
    </div>
  );
}
