import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Plus, Search, Stethoscope, Mail, Phone } from "lucide-react";
import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PageHeader } from "@/components/page-header";
import { useDb } from "@/hooks/use-db";
import { mutate, uid, type Doctor } from "@/lib/mock-db";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/doctors")({ component: DoctorsPage });

const departments = ["Cardiology", "Neurology", "Pediatrics", "Orthopedics", "Radiology", "Oncology", "Emergency", "Internal Medicine"];
const empty: Omit<Doctor, "id"> = { name: "", email: "", department: "Cardiology", specialty: "", phone: "", schedule: "Mon–Fri 09:00–17:00" };

function DoctorsPage() {
  const doctors = useDb((d) => d.doctors);
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);

  const filtered = useMemo(() => doctors.filter((d) => {
    if (dept !== "all" && d.department !== dept) return false;
    if (!q) return true;
    return [d.name, d.email, d.specialty].some((f) => f.toLowerCase().includes(q.toLowerCase()));
  }), [doctors, q, dept]);

  const save = () => {
    if (!form.name || !form.email) { toast.error("Name and email required"); return; }
    mutate((d) => d.doctors.unshift({ id: uid(), ...form }));
    toast.success("Doctor added");
    setForm(empty); setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Doctors" description={`${doctors.length} medical staff across ${departments.length} departments`}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Add doctor</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New doctor</DialogTitle></DialogHeader>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="col-span-2 space-y-1.5"><Label>Full name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Department</Label>
                  <Select value={form.department} onValueChange={(v) => setForm({ ...form, department: v, specialty: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>Specialty</Label><Input value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} /></div>
                <div className="col-span-2 space-y-1.5"><Label>Schedule</Label><Input value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} /></div>
              </div>
              <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Create</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search doctors…" className="pl-9" />
        </div>
        <Select value={dept} onValueChange={setDept}>
          <SelectTrigger className="w-full sm:w-56"><SelectValue placeholder="Department" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All departments</SelectItem>
            {departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((d, i) => (
          <motion.div key={d.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Card className="glass h-full transition-all hover:shadow-elegant hover:-translate-y-0.5">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Stethoscope className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{d.name}</p>
                    <p className="text-xs text-muted-foreground">{d.specialty}</p>
                    <Badge variant="secondary" className="mt-2 text-[10px]">{d.department}</Badge>
                  </div>
                </div>
                <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" />{d.email}</div>
                  <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{d.phone}</div>
                  <div className="pt-1 text-[11px]">Schedule: <span className="text-foreground">{d.schedule}</span></div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
