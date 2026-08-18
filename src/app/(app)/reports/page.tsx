import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SectionCard } from "@/components/ui/section-card";
import { redirect } from "next/navigation";

import { requireRegisterPage } from "@/lib/auth/guards";
import { isDepartmentStaff } from "@/lib/auth/permissions";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Reports",
};

const PERIODS = [
  { value: "daily", label: "Daily (today)" },
  { value: "weekly", label: "Weekly (last 7 days)" },
  { value: "monthly", label: "Monthly (last 30 days)" },
  { value: "yearly", label: "Yearly (last 12 months)" },
  { value: "custom", label: "Custom date range" },
] as const;

const selectClass = cn(
  "border-input bg-background h-9 w-full rounded-md border px-3 text-sm",
);

export default async function ReportsPage() {
  const user = await requireRegisterPage("/reports");
  if (isDepartmentStaff(user)) redirect("/dashboard");

  return (
    <>
      <PageHeader
        title="Reports"
        description="Generate register extracts for daily, weekly, monthly or yearly returns."
        breadcrumbs={[
          { label: "Overview", href: "/dashboard" },
          { label: "Reports" },
        ]}
      />

      <PageBody>
        <SectionCard title="Generate report">
          <form action="/reports/preview" method="get" className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="period">Period</Label>
                <select id="period" name="period" defaultValue="monthly" className={selectClass}>
                  {PERIODS.map((period) => (
                    <option key={period.value} value={period.value}>
                      {period.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="format">Format</Label>
                <select id="format" name="format" defaultValue="xlsx" className={selectClass}>
                  <option value="xlsx">Excel (.xlsx)</option>
                  <option value="pdf">Print / PDF</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="from">From (custom only)</Label>
                <Input id="from" name="from" type="date" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="to">To (custom only)</Label>
                <Input id="to" name="to" type="date" />
              </div>
            </div>
            <Button type="submit">Generate report</Button>
          </form>
        </SectionCard>
      </PageBody>
    </>
  );
}
