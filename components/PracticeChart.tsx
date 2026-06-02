"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { Session } from "@/types";

const chartConfig = {
  minutes: {
    label: "Minutes",
    color: "var(--color-primary)",
  },
} satisfies ChartConfig;

function getLast7Days(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });
}

function buildChartData(sessions: Session[]) {
  const days = getLast7Days();

  const minutesByDay: Record<string, number> = {};
  for (const day of days) minutesByDay[day] = 0;

  for (const s of sessions) {
    const day = s.date.toDate().toISOString().slice(0, 10);
    if (day in minutesByDay) {
      const secs = s.blocks.reduce((sum, b) => sum + b.durationSeconds, 0);
      minutesByDay[day] += Math.round(secs / 60);
    }
  }

  return days.map((day) => ({
    day,
    label: new Date(day).toLocaleDateString("en-GB", { weekday: "short", day: "numeric" }),
    minutes: minutesByDay[day],
  }));
}

export function PracticeChart({ sessions }: { sessions: Session[] }) {
  const data = buildChartData(sessions);

  return (
    <ChartContainer config={chartConfig} className="h-48 w-full">
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
        <defs>
          <linearGradient id="practiceGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
            <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="label"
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
        <Area
          type="linear"
          dataKey="minutes"
          stroke="var(--color-primary)"
          strokeWidth={2}
          fill="url(#practiceGradient)"
          dot={{ r: 3, fill: "var(--color-primary)", strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ChartContainer>
  );
}
