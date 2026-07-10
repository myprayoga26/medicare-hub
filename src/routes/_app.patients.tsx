import { motion } from "motion/react";
import { Plus, Search, Trash2, Pencil } from "lucide-react";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/page-header";
import { useDb } from "@/hooks/use-db";
import { mutate, uid, iso, type Patient } from "@/lib/mock-db";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/patients")({ component: PatientsPage });

const empty: Omit<Patient, "id" | "createdAt"> = { name: "", email: "", phone: "", dob: "", gender: "M", bloodType: "O+", address: "" };

function PatientsPage() {
  const patients = useDb((d) => d.patients);
  const [q, setQ] = useState("");
  const [gender, setGender] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState(empty);
  const per = 8;

  const filtered = useMemo(() => patients.filter((p) => {
    if (gender !== "all" && p.gender !== gender) return false;
    if (!q) return true;
    return [p.name, p.email, p.phone, p.bloodType].some((f) => f.toLowerCase().includes(q.toLowerCase()));
  }), [patients, q, gender]);
  const paged = filtered.slice((page - 1) * per, page * per);
  const pages = Math.max(1, Math.ceil(filtered.length / per));

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (p: Patient) => { setEditing(p); const { id, createdAt, ...rest } = p; setForm(rest); setOpen(true); };
  const save = () => {
    if (!form.name || !form.email) { toast.error("Name and email are required"); return; }
    mutate((d) => {
      if (editing) {
        const idx = d.patients.findIndex((x) => x.id === editing.id);
        if (idx !== -1) d.patients[idx] = { ...editing, ...form };
        d.audits.unshift({ id: uid(), userId: "system", action: "UPDATE", entity: `patient:${editing.id}`, timestamp: iso() });
      } else {
        d.patients.unshift({ id: uid(), createdAt: iso(), ...form });
        d.audits.unshift({ id: uid(), userId: "system", action: "CREATE", entity: "patient", timestamp: iso() });
      }
    });
    toast.success(editing ? "Patient updated" : "Patient added");
    setOpen(false);
  };
  const remove = (id: string) => {
    mutate((d) => {
      d.patients = d.patients.filter((p) => p.id !== id);
      d.audits.unshift({ id: uid(), userId: "system", action: "DELETE", entity: `patient:${id}`, timestamp: iso() });
    });
    toast.success("Patient removed");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Patients" description={`${filtered.length} patient${filtered.length === 1 ? "" : "s"} on file`}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> New patient</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>{editing ? "Edit patient" : "Add patient"}</DialogTitle></DialogHeader>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="col-span-2 space-y-1.5"><Label>Full name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Date of birth</Label><Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Gender</Label>
                  <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v as "M" | "F" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="M">Male</SelectItem><SelectItem value="F">Female</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>Blood type</Label>
                  <Select value={form.bloodType} onValueChange={(v) => setForm({ ...form, bloodType: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-1.5"><Label>Address</Label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
              </div>
              <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>{editing ? "Save changes" : "Create"}</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <Card className="glass">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search by name, email, phone…" className="pl-9" />
            </div>
            <Select value={gender} onValueChange={(v) => { setGender(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Gender" /></SelectTrigger>
              <SelectContent><SelectItem value="all">All genders</SelectItem><SelectItem value="M">Male</SelectItem><SelectItem value="F">Female</SelectItem></SelectContent>
            </Select>
          </div>

          <div className="mt-4 overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3 hidden md:table-cell">Contact</th>
                  <th className="px-4 py-3 hidden lg:table-cell">DOB</th>
                  <th className="px-4 py-3">Blood</th>
                  <th className="px-4 py-3 hidden sm:table-cell">Registered</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((p, i) => (
                  <motion.tr key={p.id}
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    className="border-t border-border hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                          {p.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </div>
                        <div>
                          <p className="font-medium">{p.name}</p>
                          <p className="text-xs text-muted-foreground md:hidden">{p.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-xs">{p.email}</p>
                      <p className="text-xs text-muted-foreground">{p.phone}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-xs text-muted-foreground">{p.dob}</td>
                    <td className="px-4 py-3"><Badge variant="secondary">{p.bloodType}</Badge></td>
                    <td className="px-4 py-3 hidden sm:table-cell text-xs text-muted-foreground">{format(new Date(p.createdAt), "MMM d, yyyy")}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" onClick={() => openEdit(p)} aria-label="Edit"><Pencil className="h-4 w-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="icon" variant="ghost" aria-label="Delete"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>Delete {p.name}?</AlertDialogTitle><AlertDialogDescription>This will permanently remove the patient record. This action cannot be undone.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => remove(p.id)}>Delete</AlertDialogAction></AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {paged.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-16 text-center text-sm text-muted-foreground">No patients match your filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
            <span>Page {page} of {pages}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <Button size="sm" variant="outline" disabled={page === pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
