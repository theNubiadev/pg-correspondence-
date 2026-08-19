import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { RegisterSearch } from "@/components/dashboard/register-search";
import { QueueTable } from "@/components/dashboard/queue-table";
import {
  OfficeBreakdown,
  StatusBreakdown,
} from "@/components/dashboard/breakdown-list";
import { ActivityRail } from "@/components/dashboard/activity-rail";
import { requireRegisterPage } from "@/lib/auth/guards";
import {
  canCreateCorrespondence,
  dashboardOfficeId,
  isDepartmentStaff,
} from "@/lib/auth/permissions";
import { ORG_SHORT_NAME } from "@/lib/constants";
import { formatNumber, formatTime } from "@/lib/format";
import {
  getActionQueue,
  getDashboardSummary,
  getDestinationOfficeBreakdown,
  getRecentStatusUpdates,
  getStatusBreakdown,
} from "@/server/queries/dashboard";
import { notificationService } from "@/server/services/notificationService";

export const metadata: Metadata = {
  title: "Overview",
  description: "What is waiting, what is late, and what moved today.",
};

export default async function DashboardPage() {
  const user = await requireRegisterPage("/dashboard");
  const isDept = isDepartmentStaff(user);
  // Department staff are always scoped; Provost/admin see the whole register.
  const officeId = dashboardOfficeId(user);
  const canCreate = canCreateCorrespondence(user);

  // Unit dashboards also evaluate unattended reminders (24h debounce).
  if (isDept && officeId) {
    await notificationService.sweepUnattendedReminders(officeId);
  }

  const [summary, statuses, byOffice, queue, activity] = await Promise.all([
    getDashboardSummary(officeId),
    getStatusBreakdown(officeId),
    getDestinationOfficeBreakdown(officeId),
    getActionQueue(12, officeId),
    getRecentStatusUpdates(6, officeId),
  ]);

  const scopeName = isDept
    ? (user.destinationOfficeName ?? "Your unit")
    : "Provost's Office";

  const viewCounts = {
    awaiting: summary.awaitingAction,
    "in-progress": summary.inProgress,
    kiv: summary.kiv,
    overdue: summary.overdue,
    today: summary.incomingToday,
    completed: summary.completed,
    closed: summary.closed,
  };

  return (
    <>
      <PageHeader
        dense
        eyebrow={isDept ? ORG_SHORT_NAME : "Registry counter"}
        title={scopeName}
        description={
          isDept
            ? "Unit dashboard — letters the Provost Office directed to you."
            : "Log incoming letters, advance status, then dispatch to a unit."
        }
        meta={
          <>
            <MetaFigure
              value={summary.open}
              label="open"
              token="--status-assigned"
            />
            <MetaFigure
              value={summary.overdue}
              label="overdue"
              token="--destructive"
              muted={summary.overdue === 0}
            />
            <span className="hidden sm:inline">
              Updated {formatTime(new Date())}
            </span>
          </>
        }
        actions={
          canCreate ? (
            <Button asChild size="sm" className="gap-1.5">
              <Link href="/correspondence/new">
                <PlusCircle className="size-4" />
                Log correspondence
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link href="/correspondence">Open my queue</Link>
            </Button>
          )
        }
      />

      <PageBody className="space-y-4">
        <RegisterSearch
          counts={viewCounts}
          total={summary.total}
          placeholder={
            isDept
              ? "Search your queue by reference, name, matric number or subject…"
              : "Search by reference (PROV/2026/000123), name, matric number or subject…"
          }
        />

        <section aria-label="Register position">
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard
              label="Awaiting action"
              value={summary.awaitingAction}
              delta={
                summary.incomingToday > 0
                  ? `${summary.incomingToday} arrived today`
                  : "none arrived today"
              }
              icon="Inbox"
              tone="warning"
              emphasis={summary.awaitingAction > 0}
              href="/correspondence?view=awaiting"
            />
            <StatCard
              label="Treated"
              value={summary.inProgress}
              delta="ready to dispatch"
              icon="Clock"
              tone="primary"
              href="/correspondence?view=in-progress"
            />
            <StatCard
              label="Keep in view"
              value={summary.kiv}
              delta="parked for later review"
              icon="Eye"
              tone="neutral"
              emphasis={summary.kiv > 0}
              href="/correspondence?view=kiv"
            />
            <StatCard
              label="Overdue"
              value={summary.overdue}
              delta={`open past ${summary.overdueAfterDays} days`}
              icon="TriangleAlert"
              tone="danger"
              emphasis={summary.overdue > 0}
              href="/correspondence?view=overdue"
            />
            <StatCard
              label="Received today"
              value={summary.incomingToday}
              delta="logged since midnight"
              icon="FilePlus2"
              tone="neutral"
              href="/correspondence?view=today"
            />
            <StatCard
              label="Dispatched today"
              value={summary.completedToday}
              delta={`${formatNumber(summary.completed)} all time`}
              icon="CheckCheck"
              tone="success"
              href="/correspondence?view=completed"
            />
          </div>
        </section>

        <div className="grid items-start gap-4 xl:grid-cols-3">
          <SectionCard
            className="xl:col-span-2"
            title={isDept ? "Your queue" : "Action queue"}
            description="Open letters, longest waiting first."
            action={{ label: "Open full register", href: "/correspondence" }}
            bodyClassName="p-0"
          >
            <QueueTable
              rows={queue}
              showDestination={!isDept}
              overdueAfterDays={summary.overdueAfterDays}
            />
          </SectionCard>

          <div className="space-y-4">
            <SectionCard
              title="Latest updates"
              description="Most recent movement on the register."
            >
              <ActivityRail items={activity} />
            </SectionCard>

            <SectionCard
              title="By status"
              description={
                isDept
                  ? "Stage of every letter routed to you."
                  : "Stage of every letter on the register."
              }
            >
              <StatusBreakdown data={statuses} />
            </SectionCard>

            {isDept ? null : (
              <SectionCard
                title="By destination unit"
                description="Where letters are being routed."
                action={{ label: "Reports", href: "/reports" }}
              >
                <OfficeBreakdown data={byOffice} />
              </SectionCard>
            )}
          </div>
        </div>
      </PageBody>
    </>
  );
}

/** A coloured figure in the header band, e.g. "12 open". */
function MetaFigure({
  value,
  label,
  token,
  muted = false,
}: {
  value: number;
  label: string;
  token: string;
  muted?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full"
        style={{
          backgroundColor: muted ? "var(--muted-foreground)" : `var(${token})`,
          opacity: muted ? 0.45 : 1,
        }}
      />
      <span className="text-foreground tabular font-semibold">
        {formatNumber(value)}
      </span>
      {label}
    </span>
  );
}
