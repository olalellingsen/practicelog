"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { getExercises, addExercise } from "@/lib/firestore";
import { TECHNIQUE_TAGS, CATEGORIES } from "@/types";
import type { Exercise, Category } from "@/types";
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

export default function ExercisesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("technique");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [source, setSource] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user) getExercises().then(setExercises);
  }, [user]);

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    const id = await addExercise({
      title: title.trim(),
      category,
      tags: selectedTags,
      source: source.trim() || undefined,
    });
    setExercises((prev) => [
      ...prev,
      {
        id,
        title: title.trim(),
        category,
        tags: selectedTags,
        source: source.trim() || undefined,
        createdAt: {} as never,
      },
    ]);
    setTitle("");
    setSource("");
    setSelectedTags([]);
    setShowForm(false);
    setSaving(false);
  }

  if (loading || !user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-xl font-bold">Exercises</h1>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">← Dashboard</Link>
          </Button>
        </div>
        <Button
          variant={showForm ? "outline" : "default"}
          size="sm"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancel" : "+ Add exercise"}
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
                  placeholder="e.g. Clarke Study No. 1"
                  required
                  className="rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">
                  Category
                </label>
                <Select
                  value={category}
                  onValueChange={(v) => setCategory(v as Category)}
                >
                  <SelectTrigger className="w-full rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c} className="capitalize">
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {category === "technique" && (
                <div className="space-y-1.5">
                  <label className="text-sm text-muted-foreground">Tags</label>
                  <div className="flex flex-wrap gap-2">
                    {TECHNIQUE_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                      >
                        <Badge
                          variant={
                            selectedTags.includes(tag) ? "default" : "outline"
                          }
                          className="capitalize cursor-pointer"
                        >
                          {tag}
                        </Badge>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">
                  Source (optional)
                </label>
                <Input
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="e.g. Clarke - Technical Studies"
                  className="rounded-lg"
                />
              </div>

              <Button type="submit" disabled={saving} className="w-full">
                {saving ? "Saving..." : "Add exercise"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {exercises.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-8">
            No exercises yet. Add your first one above.
          </p>
        ) : (
          exercises.map((ex) => (
            <Card key={ex.id} size="sm">
              <CardContent>
                <div className="flex justify-between items-start">
                  <p className="font-medium">{ex.title}</p>
                  <Badge
                    variant="secondary"
                    className="capitalize ml-2 shrink-0"
                  >
                    {ex.category}
                  </Badge>
                </div>
                {ex.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {ex.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="capitalize">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
                {ex.source && (
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {ex.source}
                  </p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
