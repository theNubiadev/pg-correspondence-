"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Info, Save, UserRound } from "lucide-react";
import type { CorrespondenceStatus } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldGroup } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { CREATE_STATUSES, STATUS_META } from "@/lib/constants";
import { toDateInputValue } from "@/lib/format";
import {
  createCorrespondenceAction,
  updateCorrespondenceAction,
} from "@/server/actions/correspondence";
import { idleState } from "@/server/actions/types";

export type CorrespondenceFormDefaults = {
  id?: string;
  studentName?: string;
  matricNumber?: string;
  faculty?: string;
  department?: string;
  staffId?: string | null;
  subject?: string;
  dateReceived?: Date;
  status?: CorrespondenceStatus;
};

export function CorrespondenceForm({
  mode,
  defaults,
}: {
  mode: "create" | "edit";
  defaults?: CorrespondenceFormDefaults;
}) {
  const [state, formAction] = useActionState(
    (mode === "create"
      ? createCorrespondenceAction
      : updateCorrespondenceAction) as (
      prev: typeof idleState,
      formData: FormData,
    ) => Promise<typeof idleState>,
    idleState,
  );

  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="mx-auto max-w-3xl space-y-6" noValidate>
      {mode === "edit" && defaults?.id ? (
        <input type="hidden" name="id" value={defaults.id} />
      ) : null}

      <FormMessage state={state} />

      <section className="surface space-y-6 p-5 sm:p-6">
        <FieldGroup
          title="Applicant"
          description="Details from the letter or application — no student/staff split."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Applicant name"
              error={errors.studentName}
              required
              className="sm:col-span-2"
            >
              {(props) => (
                <Input
                  {...props}
                  name="studentName"
                  defaultValue={defaults?.studentName}
                  placeholder="Full name as written on the letter"
                />
              )}
            </Field>

            <Field label="ID / reference" error={errors.matricNumber} optional>
              {(props) => (
                <Input
                  {...props}
                  name="matricNumber"
                  defaultValue={defaults?.matricNumber ?? defaults?.staffId ?? ""}
                  className="font-mono"
                  placeholder="Matric number, staff ID, or other reference"
                />
              )}
            </Field>

            <input type="hidden" name="phoneNumber" value="" />

            <Field label="Faculty" error={errors.faculty} optional>
              {(props) => (
                <Input
                  {...props}
                  name="faculty"
                  defaultValue={defaults?.faculty ?? ""}
                />
              )}
            </Field>

            <Field label="Department" error={errors.department} optional>
              {(props) => (
                <Input
                  {...props}
                  name="department"
                  defaultValue={defaults?.department ?? ""}
                />
              )}
            </Field>
          </div>
        </FieldGroup>

        <FieldGroup title="Correspondence">
          <Field label="Subject" error={errors.subject} required>
            {(props) => (
              <Textarea
                {...props}
                name="subject"
                defaultValue={defaults?.subject}
                rows={3}
                className="resize-y"
              />
            )}
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Date received" error={errors.dateReceived} required>
              {(props) => (
                <Input
                  {...props}
                  name="dateReceived"
                  type="date"
                  defaultValue={toDateInputValue(
                    defaults?.dateReceived ?? new Date(),
                  )}
                  max={toDateInputValue(new Date())}
                />
              )}
            </Field>

            {mode === "create" ? (
              <Field label="Status" error={errors.status} required>
                {(props) => (
                  <select
                    {...props}
                    id={props.id}
                    name="status"
                    defaultValue={defaults?.status ?? "RECEIVED"}
                    className="border-input bg-background focus-visible:ring-ring/45 h-9 w-full rounded-md border px-3 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:outline-none"
                  >
                    {CREATE_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_META[status].label}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            ) : null}
          </div>
        </FieldGroup>
      </section>

      <aside className="border-primary/20 bg-primary/[0.04] flex gap-3 rounded-xl border p-4">
        <Info className="text-primary mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div className="space-y-1 text-xs leading-relaxed">
          <p className="font-medium">
            {mode === "create"
              ? "Routing comes later — at Dispatched"
              : "Edit applicant details only"}
          </p>
          <p className="text-muted-foreground">
            {mode === "create"
              ? "Log the letter first. Destination and date leaving the office are captured when status moves to Dispatched."
              : "To route this letter, advance status until Dispatched and complete the routing step."}
          </p>
        </div>
      </aside>

      <div className="bg-background/85 sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t py-4 backdrop-blur-xl">
        <Button asChild variant="ghost">
          <Link
            href={
              mode === "edit" && defaults?.id
                ? `/correspondence/${defaults.id}`
                : "/dashboard"
            }
          >
            Cancel
          </Link>
        </Button>
        <SubmitButton
          pendingLabel={mode === "create" ? "Logging…" : "Saving…"}
          icon={
            mode === "create" ? (
              <UserRound className="size-4" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )
          }
        >
          {mode === "create" ? "Log correspondence" : "Save changes"}
        </SubmitButton>
      </div>
    </form>
  );
}
