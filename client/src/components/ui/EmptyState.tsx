import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

const EmptyState = ({
  icon: Icon,
  title,
  description,
}: EmptyStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">

      <div className="mb-4 rounded-full bg-primary-50 p-4">
        <Icon
          size={32}
          className="text-primary-600"
        />
      </div>

      <h3 className="font-semibold text-slate-800">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm text-slate-500">
        {description}
      </p>
    </div>
  );
};

export default EmptyState;