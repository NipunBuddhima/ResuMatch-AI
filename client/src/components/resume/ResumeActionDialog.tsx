import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";

import Button from "../ui/Button";
import Input from "../ui/Input";

import {
  getErrorMessage,
} from "../../utils/getErrorMessage";

import type {
  ResumeSummary,
} from "../../types/resume.types";

interface ResumeActionDialogProps {
  resume: ResumeSummary;

  mode: "rename" | "delete";

  onClose: () => void;

  onConfirm: (name: string) => Promise<void>;
}

const ResumeActionDialog = ({
  resume,
  mode,
  onClose,
  onConfirm,
}: ResumeActionDialogProps) => {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const titleId = useId();

  const [name, setName] = useState(
    resume.originalName
  );

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const isDelete = mode === "delete";

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  const handleSubmit = async (
    event: FormEvent
  ) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    const trimmedName = name.trim();

    if (!isDelete) {
      const hasControlCharacters =
  Array.from(trimmedName).some(
    (character) => {
      const code = character.charCodeAt(0);

      return code < 32 || code === 127;
    }
  );

const isValid =
  trimmedName.length >= 5 &&
  trimmedName.length <= 255 &&
  /\.pdf$/i.test(trimmedName) &&
  !/[<>:"/\\|?*]/.test(trimmedName) &&
  !hasControlCharacters;

      if (!isValid) {
        setError(
          "Enter a valid filename ending with .pdf"
        );

        return;
      }
    }

    setLoading(true);

    try {
      await onConfirm(trimmedName);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 shadow-xl backdrop:bg-black/50"
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) {
          onClose();
        }
      }}
    >
      <div
        className={`mb-4 inline-flex rounded-full p-3 ${
          isDelete
            ? "bg-red-50 text-red-600"
            : "bg-primary-50 text-primary-600"
        }`}
      >
        {isDelete ? (
          <Trash2 size={26} />
        ) : (
          <Pencil size={26} />
        )}
      </div>

      <h2
        id={titleId}
        className="text-xl font-bold"
      >
        {isDelete
          ? "Delete Resume?"
          : "Rename Resume"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="mt-4 space-y-5"
      >
        {isDelete ? (
          <div className="space-y-3">

            <p className="break-words text-sm text-slate-600">
              Are you sure you want to delete{" "}
              <strong>
                {resume.originalName}
              </strong>
              ?
            </p>

            <p className="text-sm text-red-600">
             The original PDF, extracted text and
              associated AI analysis will be removed
              from your account. This action cannot
              be undone.
            </p>
          </div>
        ) : (
          <Input
            label="File name"
            value={name}
            maxLength={255}
            disabled={loading}
            onChange={(event) =>
              setName(event.target.value)
            }
          />
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-3">

          <Button
            variant="outline"
            disabled={loading}
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={loading}
            className={
              isDelete
                ? "bg-red-600 hover:bg-red-700"
                : ""
            }
          >
            {loading && (
              <Loader2
                size={16}
                className="animate-spin"
              />
            )}

            {loading
              ? "Processing..."
              : isDelete
                ? "Delete Resume"
                : "Save Changes"}
          </Button>
        </div>
      </form>
    </dialog>
  );
};

export default ResumeActionDialog;