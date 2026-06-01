import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Exercise, Session, SessionBlock } from "@/types";

// Exercises

export async function getExercises(): Promise<Exercise[]> {
  const snap = await getDocs(collection(db, "exercises"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Exercise));
}

export async function addExercise(
  data: Omit<Exercise, "id" | "createdAt">
): Promise<string> {
  const { source, difficulty, register, notes, ...rest } = data;
  const doc: Record<string, unknown> = { ...rest, createdAt: serverTimestamp() };
  if (source !== undefined) doc.source = source;
  if (difficulty !== undefined) doc.difficulty = difficulty;
  if (register !== undefined) doc.register = register;
  if (notes !== undefined) doc.notes = notes;
  const ref = await addDoc(collection(db, "exercises"), doc);
  return ref.id;
}

// Sessions

export async function finalizeSession(
  userId: string,
  startTime: Date,
  blocks: SessionBlock[]
): Promise<void> {
  const totalDurationSeconds = blocks.reduce((sum, b) => sum + b.durationSeconds, 0);
  await addDoc(collection(db, "sessions"), {
    userId,
    date: Timestamp.fromDate(startTime),
    startTime: Timestamp.fromDate(startTime),
    endTime: Timestamp.now(),
    totalDurationSeconds,
    blocks,
  });
}

export async function getUserSessions(userId: string): Promise<Session[]> {
  const q = query(collection(db, "sessions"), where("userId", "==", userId));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as Session))
    .sort((a, b) => b.date.toMillis() - a.date.toMillis());
}
