import { Timestamp } from "firebase/firestore";

// Piece categories — have their own library
export const PIECE_CATEGORIES = [
  "Repertoire",
  "Transcriptions",
  "Etudes",
] as const;
export type PieceCategory = (typeof PIECE_CATEGORIES)[number];

export type Category = string;

export interface UserConfig {
  quickLogCategories: string[];
  techniqueTags: string[];
}

export const DEFAULT_USER_CONFIG: UserConfig = {
  quickLogCategories: ["Other"],
  techniqueTags: [
    "Register",
    "Articulation",
    "Flexibility",
    "Endurance",
    "Scales",
    "Arpeggios",
    "Tone",
    "Breathing",
  ],
};

export type Register = "low" | "mid" | "high" | "full";

export interface Exercise {
  id: string;
  title: string;
  tags: string[];
  source?: string;
  difficulty?: number;
  register?: Register;
  notes?: string;
  createdAt: Timestamp;
}

export interface Piece {
  id: string;
  title: string;
  category: PieceCategory;
  composer?: string;
  createdAt: Timestamp;
}

export interface SessionBlock {
  id: string;
  exerciseId?: string; // set for technique blocks
  pieceId?: string; // set for piece blocks
  label: string; // exercise title, piece title, or category name
  category: Category;
  startTime: Timestamp;
  endTime: Timestamp;
  durationSeconds: number;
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
  exerciseId?: string;
  pieceId?: string;
  label: string;
  category: Category;
  startTime: Date;
}
