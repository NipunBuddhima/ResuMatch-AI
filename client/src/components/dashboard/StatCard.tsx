import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  color?: "indigo" | "purple" | "green" | "amber";
}

const colors = {
  indigo: "bg-indigo-50 text-indigo-600",
  purple: "bg-purple-50 text-purple-600",
  green: "bg-green-50 text-green-600",
  amber: "bg-amber-50 text-amber-600",
};

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  color = "indigo",
}: StatCardProps) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div
          className={`shrink-0 rounded-xl p-3 ${colors[color]}`}
        >
          <Icon size={22} />
        </div>
      </div>

      <h3 className="mt-3 text-3xl font-bold text-slate-900">
        {value}
      </h3>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
};

export default StatCard;