import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CorrespondenceForm } from "@/components/correspondence/correspondence-form";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { requireRegisterPage } from "@/lib/auth/guards";
import { getCorrespondenceDetail } from "@/server/queries/correspondence";

export const metadata: Metadata = {
  title: "Edit correspondence",
};

export default async function EditCorrespondencePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRegisterPage();
  const { id } = await params;
  const record = await getCorrespondenceDetail(id, user);
  if (!record) notFound();

  return (
    <>
      <PageHeader
        title={`Edit ${record.referenceNumber}`}
        description="Update applicant details. Routing is managed when the letter is dispatched."
        breadcrumbs={[
          { label: "Register", href: "/correspondence" },
          { label: record.referenceNumber, href: `/correspondence/${id}` },
          { label: "Edit" },
        ]}
      />
      <PageBody>
        <CorrespondenceForm
          mode="edit"
          defaults={{
            id: record.id,
            studentName: record.studentName,
            matricNumber: record.matricNumber || record.staffId || "",
            faculty: record.faculty,
            department: record.department,
            subject: record.subject,
            dateReceived: record.dateReceived,
            status: record.status,
          }}
        />
      </PageBody>
    </>
  );
}
