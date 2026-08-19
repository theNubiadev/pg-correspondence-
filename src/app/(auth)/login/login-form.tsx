"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, EyeOff, LogIn } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { loginAction } from "@/server/actions/auth";
import { idleState } from "@/server/actions/types";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(loginAction, idleState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <motion.div
      // Keep the card visible on first paint — opacity:0 as the SSR/initial
      // state left the form blank if the client animation was delayed or skipped.
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="surface p-5 sm:p-6 lg:p-7"
    >
      <div className="mb-4 space-y-1 sm:mb-5">
        <h1 className="text-lg font-semibold tracking-[-0.015em] sm:text-xl">
          Sign in
        </h1>
        <p className="text-muted-foreground text-sm leading-snug">
          Use your university staff username and password.
        </p>
      </div>

      <form action={formAction} className="space-y-3.5 sm:space-y-4" noValidate>
        {next ? <input type="hidden" name="next" value={next} /> : null}

        <FormMessage state={state} />

        <Field
          label="Username"
          error={state.fieldErrors?.username}
          hint="University staff username (e.g. finance, records). Email also works."
          required
        >
          {(props) => (
            <Input
              {...props}
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="username"
              autoFocus
            />
          )}
        </Field>

        <Field
          label="Password"
          error={state.fieldErrors?.password}
          required
        >
          {(props) => (
            <div className="relative">
              <Input
                {...props}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                enterKeyHint="go"
                placeholder="Enter your password"
                className="pr-11"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowPassword((value) => !value)}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1 size-8 -translate-y-1/2"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </Button>
            </div>
          )}
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <label className="text-muted-foreground flex cursor-pointer items-center gap-2 text-sm select-none">
            <input
              type="checkbox"
              name="rememberDevice"
              className="border-input text-primary focus-visible:ring-ring/45 size-4 rounded border accent-[var(--primary)] focus-visible:ring-[3px]"
            />
            Keep me signed in
          </label>

          <Link
            href="/forgot-password"
            className="text-primary rounded text-sm font-medium underline-offset-4 hover:underline focus-visible:ring-[3px] focus-visible:ring-[var(--ring)]/45 focus-visible:outline-none"
          >
            Forgot password?
          </Link>
        </div>

        <SubmitButton
          className="w-full"
          pendingLabel="Signing you in…"
          icon={<LogIn className="size-4" aria-hidden="true" />}
        >
          Sign in
        </SubmitButton>
      </form>

      <p className="text-muted-foreground mt-4 border-t pt-3.5 text-[0.6875rem] leading-relaxed sm:mt-5 sm:pt-4 sm:text-xs">
        Internal system. Access is recorded. Do not share your password.
      </p>
    </motion.div>
  );
}
