import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CorrespondenceDetailView } from "@/components/correspondence/detail-view";
import { requireRegisterPage } from "@/lib/auth/guards";
import {
  canCreateCorrespondence,
  isDepartmentStaff,
} from "@/lib/auth/permissions";
import { getCorrespondenceDetail } from "@/server/queries/correspondence";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const user = await requireRegisterPage();
  const { id } = await params;
  const record = await getCorrespondenceDetail(id, user);
  if (!record) return { title: "Correspondence not found" };
  return {
    title: record.referenceNumber,
    description: record.subject,
  };
}

export default async function CorrespondenceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRegisterPage();
  const { id } = await params;
  const record = await getCorrespondenceDetail(id, user);
  if (!record) notFound();

  return (
    <CorrespondenceDetailView
      record={record}
      canEdit={canCreateCorrespondence(user)}
      isUnitStaff={isDepartmentStaff(user)}
    />
  );
}
