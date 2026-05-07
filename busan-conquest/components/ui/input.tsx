"use client";

import { forwardRef, useId, useState, type InputHTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/**
 * v2 LoginScreen의 Field 디자인을 그대로 재현
 * — 포커스 시 파란 보더 + box-shadow ring
 * — 라벨이 input 위에 항상 표시되는 floating-style
 */
export const Field = forwardRef<HTMLInputElement, FieldProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const reactId = useId();
    const inputId = id ?? reactId;
    const [focused, setFocused] = useState(false);

    return (
      <div
        className={twMerge(
          clsx(
            "rounded-field bg-white border-[1.5px] mb-2.5 px-4 py-3 transition shadow-card cursor-text",
            focused
              ? "border-v2-blue shadow-focus"
              : error
                ? "border-v2-red"
                : "border-line",
          ),
          className,
        )}
        onClick={() => {
          const el = document.getElementById(inputId);
          el?.focus();
        }}
      >
        <label
          htmlFor={inputId}
          className={clsx(
            "block text-[10px] font-bold tracking-wider uppercase mb-1 transition",
            focused ? "text-v2-blue" : error ? "text-v2-red" : "text-ink-dim",
          )}
        >
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-faint"
          {...props}
        />
        {error && (
          <div className="mt-1 text-[11px] font-medium text-v2-red" role="alert">
            {error}
          </div>
        )}
      </div>
    );
  },
);
Field.displayName = "Field";
