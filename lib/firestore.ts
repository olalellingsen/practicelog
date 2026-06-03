import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  onSnapshot,
  query,
  where,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Exercise, Piece, Session, SessionBlock, UserConfig } from "@/types";
import { DEFAULT_USER_CONFIG } from "@/types";

// Exercises (technique only)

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

// Pieces (repertoire, transcriptions, etudes)

export async function getPieces(): Promise<Piece[]> {
  const snap = await getDocs(collection(db, "pieces"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Piece));
}

export async function addPiece(
  data: Omit<Piece, "id" | "createdAt">
): Promise<string> {
  const { composer, ...rest } = data;
  const doc: Record<string, unknown> = { ...rest, createdAt: serverTimestamp() };
  if (composer !== undefined) doc.composer = composer;
  const ref = await addDoc(collection(db, "pieces"), doc);
  return ref.id;
}

// Sessions

export async function finalizeSession(
  userId: string,
  startTime: Date,
  blocks: SessionBlock[]
): Promise<void> {
  const totalDurationSeconds = blocks.reduce((sum, b) => sum + b.durationSeconds, 0);
  const cleanBlocks = blocks.map((block) => {
    const cleaned: Record<string, unknown> = { ...block };
    if (cleaned.exerciseId === undefined) delete cleaned.exerciseId;
    if (cleaned.pieceId === undefined) delete cleaned.pieceId;
    return cleaned;
  });
  await addDoc(collection(db, "sessions"), {
    userId,
    date: Timestamp.fromDate(startTime),
    startTime: Timestamp.fromDate(startTime),
    endTime: Timestamp.now(),
    totalDurationSeconds,
    blocks: cleanBlocks,
  });
}

export async function getSession(sessionId: string): Promise<Session | null> {
  const snap = await getDoc(doc(db, "sessions", sessionId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Session;
}

// User config

export async function getUserConfig(userId: string): Promise<UserConfig> {
  const snap = await getDoc(doc(db, "userConfig", userId));
  if (!snap.exists()) return { ...DEFAULT_USER_CONFIG };
  return { ...DEFAULT_USER_CONFIG, ...snap.data() } as UserConfig;
}

export async function updateUserConfig(
  userId: string,
  config: Partial<UserConfig>
): Promise<void> {
  await setDoc(doc(db, "userConfig", userId), config, { merge: true });
}

export function subscribeToUserSessions(
  userId: string,
  callback: (sessions: Session[]) => void
): () => void {
  const q = query(collection(db, "sessions"), where("userId", "==", userId));
  return onSnapshot(q, (snap) => {
    const sessions = snap.docs
      .map((d) => ({ id: d.id, ...d.data() } as Session))
      .sort((a, b) => b.date.toMillis() - a.date.toMillis());
    callback(sessions);
  });
}
