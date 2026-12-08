import {
  FileText,
  X,
  CheckCircle2,
} from "lucide-react";

import {
  formatFileSize,
} from "../../utils/format";

interface SelectedFileCardProps {
  file: File;
  onRemove: () => void;
  disabled?: boolean;
}

const SelectedFileCard = ({
  file,
  onRemove,
  disabled = false,
}: SelectedFileCardProps) => {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">

      <div className="shrink-0 rounded-xl bg-red-50 p-3 text-red-600">
        <FileText size={28} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold">
          {file.name}
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          {formatFileSize(file.size)}
          {" • PDF Document"}
        </p>

        <div className="mt-2 flex items-center gap-1 text-xs text-green-600">
          <CheckCircle2 size={14} />
          Ready to upload
        </div>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onRemove}
        aria-label="Remove selected file"
        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
      >
        <X size={20} />
      </button>
    </div>
  );
};

export default SelectedFileCard;