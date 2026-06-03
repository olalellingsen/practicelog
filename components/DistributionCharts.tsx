"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { Exercise, Session } from "@/types";

const chartConfig = {
  minutes: {
    label: "Minutes",
    color: "var(--color-primary)",
  },
} satisfies ChartConfig;

function buildCategoryData(sessions: Session[]) {
  const totals: Record<string, number> = {};
  for (const s of sessions) {
    for (const b of s.blocks) {
      totals[b.category] = (totals[b.category] ?? 0) + b.durationSeconds;
    }
  }
  return Object.entries(totals)
    .map(([category, secs]) => ({ category, minutes: Math.round(secs / 60) }))
    .filter((d) => d.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);
}

function buildTagData(sessions: Session[], exercises: Exercise[]) {
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]));
  const totals: Record<string, number> = {};
  for (const s of sessions) {
    for (const b of s.blocks) {
      if (!b.exerciseId) continue;
      const ex = exerciseMap.get(b.exerciseId);
      if (!ex) continue;
      for (const tag of ex.tags) {
        totals[tag] = (totals[tag] ?? 0) + b.durationSeconds;
      }
    }
  }
  return Object.entries(totals)
    .map(([tag, secs]) => ({ tag, minutes: Math.round(secs / 60) }))
    .filter((d) => d.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);
}

export function DistributionCharts({
  sessions,
  exercises,
}: {
  sessions: Session[];
  exercises: Exercise[];
}) {
  const categoryData = buildCategoryData(sessions);
  const tagData = buildTagData(sessions, exercises);

  if (categoryData.length === 0 && tagData.length === 0) return null;

  return (
    <div className="space-y-4">
      {categoryData.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            By category
          </p>
          <ChartContainer config={chartConfig} className="h-40 w-full">
            <BarChart
              data={categoryData}
              margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="category"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => `${v}m`}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => [`${value} min`, "Practice"]}
                  />
                }
              />
              <Bar
                dataKey="minutes"
                fill="var(--color-primary)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </div>
      )}

      {tagData.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            By technique tag
          </p>
          <ChartContainer config={chartConfig} className="h-40 w-full">
            <BarChart
              data={tagData}
              margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="tag"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => `${v}m`}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => [`${value} min`, "Practice"]}
                  />
                }
              />
              <Bar
                dataKey="minutes"
                fill="var(--color-primary)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </div>
      )}
    </div>
  );
}
