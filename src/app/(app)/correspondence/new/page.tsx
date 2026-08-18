import type { Metadata } from "next";

import { CorrespondenceForm } from "@/components/correspondence/correspondence-form";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { requireRegisterPage } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Log correspondence",
  description: "Record a new letter in the register.",
};

export default async function NewCorrespondencePage() {
  await requireRegisterPage("/correspondence/new");

  return (
    <>
      <PageHeader
        title="Log correspondence"
        description="Record the applicant and date received. Routing is added when the letter is dispatched."
        breadcrumbs={[
          { label: "Overview", href: "/dashboard" },
          { label: "Register", href: "/correspondence" },
          { label: "New" },
        ]}
      />
      <PageBody>
        <CorrespondenceForm mode="create" />
      </PageBody>
    </>
  );
}
