import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { DispatchForm } from "@/components/correspondence/dispatch-form";
import { StatusBadge } from "@/components/correspondence/status-badge";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { requireRegisterPage } from "@/lib/auth/guards";
import { canCreateCorrespondence } from "@/lib/auth/permissions";
import { getCorrespondenceDetail } from "@/server/queries/correspondence";
import { getActiveOffices } from "@/server/queries/dashboard";

export const metadata: Metadata = {
  title: "Dispatch correspondence",
  description: "Route a letter to a destination unit.",
};

export default async function DispatchCorrespondencePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRegisterPage(`/correspondence/${id}/dispatch`);
  if (!canCreateCorrespondence(user)) {
    redirect("/forbidden");
  }

  const [record, offices] = await Promise.all([
    getCorrespondenceDetail(id, user),
    getActiveOffices(),
  ]);

  if (!record) notFound();

  if (record.status === "CLOSED") {
    redirect(`/correspondence/${id}`);
  }
  if (record.status === "DISPATCHED" && record.destinationOfficeId) {
    redirect(`/correspondence/${id}`);
  }

  return (
    <>
      <PageHeader
        title="Dispatch / routing"
        description="Set the destination unit and the date the letter leaves the Provost Office, then mark it Dispatched."
        breadcrumbs={[
          { label: "Overview", href: "/dashboard" },
          { label: "Register", href: "/correspondence" },
          { label: record.referenceNumber, href: `/correspondence/${id}` },
          { label: "Dispatch" },
        ]}
        meta={<StatusBadge status={record.status} />}
      />
      <PageBody>
        <div className="mx-auto mb-4 max-w-xl space-y-1">
          <p className="font-mono text-sm font-semibold">
            {record.referenceNumber}
          </p>
          <p className="text-muted-foreground text-sm">{record.studentName}</p>
          <p className="text-sm">{record.subject}</p>
        </div>
        <DispatchForm
          correspondenceId={record.id}
          dateReceived={record.dateReceived}
          offices={offices}
          defaultDestinationOfficeId={record.destinationOfficeId}
          defaultDateLeaving={record.dateSentToOffice}
        />
      </PageBody>
    </>
  );
}
