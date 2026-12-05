import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
} from "react";

import { Eye, EyeOff } from "lucide-react";

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const Input = forwardRef<
  HTMLInputElement,
  InputProps
>(
  (
    {
      label,
      error,
      type = "text",
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    const [showPassword, setShowPassword] =
      useState(false);

    const isPassword = type === "password";

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
        </label>

        <div className="relative">
          <input
            {...props}
            id={inputId}
            ref={ref}
            type={
              isPassword && showPassword
                ? "text"
                : type
            }
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${inputId}-error`
                : undefined
            }
            className={`w-full rounded-lg border px-4 py-3 text-sm outline-none
              focus:ring-2 focus:ring-primary-100
              ${isPassword ? "pr-12" : ""}
              ${
                error
                  ? "border-red-500"
                  : "border-slate-300 focus:border-primary-500"
              }`}
          />

          {isPassword && (
            <button
              type="button"
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
              onClick={() =>
                setShowPassword(!showPassword)
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          )}
        </div>

        {error && (
          <p
            id={`${inputId}-error`}
            role="alert"
            className="text-xs text-red-600"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;