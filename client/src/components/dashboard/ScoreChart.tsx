import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { ChartNoAxesCombined } from "lucide-react";

import EmptyState from "../ui/EmptyState";

import type {
  ScoreHistoryItem,
} from "../../types/dashboard.types";

import { formatDate } from "../../utils/format";

interface ScoreChartProps {
  data: ScoreHistoryItem[];
}

const ScoreChart = ({
  data,
}: ScoreChartProps) => {
  const chartData = data.map((item) => ({
    ...item,
    label: formatDate(item.date),
  }));

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <h2 className="text-lg font-semibold">
        Resume Performance
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Track your ATS-style scores over time.
      </p>

      {chartData.length === 0 ? (
        <EmptyState
          icon={ChartNoAxesCombined}
          title="No analysis data yet"
          description="Analyze your first resume to start tracking your scores."
        />
      ) : (
        <div className="mt-6 h-64 w-full">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <LineChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                bottom: 5,
                left: -20,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip />

              <Line
                type="monotone"
                dataKey="score"
                name="ATS-style Score"
                stroke="#4F46E5"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
};

export default ScoreChart;