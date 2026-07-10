import { createFileRoute } from "@tanstack/react-router";
import { FileDown, FileSpreadsheet, FileText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { useDb } from "@/hooks/use-db";
import { toast } from "sonner";
import type { DB } from "@/lib/mock-db";

export const Route = createFileRoute("/_app/reports")({ component: ReportsPage });

function toCsv<T extends Record<string, any>>(rows: T[]) {
  if (!rows.length) return "";
  const keys = Object.keys(rows[0]);
  const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
}
function download(name: string, content: string, mime = "text/csv") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

const reports: { key: keyof DB; label: string; description: string }[] = [
  { key: "patients", label: "Patient Report", description: "All registered patients with demographics." },
  { key: "records", label: "Medical Record Report", description: "Visits, diagnoses and SOAP notes." },
  { key: "appointments", label: "Appointment Report", description: "Scheduled, completed and cancelled bookings." },
  { key: "invoices", label: "Billing Report", description: "Invoices with payment status." },
  { key: "labs", label: "Laboratory Report", description: "Lab test results and statuses." },
];

function ReportsPage() {
  const state = useDb((d) => d);

  const exportCsv = (k: keyof DB, label: string) => {
    const csv = toCsv(state[k] as any[]);
    download(`${label.toLowerCase().replace(/\s+/g, "-")}.csv`, csv);
    toast.success(`${label} exported (CSV)`);
  };
  const exportJson = (k: keyof DB, label: string) => {
    download(`${label.toLowerCase().replace(/\s+/g, "-")}.json`, JSON.stringify(state[k], null, 2), "application/json");
    toast.success(`${label} exported (JSON)`);
  };
  const exportPdf = (label: string) => toast.info(`PDF export queued for ${label} (server-side pdfkit in production)`);

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Export hospital data as CSV, Excel-compatible or PDF" />

      <div className="grid gap-4 md:grid-cols-2">
        {reports.map((r) => {
          const count = (state[r.key] as any[]).length;
          return (
            <Card key={r.key} className="glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><FileDown className="h-5 w-5 text-primary" />{r.label}</CardTitle>
                <CardDescription>{r.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">{count} row{count === 1 ? "" : "s"} available</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => exportCsv(r.key, r.label)}><FileSpreadsheet className="mr-1.5 h-3.5 w-3.5" />CSV</Button>
                  <Button size="sm" variant="outline" onClick={() => exportJson(r.key, r.label)}><FileText className="mr-1.5 h-3.5 w-3.5" />JSON</Button>
                  <Button size="sm" onClick={() => exportPdf(r.label)}><FileDown className="mr-1.5 h-3.5 w-3.5" />PDF</Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
