"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { getPieces, addPiece } from "@/lib/firestore";
import { PIECE_CATEGORIES } from "@/types";
import type { Piece, PieceCategory } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function PiecesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<PieceCategory>("Repertoire");
  const [composer, setComposer] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user) getPieces().then(setPieces);
  }, [user]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    const id = await addPiece({
      title: title.trim(),
      category,
      composer: composer.trim() || undefined,
    });
    setPieces((prev) => [
      ...prev,
      {
        id,
        title: title.trim(),
        category,
        composer: composer.trim() || undefined,
        createdAt: {} as never,
      },
    ]);
    setTitle("");
    setComposer("");
    setShowForm(false);
    setSaving(false);
  }

  const grouped = PIECE_CATEGORIES.map((cat) => ({
    cat,
    items: pieces.filter((p) => p.category === cat),
  })).filter((g) => g.items.length > 0);

  if (loading || !user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">← Dashboard</Link>
          </Button>
          <h1 className="text-xl font-bold">Pieces</h1>
        </div>
        <Button
          variant={showForm ? "outline" : "default"}
          size="sm"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancel" : "+ Add piece"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">Title</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Joy Spring"
                  required
                  className="rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">Category</label>
                <Select
                  value={category}
                  onValueChange={(v) => setCategory(v as PieceCategory)}
                >
                  <SelectTrigger className="w-full rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PIECE_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">
                  Composer / Artist (optional)
                </label>
                <Input
                  value={composer}
                  onChange={(e) => setComposer(e.target.value)}
                  placeholder="e.g. Clifford Brown"
                  className="rounded-lg"
                />
              </div>

              <Button type="submit" disabled={saving} className="w-full">
                {saving ? "Saving..." : "Add piece"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {pieces.length === 0 ? (
        <p className="text-muted-foreground text-sm text-center py-8">
          No pieces yet. Add your first one above.
        </p>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ cat, items }) => (
            <div key={cat} className="space-y-2">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {cat}
              </h2>
              {items.map((p) => (
                <Card key={p.id} size="sm">
                  <CardContent>
                    <div className="flex items-start justify-between">
                      <p className="font-medium">{p.title}</p>
                      <Badge variant="secondary" className="ml-2 shrink-0">
                        {p.category}
                      </Badge>
                    </div>
                    {p.composer && (
                      <p className="text-xs text-muted-foreground mt-1">{p.composer}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
