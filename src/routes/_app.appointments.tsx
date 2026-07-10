import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { CalendarDays, Plus } from "lucide-react";
import { useMemo, useState } from "react";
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
import { mutate, uid, iso, type Appointment } from "@/lib/mock-db";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/appointments")({ component: AppointmentsPage });

const statuses = ["SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"] as const;
const empty = { patientId: "", doctorId: "", date: new Date().toISOString().slice(0, 16), reason: "", status: "SCHEDULED" as Appointment["status"] };

function AppointmentsPage() {
  const patients = useDb((d) => d.patients);
  const doctors = useDb((d) => d.doctors);
  const appointments = useDb((d) => d.appointments);
  const [statusF, setStatusF] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);

  const filtered = useMemo(() => {
    return [...appointments]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .filter((a) => statusF === "all" || a.status === statusF);
  }, [appointments, statusF]);

  const groups = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    filtered.forEach((a) => {
      const k = format(new Date(a.date), "yyyy-MM-dd");
      const arr = map.get(k) ?? [];
      arr.push(a); map.set(k, arr);
    });
    return Array.from(map.entries()).slice(0, 10);
  }, [filtered]);

  const save = () => {
    if (!form.patientId || !form.doctorId) { toast.error("Select patient & doctor"); return; }
    mutate((d) => d.appointments.unshift({ id: uid(), ...form, date: iso(new Date(form.date)) }));
    toast.success("Appointment booked");
    setForm(empty); setOpen(false);
  };

  const updateStatus = (id: string, s: Appointment["status"]) => {
    mutate((d) => { const a = d.appointments.find((x) => x.id === id); if (a) a.status = s; });
    toast.success("Status updated");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Appointments" description={`${appointments.length} bookings · calendar view`}
        actions={
          <div className="flex gap-2">
            <Select value={statusF} onValueChange={setStatusF}>
              <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All statuses</SelectItem>{statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Book</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New appointment</DialogTitle></DialogHeader>
                <div className="grid gap-3">
                  <div className="space-y-1.5"><Label>Patient</Label>
                    <Select value={form.patientId} onValueChange={(v) => setForm({ ...form, patientId: v })}>
                      <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                      <SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5"><Label>Doctor</Label>
                    <Select value={form.doctorId} onValueChange={(v) => setForm({ ...form, doctorId: v })}>
                      <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                      <SelectContent>{doctors.map((d) => <SelectItem key={d.id} value={d.id}>{d.name} — {d.department}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5"><Label>Date & time</Label><Input type="datetime-local" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Reason</Label><Input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Consultation, follow-up…" /></div>
                </div>
                <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Book</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <div className="space-y-4">
        {groups.map(([day, list], gi) => (
          <motion.div key={day} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: gi * 0.05 }}>
            <div className="mb-2 flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold">{format(new Date(day), "EEEE, MMMM d, yyyy")}</h3>
              <Badge variant="secondary" className="text-[10px]">{list.length}</Badge>
            </div>
            <Card className="glass">
              <CardContent className="p-0">
                <ul className="divide-y divide-border">
                  {list.map((a) => {
                    const p = patients.find((x) => x.id === a.patientId);
                    const d = doctors.find((x) => x.id === a.doctorId);
                    return (
                      <li key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="flex w-20 flex-col text-center">
                          <p className="text-lg font-bold">{format(new Date(a.date), "HH:mm")}</p>
                          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{format(new Date(a.date), "MMM d")}</p>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{p?.name ?? "—"}</p>
                          <p className="text-xs text-muted-foreground">{d?.name ?? "—"} · {a.reason || "Consultation"}</p>
                        </div>
                        <Select value={a.status} onValueChange={(v) => updateStatus(a.id, v as Appointment["status"])}>
                          <SelectTrigger className="w-40 h-8 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>{statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                        </Select>
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
