import { Loader2 } from "lucide-react";

const PageLoader = () => {
  return (
    <div
      role="status"
      className="flex min-h-64 flex-col items-center justify-center gap-3"
    >
      <Loader2
        size={32}
        className="animate-spin text-primary-600"
      />

      <p className="text-sm text-slate-500">
        Loading...
      </p>
    </div>
  );
};

export default PageLoader;