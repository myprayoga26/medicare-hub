import { createFileRoute } from "@tanstack/react-router";
import { Receipt, CheckCircle2, Clock, AlertCircle, Plus } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PageHeader } from "@/components/page-header";
import { useDb } from "@/hooks/use-db";
import { mutate, uid, iso, type Invoice } from "@/lib/mock-db";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/billing")({ component: BillingPage });

function BillingPage() {
  const invoices = useDb((d) => d.invoices);
  const patients = useDb((d) => d.patients);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patientId: "", amount: 0, description: "Consultation" });

  const paid = invoices.filter((i) => i.status === "PAID").reduce((s, i) => s + i.amount, 0);
  const pending = invoices.filter((i) => i.status === "PENDING").reduce((s, i) => s + i.amount, 0);
  const overdue = invoices.filter((i) => i.status === "OVERDUE").reduce((s, i) => s + i.amount, 0);

  const save = () => {
    if (!form.patientId || form.amount <= 0) { toast.error("Fill fields"); return; }
    mutate((d) => d.invoices.unshift({
      id: uid(), patientId: form.patientId, amount: form.amount, status: "PENDING", issuedAt: iso(),
      items: [{ description: form.description, amount: form.amount }],
    }));
    toast.success("Invoice created"); setOpen(false);
    setForm({ patientId: "", amount: 0, description: "Consultation" });
  };
  const setStatus = (id: string, status: Invoice["status"]) => mutate((d) => { const inv = d.invoices.find((x) => x.id === id); if (inv) inv.status = status; });

  return (
    <div className="space-y-6">
      <PageHeader title="Billing" description="Invoices and payments"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />New invoice</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create invoice</DialogTitle></DialogHeader>
              <div className="grid gap-3">
                <div className="space-y-1.5"><Label>Patient</Label>
                  <Select value={form.patientId} onValueChange={(v) => setForm({ ...form, patientId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Amount ($)</Label><Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: +e.target.value })} /></div>
              </div>
              <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Issue</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass"><CardContent className="p-5 flex items-start justify-between"><div><p className="text-xs uppercase tracking-widest text-muted-foreground">Paid</p><p className="text-3xl font-bold mt-1">${paid.toLocaleString()}</p></div><CheckCircle2 className="h-8 w-8 text-success" /></CardContent></Card>
        <Card className="glass"><CardContent className="p-5 flex items-start justify-between"><div><p className="text-xs uppercase tracking-widest text-muted-foreground">Pending</p><p className="text-3xl font-bold mt-1">${pending.toLocaleString()}</p></div><Clock className="h-8 w-8 text-warning" /></CardContent></Card>
        <Card className="glass"><CardContent className="p-5 flex items-start justify-between"><div><p className="text-xs uppercase tracking-widest text-muted-foreground">Overdue</p><p className="text-3xl font-bold mt-1">${overdue.toLocaleString()}</p></div><AlertCircle className="h-8 w-8 text-destructive" /></CardContent></Card>
      </div>

      <Card className="glass">
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-4 py-3">Invoice</th><th className="px-4 py-3">Patient</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Issued</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody>
              {invoices.map((i) => {
                const p = patients.find((x) => x.id === i.patientId);
                return (
                  <tr key={i.id} className="border-t border-border hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2"><Receipt className="h-4 w-4 text-muted-foreground" /><span className="font-mono text-xs">INV-{i.id.slice(0, 6).toUpperCase()}</span></div>
                    </td>
                    <td className="px-4 py-3">{p?.name ?? "—"}</td>
                    <td className="px-4 py-3 font-semibold">${i.amount.toLocaleString()}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{format(new Date(i.issuedAt), "MMM d, yyyy")}</td>
                    <td className="px-4 py-3">
                      <Select value={i.status} onValueChange={(v) => setStatus(i.id, v as Invoice["status"])}>
                        <SelectTrigger className="h-7 w-32 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="PAID">Paid</SelectItem><SelectItem value="PENDING">Pending</SelectItem><SelectItem value="OVERDUE">Overdue</SelectItem></SelectContent>
                      </Select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
