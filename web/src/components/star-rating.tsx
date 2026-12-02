"use client";

import { useState } from "react";
import { Star } from "lucide-react";

export function StarRatingDisplay({
  value,
  count,
  size = "sm",
}: {
  value: number;
  count?: number;
  size?: "sm" | "md";
}) {
  const starSize = size === "md" ? "h-5 w-5" : "h-3.5 w-3.5";
  return (
    <div className="flex items-center gap-1 text-amber-500">
      <Star className={`${starSize} fill-current`} />
      <span className={size === "md" ? "text-base font-bold" : "text-xs font-semibold"}>{value.toFixed(1)}</span>
      {typeof count === "number" && (
        <span className="text-xs font-normal text-slate-400 dark:text-slate-500">({count.toLocaleString("vi-VN")})</span>
      )}
    </div>
  );
}

export function StarRatingInput({
  onRate,
  disabled,
}: {
  onRate: (stars: number) => void | Promise<void>;
  disabled?: boolean;
}) {
  const [hovered, setHovered] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const handleClick = async (stars: number) => {
    if (disabled || submitting) return;
    setSubmitting(true);
    try {
      await onRate(stars);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled || submitting}
          onMouseEnter={() => setHovered(n)}
          onClick={() => handleClick(n)}
          aria-label={`Đánh giá ${n} sao`}
          className="disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Star
            className={`h-6 w-6 transition ${
              n <= hovered ? "fill-amber-500 text-amber-500" : "fill-none text-slate-300 dark:text-slate-600"
            }`}
          />
        </button>
      ))}
    </div>
  );
}
