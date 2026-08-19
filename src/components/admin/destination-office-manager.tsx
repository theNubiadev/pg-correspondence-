"use client";

import { useActionState } from "react";

import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Field } from "@/components/forms/field";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/ui/section-card";
import {
  createDestinationOfficeAction,
  updateDestinationOfficeAction,
} from "@/server/actions/admin";
import { idleState } from "@/server/actions/types";

type OfficeRow = {
  id: string;
  officeName: string;
  status: "ACTIVE" | "INACTIVE";
};

export function DestinationOfficeManager({ offices }: { offices: OfficeRow[] }) {
  const [createState, createAction] = useActionState(
    createDestinationOfficeAction,
    idleState,
  );

  return (
    <SectionCard
      title="Destination offices"
      description="Offices correspondence can be directed to."
    >
      <form action={createAction} className="mb-6 flex flex-wrap items-end gap-3">
        <FormMessage state={createState} />
        <Field label="New office name" error={createState.fieldErrors?.officeName}>
          {(props) => <Input {...props} name="officeName" className="min-w-[16rem]" />}
        </Field>
        <SubmitButton pendingLabel="Adding…">Add office</SubmitButton>
      </form>

      <ul className="divide-y">
        {offices.map((office) => (
          <OfficeRowEditor key={office.id} office={office} />
        ))}
      </ul>
    </SectionCard>
  );
}

function OfficeRowEditor({ office }: { office: OfficeRow }) {
  const [state, formAction] = useActionState(updateDestinationOfficeAction, idleState);

  return (
    <li className="py-3">
      <form action={formAction} className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={office.id} />
        <FormMessage state={state} />
        <Field label="Office name" error={state.fieldErrors?.officeName}>
          {(props) => (
            <Input
              {...props}
              name="officeName"
              defaultValue={office.officeName}
              className="min-w-[16rem]"
            />
          )}
        </Field>
        <Field label="Status">
          {(props) => (
            <select
              {...props}
              id={props.id}
              name="status"
              defaultValue={office.status}
              className="border-input bg-background h-9 rounded-md border px-3 text-sm"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          )}
        </Field>
        <SubmitButton pendingLabel="Saving…" size="sm">
          Save
        </SubmitButton>
      </form>
    </li>
  );
}
