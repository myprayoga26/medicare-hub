import { createFileRoute } from "@tanstack/react-router";
import { FlaskConical, Plus, Upload, FileText } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PageHeader } from "@/components/page-header";
import { useDb } from "@/hooks/use-db";
import { mutate, uid, iso } from "@/lib/mock-db";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/laboratory")({ component: LabPage });

function LabPage() {
  const labs = useDb((d) => d.labs);
  const patients = useDb((d) => d.patients);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patientId: "", testName: "CBC", result: "", status: "PENDING" as "PENDING" | "COMPLETED" });

  const save = () => {
    if (!form.patientId) { toast.error("Select patient"); return; }
    mutate((d) => d.labs.unshift({ id: uid(), recordId: uid(), patientId: form.patientId, testName: form.testName, result: form.result, status: form.status, createdAt: iso() }));
    toast.success("Lab result added"); setOpen(false);
  };
  const upload = () => {
    mutate((d) => d.s3Files.unshift({ id: uid(), key: `lab/${uid()}.pdf`, size: 320_000, type: "pdf", uploadedAt: iso(), uploadedBy: "Lab tech" }));
    toast.success("Lab file uploaded to S3");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Laboratory" description="Test results and lab reports"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={upload}><Upload className="mr-2 h-4 w-4" />Upload PDF</Button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />New result</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New lab result</DialogTitle></DialogHeader>
                <div className="grid gap-3">
                  <div className="space-y-1.5"><Label>Patient</Label>
                    <Select value={form.patientId} onValueChange={(v) => setForm({ ...form, patientId: v })}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5"><Label>Test name</Label><Input value={form.testName} onChange={(e) => setForm({ ...form, testName: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Result</Label><Input value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Status</Label>
                    <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as any })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="PENDING">Pending</SelectItem><SelectItem value="COMPLETED">Completed</SelectItem></SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Save</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {labs.map((l) => {
          const p = patients.find((x) => x.id === l.patientId);
          return (
            <Card key={l.id} className="glass transition-all hover:shadow-elegant hover:-translate-y-0.5">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10 text-info"><FlaskConical className="h-5 w-5" /></div>
                  <Badge variant={l.status === "COMPLETED" ? "default" : "secondary"}>{l.status}</Badge>
                </div>
                <p className="mt-3 font-semibold">{l.testName}</p>
                <p className="text-xs text-muted-foreground">{p?.name ?? "—"}</p>
                <p className="mt-2 text-sm">{l.result}</p>
                <div className="mt-3 flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>{format(new Date(l.createdAt), "MMM d, HH:mm")}</span>
                  <button className="flex items-center gap-1 text-primary hover:underline"><FileText className="h-3 w-3" />View report</button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
