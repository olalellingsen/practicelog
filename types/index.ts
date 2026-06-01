import { Timestamp } from "firebase/firestore";

export const CATEGORIES = [
  "technique",
  "repertoire",
  "etude",
  "transcription",
  "ear-training",
  "other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const TECHNIQUE_TAGS = [
  "register",
  "articulation",
  "flexibility",
  "endurance",
  "scales",
  "arpeggios",
  "tone",
  "breathing",
] as const;

export type TechniqueTag = (typeof TECHNIQUE_TAGS)[number];

export type Register = "low" | "mid" | "high" | "full";

export interface Exercise {
  id: string;
  title: string;
  category: Category;
  tags: string[];
  register?: Register;
  source?: string; // e.g. "Clarke - Technical Studies"
  difficulty?: number; // 1-5
  notes?: string;
  createdAt: Timestamp;
}

export interface SessionBlock {
  id: string;
  exerciseId: string;
  exerciseTitle: string; // denormalized for easy display
  startTime: Timestamp;
  endTime: Timestamp;
  durationSeconds: number;
  notes?: string;
}

export interface Session {
  id: string;
  userId: string;
  date: Timestamp;
  startTime: Timestamp;
  endTime?: Timestamp;
  totalDurationSeconds?: number;
  blocks: SessionBlock[];
  notes?: string;
}

export interface ActiveBlock {
  exerciseId: string;
  exerciseTitle: string;
  startTime: Date;
}
