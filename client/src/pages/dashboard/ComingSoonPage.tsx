import { Link } from "react-router-dom";
import { Construction } from "lucide-react";

interface ComingSoonPageProps {
  title: string;
  description: string;
  sprint: number;
}

const ComingSoonPage = ({
  title,
  description,
  sprint,
}: ComingSoonPageProps) => {
  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          {title}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          {description}
        </p>
      </div>

      <div className="rounded-xl border bg-white px-6 py-16 text-center">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary-50 text-primary-600">
          <Construction size={36} />
        </div>

        <h2 className="mt-6 text-2xl font-bold">
          Coming Soon
        </h2>

        <p className="mx-auto mt-3 max-w-md text-slate-500">
          This feature is currently under development
          and will be implemented in Sprint {sprint}.
        </p>

        <Link
          to="/dashboard"
          className="mt-6 inline-flex rounded-lg bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default ComingSoonPage;