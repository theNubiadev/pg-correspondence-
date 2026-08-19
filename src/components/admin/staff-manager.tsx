"use client";

import { useActionState } from "react";
import { Plus, UserCheck, UserX } from "lucide-react";

import { Field, FieldGroup } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  resolveUniversityType,
  UNIVERSITY_TYPE_OPTIONS,
} from "@/lib/auth/university-types";
import { ROLE_META } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import {
  createUserAction,
  resetUserPasswordAction,
  toggleUserStatusFormAction,
  updateUserAction,
} from "@/server/actions/admin";
import { idleState, type ActionState } from "@/server/actions/types";

export type StaffRow = {
  id: string;
  fullName: string;
  username: string;
  email: string;
  userType: string | null;
  role: string;
  status: string;
  lastLoginAt: Date | null;
  createdAt: Date;
  destinationOffice?: { officeName: string } | null;
};

const selectClass =
  "border-input bg-background h-9 w-full rounded-md border px-3 text-sm";

function derivedLabel(userType: string | null, role: string): string {
  const mapped = resolveUniversityType(userType);
  if (mapped) {
    return mapped.officeName
      ? `${mapped.label} · ${mapped.officeName}`
      : mapped.label;
  }
  return ROLE_META[role as keyof typeof ROLE_META]?.label ?? role;
}

export function StaffManager({ users }: { users: StaffRow[] }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="size-4" />
              Add authentic user
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create university account</DialogTitle>
            </DialogHeader>
            <CreateUserForm />
          </DialogContent>
        </Dialog>
      </div>

      <div className="surface overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Username</TableHead>
              <TableHead>user_type</TableHead>
              <TableHead>Derived unit / role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last login</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="space-y-0.5">
                    <p className="font-mono text-sm font-medium">{user.username}</p>
                    <p className="text-muted-foreground text-xs">{user.fullName}</p>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {user.userType ?? "—"}
                </TableCell>
                <TableCell className="text-sm">
                  {derivedLabel(user.userType, user.role)}
                </TableCell>
                <TableCell>
                  <Badge variant={user.status === "ACTIVE" ? "default" : "secondary"}>
                    {user.status === "ACTIVE" ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground text-xs">
                  {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "Never"}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline">
                          Edit
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Edit {user.username}</DialogTitle>
                        </DialogHeader>
                        <EditUserForm user={user} />
                      </DialogContent>
                    </Dialog>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline">
                          Reset password
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Reset password</DialogTitle>
                        </DialogHeader>
                        <ResetPasswordForm userId={user.id} />
                      </DialogContent>
                    </Dialog>
                    <form action={toggleUserStatusFormAction}>
                      <input type="hidden" name="id" value={user.id} />
                      <input
                        type="hidden"
                        name="active"
                        value={user.status === "ACTIVE" ? "false" : "true"}
                      />
                      <Button
                        size="sm"
                        variant={user.status === "ACTIVE" ? "destructive" : "secondary"}
                        type="submit"
                        className="gap-1"
                      >
                        {user.status === "ACTIVE" ? (
                          <>
                            <UserX className="size-3.5" />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <UserCheck className="size-3.5" />
                            Activate
                          </>
                        )}
                      </Button>
                    </form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function CreateUserForm() {
  const [state, formAction] = useActionState(createUserAction, idleState);
  return (
    <UserFormFields
      formAction={formAction}
      state={state}
      submitLabel="Create account"
      showPassword
    />
  );
}

function EditUserForm({ user }: { user: StaffRow }) {
  const [state, formAction] = useActionState(updateUserAction, idleState);
  return (
    <UserFormFields
      formAction={formAction}
      state={state}
      submitLabel="Save changes"
      defaults={user}
    />
  );
}

function ResetPasswordForm({ userId }: { userId: string }) {
  const [state, formAction] = useActionState(resetUserPasswordAction, idleState);
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={userId} />
      <FormMessage state={state} />
      <Field label="New password" error={state.fieldErrors?.password} required>
        {(props) => <Input {...props} name="password" type="password" />}
      </Field>
      <SubmitButton pendingLabel="Resetting…">Reset password</SubmitButton>
    </form>
  );
}

function UserFormFields({
  formAction,
  state,
  submitLabel,
  defaults,
  showPassword = false,
}: {
  formAction: (payload: FormData) => void;
  state: ActionState;
  submitLabel: string;
  defaults?: StaffRow;
  showPassword?: boolean;
}) {
  const previewType = defaults?.userType ?? "";
  const mapped = resolveUniversityType(previewType);

  return (
    <form action={formAction} className="space-y-4">
      {defaults?.id ? <input type="hidden" name="id" value={defaults.id} /> : null}
      <FormMessage state={state} />
      <FieldGroup title="University authentic">
        <Field
          label="Username"
          error={state.fieldErrors?.username}
          hint="authentic.username"
          required
        >
          {(props) => (
            <Input {...props} name="username" defaultValue={defaults?.username} />
          )}
        </Field>
        <Field
          label="user_type"
          error={state.fieldErrors?.userType}
          hint="authentic.user_type — maps to role and destination unit"
          required
        >
          {(props) => (
            <select
              {...props}
              id={props.id}
              name="userType"
              defaultValue={defaults?.userType ?? ""}
              className={selectClass}
              required
            >
              <option value="" disabled>
                Select user_type…
              </option>
              {UNIVERSITY_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </Field>
        {showPassword ? (
          <Field
            label="Password"
            error={state.fieldErrors?.password}
            hint="Stored hashed in authentic.pass"
            required
          >
            {(props) => <Input {...props} name="password" type="password" />}
          </Field>
        ) : null}
        {mapped ? (
          <p className="text-muted-foreground text-xs">
            Maps to {mapped.label}
            {mapped.officeName ? ` @ ${mapped.officeName}` : ""} (
            {mapped.role})
          </p>
        ) : null}
      </FieldGroup>
      <FieldGroup title="Optional display">
        <Field label="Full name" error={state.fieldErrors?.fullName}>
          {(props) => (
            <Input {...props} name="fullName" defaultValue={defaults?.fullName} />
          )}
        </Field>
        <Field
          label="Email"
          error={state.fieldErrors?.email}
          hint="Defaults to a synthetic @pgcollege.ui.edu.ng address"
        >
          {(props) => (
            <Input
              {...props}
              name="email"
              type="email"
              defaultValue={defaults?.email}
            />
          )}
        </Field>
      </FieldGroup>
      <SubmitButton pendingLabel="Saving…">{submitLabel}</SubmitButton>
    </form>
  );
}
