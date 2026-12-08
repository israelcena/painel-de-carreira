"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthPoint } from "@/lib/metrics";

// Cores do tema (globals.css), para o gráfico acompanhar o modo claro e o escuro.
const AXIS_TICK = { fill: "var(--muted)", fontSize: 11, fontWeight: 700 };

// Rótulo visível apenas para valores > 0 (regra de alívio do contraste)
const labelFormatter = (value: unknown) =>
  typeof value === "number" && value > 0 ? String(value) : "";

/** Aplicações por mês — série única (o recorte geográfico fica na tabela por país). */
export function MonthlyChart({ data }: { data: MonthPoint[] }) {
  return (
    <div className="h-56 w-full 2xl:h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 8, left: -22, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis
            dataKey="label"
            tick={AXIS_TICK}
            axisLine={{ stroke: "var(--line)" }}
            tickLine={false}
          />
          <YAxis
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(37, 99, 235, 0.08)" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--line)",
              backgroundColor: "var(--card)",
              boxShadow: "0 6px 18px var(--float)",
              fontSize: 12,
              fontWeight: 700,
              color: "var(--ink)",
            }}
          />
          <Bar
            dataKey="total"
            name="Aplicações"
            fill="var(--brand-solid)"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
          >
            <LabelList
              dataKey="total"
              position="top"
              formatter={labelFormatter}
              style={{ fill: "var(--ink-soft)", fontSize: 10, fontWeight: 800 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
