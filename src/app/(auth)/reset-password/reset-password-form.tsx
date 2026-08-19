"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { PasswordStrength } from "@/components/forms/password-strength";
import { SubmitButton } from "@/components/forms/submit-button";
import { resetPasswordAction } from "@/server/actions/auth";
import { idleState } from "@/server/actions/types";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(resetPasswordAction, idleState);
  const [password, setPassword] = useState("");

  if (state.status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="surface p-7 text-center sm:p-8"
      >
        <span className="bg-success/10 text-success mx-auto mb-5 inline-flex size-12 items-center justify-center rounded-2xl">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-lg font-semibold">Password changed</h1>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          {state.message}
        </p>
        <Button asChild className="mt-6 w-full">
          <Link href="/login">Go to sign in</Link>
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="surface p-7 sm:p-8"
    >
      <span className="bg-primary/8 text-primary mb-5 inline-flex size-11 items-center justify-center rounded-xl">
        <KeyRound className="size-5" aria-hidden="true" />
      </span>

      <div className="mb-7 space-y-1.5">
        <h1 className="text-xl font-semibold tracking-[-0.015em]">
          Choose a new password
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Pick something you have not used before. Once you save it, you will be
          signed out of any other device.
        </p>
      </div>

      <form action={formAction} className="space-y-5" noValidate>
        <input type="hidden" name="token" value={token} />

        <FormMessage state={state} />

        <Field label="New password" error={state.fieldErrors?.password} required>
          {(props) => (
            <Input
              {...props}
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoFocus
            />
          )}
        </Field>

        <PasswordStrength value={password} />

        <Field
          label="Type it again"
          error={state.fieldErrors?.confirmPassword}
          hint="Both entries must match exactly."
          required
        >
          {(props) => (
            <Input
              {...props}
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
            />
          )}
        </Field>

        <SubmitButton className="w-full" pendingLabel="Saving your password…">
          Save new password
        </SubmitButton>
      </form>
    </motion.div>
  );
}
