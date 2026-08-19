"use client";

import { useActionState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, MailQuestion, Send } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { requestPasswordResetAction } from "@/server/actions/auth";
import { idleState } from "@/server/actions/types";

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(
    requestPasswordResetAction,
    idleState,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="surface p-7 sm:p-8"
    >
      <span className="bg-primary/8 text-primary mb-5 inline-flex size-11 items-center justify-center rounded-xl">
        <MailQuestion className="size-5" aria-hidden="true" />
      </span>

      <div className="mb-7 space-y-1.5">
        <h1 className="text-xl font-semibold tracking-[-0.015em]">
          Reset your password
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Enter your staff email address. We will send you a link to choose a new
          password. The link works once and expires after one hour.
        </p>
      </div>

      <form action={formAction} className="space-y-5" noValidate>
        <FormMessage state={state} />

        <Field
          label="Staff email address"
          error={state.fieldErrors?.email}
          required
        >
          {(props) => (
            <Input
              {...props}
              name="email"
              type="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="yourname@pgcollege.ui.edu.ng"
              autoFocus
            />
          )}
        </Field>

        <SubmitButton
          className="w-full"
          pendingLabel="Sending the link…"
          icon={<Send className="size-4" aria-hidden="true" />}
        >
          Send reset link
        </SubmitButton>
      </form>

      <Link
        href="/login"
        className="text-muted-foreground hover:text-foreground mt-6 inline-flex items-center gap-1.5 rounded text-sm focus-visible:ring-[3px] focus-visible:ring-[var(--ring)]/45 focus-visible:outline-none"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to sign in
      </Link>
    </motion.div>
  );
}
