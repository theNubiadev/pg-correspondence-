import type { Metadata } from "next";
import Link from "next/link";

import { DestinationOfficeManager } from "@/components/admin/destination-office-manager";
import { SettingsForm, SettingsNav } from "@/components/admin/settings-form";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { requireAdminPage } from "@/lib/auth/guards";
import { settingsService } from "@/server/services/settingsService";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  await requireAdminPage("/settings");
  const [settings, offices] = await Promise.all([
    settingsService.getSettings(),
    settingsService.listOffices(),
  ]);

  return (
    <>
      <PageHeader
        title="Settings"
        description="Organisation branding, reference prefix and destination offices."
        breadcrumbs={[
          { label: "Overview", href: "/dashboard" },
          { label: "Settings" },
        ]}
      >
        <SettingsNav active="app" />
      </PageHeader>

      <PageBody className="space-y-6">
        <SettingsForm values={settings} canEdit />
        <DestinationOfficeManager offices={offices} />
        <p className="text-muted-foreground text-sm">
          To change your password, go to{" "}
          <Link href="/settings/profile" className="text-primary hover:underline">
            My profile
          </Link>
          .
        </p>
      </PageBody>
    </>
  );
}
