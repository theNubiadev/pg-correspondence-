import Link from "next/link";
import { Inbox } from "lucide-react";
import type { CorrespondenceStatus } from "@prisma/client";

import { StatusBadge } from "@/components/correspondence/status-badge";
import { StatusProgress } from "@/components/correspondence/status-progress";
import { cn } from "@/lib/utils";
import { describeAge, formatDate } from "@/lib/format";

export type QueueRow = {
  id: string;
  referenceNumber: string;
  studentName: string;
  matricNumber: string;
  staffId: string | null;
  department: string;
  subject: string;
  status: CorrespondenceStatus;
  statusBeforeKiv?: CorrespondenceStatus | null;
  dateReceived: Date;
  destinationOffice: { id: string; officeName: string } | null;
};

const AGE_TONES = {
  neutral: "text-muted-foreground",
  warning: "text-warning",
  danger: "text-destructive font-semibold",
} as const;

/**
 * The working queue: open letters, oldest first — with a progress bar per row.
 */
export function QueueTable({
  rows,
  showDestination = true,
  overdueAfterDays,
}: {
  rows: QueueRow[];
  showDestination?: boolean;
  overdueAfterDays: number;
}) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
        <span className="bg-success/10 text-success flex size-10 items-center justify-center rounded-full">
          <Inbox className="size-5" aria-hidden="true" />
        </span>
        <p className="text-sm font-medium">Nothing waiting</p>
        <p className="text-muted-foreground max-w-xs text-xs leading-relaxed">
          Every letter in this queue has been closed. New arrivals will appear
          here automatically.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">
            Open correspondence, longest waiting first
          </caption>
          <thead>
            <tr className="bg-muted/40 text-muted-foreground border-b [&>th]:px-3 [&>th]:py-2 [&>th]:text-[0.6875rem] [&>th]:font-semibold [&>th]:tracking-[0.05em] [&>th]:uppercase">
              <th scope="col">Reference</th>
              <th scope="col">Applicant</th>
              {showDestination ? (
                <th scope="col" className="hidden xl:table-cell">
                  Destination
                </th>
              ) : null}
              <th scope="col" className="min-w-[12rem]">
                Progress
              </th>
              <th scope="col" className="text-right">
                Waiting
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const age = describeAge(row.dateReceived, overdueAfterDays);
              const identifier = row.matricNumber || row.staffId || row.department;

              return (
                <tr
                  key={row.id}
                  className="hover:bg-accent/40 relative border-b transition-colors last:border-0"
                >
                  <td className="px-3 py-2.5 align-middle whitespace-nowrap">
                    <Link
                      href={`/correspondence/${row.id}`}
                      className="focus-visible:ring-ring/45 rounded font-mono text-xs font-semibold focus-visible:ring-[3px] focus-visible:outline-none"
                    >
                      <span className="absolute inset-0" aria-hidden="true" />
                      {row.referenceNumber}
                    </Link>
                  </td>

                  <td className="max-w-[15rem] px-3 py-2.5 align-middle">
                    <p className="truncate text-[0.8125rem] font-medium">
                      {row.studentName}
                    </p>
                    <p className="text-muted-foreground truncate text-[0.6875rem]">
                      {identifier || "—"}
                    </p>
                  </td>

                  {showDestination ? (
                    <td className="hidden px-3 py-2.5 align-middle text-[0.8125rem] whitespace-nowrap xl:table-cell">
                      {row.destinationOffice?.officeName ?? "—"}
                    </td>
                  ) : null}

                  <td className="max-w-[20rem] px-3 py-2.5 align-middle">
                    <div className="relative z-10 space-y-1.5">
                      <StatusBadge status={row.status} size="sm" />
                      <StatusProgress
                        status={row.status}
                        statusBeforeKiv={row.statusBeforeKiv}
                        subject={row.subject}
                        compact
                      />
                    </div>
                  </td>

                  <td className="px-3 py-2.5 text-right align-middle whitespace-nowrap">
                    <span
                      className={cn("tabular text-xs", AGE_TONES[age.tone])}
                      title={`${age.longLabel} — received ${formatDate(row.dateReceived)}`}
                    >
                      {age.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="divide-y sm:hidden">
        {rows.map((row) => {
          const age = describeAge(row.dateReceived, overdueAfterDays);

          return (
            <li key={row.id}>
              <Link
                href={`/correspondence/${row.id}`}
                className="hover:bg-accent/40 block space-y-2 px-4 py-3 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold">
                    {row.referenceNumber}
                  </span>
                  <span className={cn("tabular text-xs", AGE_TONES[age.tone])}>
                    {age.label}
                  </span>
                </div>
                <p className="text-sm font-medium">{row.studentName}</p>
                <StatusProgress
                  status={row.status}
                  statusBeforeKiv={row.statusBeforeKiv}
                  subject={row.subject}
                  compact
                />
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <StatusBadge status={row.status} size="sm" />
                  <span className="text-muted-foreground text-[0.6875rem]">
                    {row.destinationOffice?.officeName ?? "Not routed"}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
