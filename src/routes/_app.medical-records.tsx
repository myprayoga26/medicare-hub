import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { FileHeart, Plus, Paperclip, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PageHeader } from "@/components/page-header";
import { useDb } from "@/hooks/use-db";
import { mutate, uid, iso, type MedicalRecord } from "@/lib/mock-db";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/medical-records")({ component: RecordsPage });

const empty: Omit<MedicalRecord, "id" | "visitDate"> = {
  patientId: "", doctorId: "",
  symptoms: "", diagnosis: "",
  soap: { s: "", o: "", a: "", p: "" },
  treatment: "", notes: "",
};

function RecordsPage() {
  const records = useDb((d) => d.records);
  const patients = useDb((d) => d.patients);
  const doctors = useDb((d) => d.doctors);
  const prescriptions = useDb((d) => d.prescriptions);
  const s3Files = useDb((d) => d.s3Files);
  const [selectedId, setSelectedId] = useState<string | null>(records[0]?.id ?? null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);

  const sorted = useMemo(() => [...records].sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime()), [records]);
  const selected = sorted.find((r) => r.id === selectedId) ?? sorted[0];
  const rxs = prescriptions.filter((p) => p.recordId === selected?.id);
  const attachments = s3Files.slice(0, 3);

  const create = () => {
    if (!form.patientId || !form.doctorId) { toast.error("Select patient & doctor"); return; }
    const id = uid();
    mutate((d) => d.records.unshift({ id, visitDate: iso(), ...form }));
    toast.success("Record created"); setSelectedId(id); setForm(empty); setOpen(false);
  };

  const addAttachment = () => {
    const fake = { id: uid(), key: `records/${uid()}.pdf`, size: 250_000 + Math.floor(Math.random() * 500_000), type: "pdf", uploadedAt: iso(), uploadedBy: "You" };
    mutate((d) => d.s3Files.unshift(fake));
    toast.success("Uploaded to AWS S3 (mock)");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Medical Records" description="SOAP notes, diagnoses, prescriptions and attachments"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />New record</Button></DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader><DialogTitle>New medical record</DialogTitle></DialogHeader>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5"><Label>Patient</Label>
                  <Select value={form.patientId} onValueChange={(v) => setForm({ ...form, patientId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>Doctor</Label>
                  <Select value={form.doctorId} onValueChange={(v) => setForm({ ...form, doctorId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>{doctors.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-1.5"><Label>Symptoms</Label><Input value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} /></div>
                <div className="col-span-2 space-y-1.5"><Label>Diagnosis</Label><Input value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>S — Subjective</Label><Textarea rows={2} value={form.soap.s} onChange={(e) => setForm({ ...form, soap: { ...form.soap, s: e.target.value } })} /></div>
                <div className="space-y-1.5"><Label>O — Objective</Label><Textarea rows={2} value={form.soap.o} onChange={(e) => setForm({ ...form, soap: { ...form.soap, o: e.target.value } })} /></div>
                <div className="space-y-1.5"><Label>A — Assessment</Label><Textarea rows={2} value={form.soap.a} onChange={(e) => setForm({ ...form, soap: { ...form.soap, a: e.target.value } })} /></div>
                <div className="space-y-1.5"><Label>P — Plan</Label><Textarea rows={2} value={form.soap.p} onChange={(e) => setForm({ ...form, soap: { ...form.soap, p: e.target.value } })} /></div>
                <div className="col-span-2 space-y-1.5"><Label>Treatment</Label><Textarea rows={2} value={form.treatment} onChange={(e) => setForm({ ...form, treatment: e.target.value })} /></div>
                <div className="col-span-2 space-y-1.5"><Label>Doctor's notes</Label><Textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
              </div>
              <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={create}>Save record</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="glass h-fit lg:sticky lg:top-16">
          <CardHeader className="pb-2"><CardTitle className="text-sm">Records ({sorted.length})</CardTitle></CardHeader>
          <CardContent className="max-h-[60vh] overflow-auto p-0">
            <ul className="divide-y divide-border">
              {sorted.map((r) => {
                const p = patients.find((x) => x.id === r.patientId);
                const active = r.id === selected?.id;
                return (
                  <li key={r.id}>
                    <button onClick={() => setSelectedId(r.id)} className={`w-full px-4 py-3 text-left transition-colors ${active ? "bg-primary/10" : "hover:bg-muted/50"}`}>
                      <p className="text-sm font-medium truncate">{p?.name ?? "—"}</p>
                      <p className="text-xs text-muted-foreground truncate">{r.diagnosis}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{format(new Date(r.visitDate), "MMM d, yyyy")}</p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        {selected ? (
          <motion.div key={selected.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Card className="glass">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2"><FileHeart className="h-5 w-5 text-primary" />{patients.find((p) => p.id === selected.patientId)?.name ?? "—"}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">{doctors.find((d) => d.id === selected.doctorId)?.name} · {format(new Date(selected.visitDate), "PPpp")}</p>
                  </div>
                  <Badge variant="secondary">{selected.diagnosis}</Badge>
                </div>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <Section title="Symptoms" body={selected.symptoms} />
                <Section title="Treatment" body={selected.treatment} />
                <Section title="S — Subjective" body={selected.soap.s} />
                <Section title="O — Objective" body={selected.soap.o} />
                <Section title="A — Assessment" body={selected.soap.a} />
                <Section title="P — Plan" body={selected.soap.p} />
                <div className="md:col-span-2"><Section title="Doctor's notes" body={selected.notes} /></div>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="glass">
                <CardHeader><CardTitle className="text-base">Prescriptions</CardTitle></CardHeader>
                <CardContent>
                  {rxs.length === 0 ? <p className="text-xs text-muted-foreground">No prescriptions.</p> : (
                    <ul className="divide-y divide-border">
                      {rxs.map((r) => (
                        <li key={r.id} className="flex items-center justify-between py-2">
                          <div><p className="text-sm font-medium">{r.medicine}</p><p className="text-xs text-muted-foreground">{r.dosage} · {r.frequency} · {r.duration}</p></div>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>

              <Card className="glass">
                <CardHeader className="flex-row items-center justify-between">
                  <CardTitle className="text-base">Attachments</CardTitle>
                  <Button size="sm" variant="outline" onClick={addAttachment}><Paperclip className="mr-1.5 h-3.5 w-3.5" />Upload to S3</Button>
                </CardHeader>
                <CardContent>
                  <ul className="divide-y divide-border">
                    {attachments.map((f) => (
                      <li key={f.id} className="flex items-center justify-between py-2">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-[10px] font-bold uppercase">{f.type}</div>
                          <div><p className="text-xs font-medium">{f.key.split("/").pop()}</p><p className="text-[10px] text-muted-foreground">{(f.size / 1024).toFixed(0)} KB</p></div>
                        </div>
                        <Button size="icon" variant="ghost"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        ) : (
          <Card className="glass"><CardContent className="p-12 text-center text-sm text-muted-foreground">Select or create a record.</CardContent></Card>
        )}
      </div>
    </div>
  );
}

function Section({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{title}</p>
      <p className="mt-1 text-sm leading-relaxed">{body || <span className="text-muted-foreground italic">Not documented</span>}</p>
    </div>
  );
}
