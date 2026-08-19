"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, TriangleAlert } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ActionState } from "@/server/actions/types";

const TONES = {
  success: {
    icon: CheckCircle2,
    className:
      "border-success/25 bg-success/8 text-success-foreground [--icon:var(--success)]",
  },
  error: {
    icon: TriangleAlert,
    className:
      "border-destructive/25 bg-destructive/8 text-foreground [--icon:var(--destructive)]",
  },
  info: {
    icon: Info,
    className: "border-primary/20 bg-primary/6 text-foreground [--icon:var(--primary)]",
  },
} as const;

/**
 * The single banner a form uses to report the outcome of a Server Action.
 *
 * It is a live region, so a screen reader announces the result without the user
 * having to go looking for it, and errors are announced assertively while
 * successes are polite.
 */
export function FormMessage({
  state,
  className,
}: {
  state: ActionState<unknown>;
  className?: string;
}) {
  const visible = state.status !== "idle" && Boolean(state.message);
  const tone = state.status === "success" ? TONES.success : TONES.error;
  const Icon = tone.icon;

  return (
    <div
      aria-live={state.status === "error" ? "assertive" : "polite"}
      aria-atomic="true"
      className={className}
    >
      <AnimatePresence initial={false} mode="wait">
        {visible ? (
          <motion.div
            key={`${state.status}-${state.message}`}
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div
              className={cn(
                "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm",
                tone.className,
              )}
            >
              <Icon
                className="mt-0.5 size-4 shrink-0 text-[var(--icon)]"
                aria-hidden="true"
              />
              <p className="leading-relaxed">{state.message}</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
