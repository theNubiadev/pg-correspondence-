"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Pencil, Play, Send } from "lucide-react";
import type { CorrespondenceStatus } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { StatusBadge } from "@/components/correspondence/status-badge";
import { StatusProgress } from "@/components/correspondence/status-progress";
import {
  canEnterKiv,
  CORRESPONDENCE_STATUSES,
  nextStatus,
  STATUS_META,
} from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/format";
import {
  advanceStatusAction,
  parkAsKivAction,
  resumeFromKivAction,
  updateStatusAction,
} from "@/server/actions/correspondence";
import { idleState } from "@/server/actions/types";

type CorrespondenceDetail = {
  id: string;
  referenceNumber: string;
  studentName: string;
  matricNumber: string;
  faculty: string;
  department: string;
  staffId: string | null;
  phoneNumber: string;
  subject: string;
  remarks: string | null;
  dateReceived: Date;
  dateSentToOffice: Date | null;
  dateClosed: Date | null;
  status: CorrespondenceStatus;
  statusBeforeKiv: CorrespondenceStatus | null;
  createdAt: Date;
  updatedAt: Date;
  destinationOffice: { id: string; officeName: string } | null;
  createdBy: { id: string; fullName: string };
};

export function CorrespondenceDetailView({
  record,
  canEdit,
  isUnitStaff = false,
}: {
  record: CorrespondenceDetail;
  canEdit: boolean;
  isUnitStaff?: boolean;
}) {
  const [advanceState, advanceAction] = useActionState(
    advanceStatusAction,
    idleState,
  );
  const [statusState, statusAction] = useActionState(
    updateStatusAction,
    idleState,
  );
  const [kivState, kivAction] = useActionState(parkAsKivAction, idleState);
  const [resumeState, resumeAction] = useActionState(
    resumeFromKivAction,
    idleState,
  );

  const isKiv = record.status === "KIV";
  const upcoming = isKiv ? null : nextStatus(record.status);
  const identifier = record.matricNumber || record.staffId || null;
  const resumeLabel =
    record.statusBeforeKiv && record.statusBeforeKiv !== "KIV"
      ? STATUS_META[record.statusBeforeKiv].label
      : STATUS_META.RECEIVED.label;

  return (
    <>
      <div className="border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-4 px-4 py-6 sm:px-6">
          <div className="space-y-2">
            <p className="text-muted-foreground text-sm">
              Correspondence register · Applicant
            </p>
            <h1 className="font-mono text-2xl font-semibold tracking-tight">
              {record.referenceNumber}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed">{record.subject}</p>
            <StatusBadge status={record.status} />
          </div>
          {canEdit ? (
            <Button asChild variant="outline" className="gap-2">
              <Link href={`/correspondence/${record.id}/edit`}>
                <Pencil className="size-4" />
                Edit
              </Link>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <section className="surface space-y-4 p-5">
          <h2 className="text-sm font-semibold">Progress</h2>
          <StatusProgress
            status={record.status}
            statusBeforeKiv={record.statusBeforeKiv}
            subject={record.subject}
          />
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <section className="surface space-y-4 p-5">
            <h2 className="text-sm font-semibold">Applicant</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <DetailField label="Applicant name" value={record.studentName} />
              <DetailField label="ID / reference" value={identifier} />
              <DetailField label="Faculty" value={record.faculty} />
              <DetailField label="Department" value={record.department} />
              <DetailField
                label="Date received"
                value={formatDate(record.dateReceived)}
              />
            </dl>

            <h2 className="pt-2 text-sm font-semibold">Routing</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <DetailField
                label="Destination unit"
                value={
                  record.destinationOffice?.officeName ?? "Not dispatched yet"
                }
              />
              <DetailField
                label="Date leaving the office"
                value={
                  record.dateSentToOffice
                    ? formatDate(record.dateSentToOffice)
                    : "Not dispatched yet"
                }
              />
              <DetailField
                label="Date closed"
                value={
                  record.dateClosed ? formatDate(record.dateClosed) : "—"
                }
              />
              <DetailField label="Logged by" value={record.createdBy.fullName} />
              {record.remarks ? (
                <div className="sm:col-span-2">
                  <DetailField label="Remarks" value={record.remarks} />
                </div>
              ) : null}
            </dl>
          </section>

          <section className="surface space-y-4 p-5">
            <h2 className="text-sm font-semibold">Update status</h2>
            <p className="text-muted-foreground text-xs leading-relaxed">
              {isUnitStaff
                ? "Update the letter after it has been dispatched to your unit."
                : "Advance one stage at a time, park as Keep in view when waiting, or set status directly."}
            </p>

            {isKiv ? (
              <form action={resumeAction} className="space-y-2">
                <input type="hidden" name="id" value={record.id} />
                <FormMessage state={resumeState} />
                <SubmitButton
                  className="w-full"
                  pendingLabel="Resuming…"
                  icon={<Play className="size-4" aria-hidden="true" />}
                >
                  Resume to {resumeLabel}
                </SubmitButton>
              </form>
            ) : null}

            {upcoming && !isUnitStaff ? (
              <div className="space-y-3">
                {upcoming === "DISPATCHED" ? (
                  <Button asChild className="w-full gap-2">
                    <Link href={`/correspondence/${record.id}/dispatch`}>
                      <Send className="size-4" />
                      Continue to dispatch / routing
                    </Link>
                  </Button>
                ) : (
                  <form action={advanceAction}>
                    <input type="hidden" name="id" value={record.id} />
                    <FormMessage state={advanceState} />
                    <SubmitButton
                      className="w-full"
                      pendingLabel="Updating…"
                      icon={<ArrowRight className="size-4" aria-hidden="true" />}
                    >
                      Advance to {STATUS_META[upcoming].label}
                    </SubmitButton>
                  </form>
                )}
              </div>
            ) : null}

            {canEnterKiv(record.status) && !isUnitStaff ? (
              <form action={kivAction} className="space-y-2">
                <input type="hidden" name="id" value={record.id} />
                <FormMessage state={kivState} />
                <SubmitButton
                  variant="outline"
                  className="w-full"
                  pendingLabel="Parking…"
                  icon={<Bookmark className="size-4" aria-hidden="true" />}
                >
                  Keep in view
                </SubmitButton>
              </form>
            ) : null}

            <form action={statusAction} className="space-y-4 border-t pt-4">
              <input type="hidden" name="id" value={record.id} />
              <FormMessage state={statusState} />
              <label className="text-muted-foreground text-xs font-medium">
                Or set status directly
              </label>
              <select
                name="status"
                defaultValue={record.status}
                className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
              >
                {CORRESPONDENCE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_META[status].label}
                  </option>
                ))}
              </select>
              <SubmitButton pendingLabel="Updating…">Update status</SubmitButton>
            </form>

            <p className="text-muted-foreground text-xs">
              Last updated {formatDateTime(record.updatedAt)}
            </p>
          </section>
        </div>
      </div>
    </>
  );
}

function DetailField({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div>
      <dt className="text-muted-foreground text-xs font-medium">{label}</dt>
      <dd className="mt-0.5">{value || "—"}</dd>
    </div>
  );
}
