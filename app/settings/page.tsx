"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { getUserConfig, updateUserConfig } from "@/lib/firestore";
import { DEFAULT_USER_CONFIG } from "@/types";
import type { UserConfig } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

function TagList({
  items,
  onRemove,
  onAdd,
  placeholder,
}: {
  items: string[];
  onRemove: (item: string) => void;
  onAdd: (item: string) => void;
  placeholder: string;
}) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function handleAdd() {
    const trimmed = value.trim();
    if (!trimmed || items.includes(trimmed)) return;
    onAdd(trimmed);
    setValue("");
    inputRef.current?.focus();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button key={item} type="button" onClick={() => onRemove(item)}>
            <Badge variant="secondary" className="cursor-pointer gap-1">
              {item}
              <span className="text-muted-foreground">×</span>
            </Badge>
          </button>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-muted-foreground">None</p>
        )}
      </div>
      <div className="flex gap-2">
        <Input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="rounded-lg"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
        />
        <Button type="button" variant="outline" onClick={handleAdd}>
          Add
        </Button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [config, setConfig] = useState<UserConfig>(DEFAULT_USER_CONFIG);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user) getUserConfig(user.uid).then(setConfig);
  }, [user]);

  async function save(updated: UserConfig) {
    if (!user) return;
    setSaving(true);
    await updateUserConfig(user.uid, updated);
    setSaving(false);
  }

  function updateTags(techniqueTags: string[]) {
    const updated = { ...config, techniqueTags };
    setConfig(updated);
    save(updated);
  }

  function updateCategories(quickLogCategories: string[]) {
    const updated = { ...config, quickLogCategories };
    setConfig(updated);
    save(updated);
  }

  if (loading || !user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard">← Dashboard</Link>
        </Button>
        <h1 className="text-xl font-bold">Settings</h1>
        {saving && (
          <span className="text-xs text-muted-foreground ml-auto">Saving…</span>
        )}
      </div>

      <Card>
        <CardContent className="space-y-3">
          <div>
            <p className="font-medium">Technique tags</p>
            <p className="text-sm text-muted-foreground">
              Tags available when adding or logging exercises.
            </p>
          </div>
          <TagList
            items={config.techniqueTags}
            onRemove={(tag) =>
              updateTags(config.techniqueTags.filter((t) => t !== tag))
            }
            onAdd={(tag) => updateTags([...config.techniqueTags, tag])}
            placeholder="e.g. Vibrato"
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3">
          <div>
            <p className="font-medium">Quick-log categories</p>
            <p className="text-sm text-muted-foreground">
              Extra categories shown in the quick-log section of a session.
            </p>
          </div>
          <TagList
            items={config.quickLogCategories}
            onRemove={(cat) =>
              updateCategories(
                config.quickLogCategories.filter((c) => c !== cat),
              )
            }
            onAdd={(cat) =>
              updateCategories([...config.quickLogCategories, cat])
            }
            placeholder="e.g. Improvisation"
          />
        </CardContent>
      </Card>
    </div>
  );
}
