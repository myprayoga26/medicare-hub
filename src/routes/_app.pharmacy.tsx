import { createFileRoute } from "@tanstack/react-router";
import { Pill, Plus, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PageHeader } from "@/components/page-header";
import { useDb } from "@/hooks/use-db";
import { mutate, uid } from "@/lib/mock-db";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/pharmacy")({ component: PharmacyPage });

function PharmacyPage() {
  const meds = useDb((d) => d.medicines);
  const prescriptions = useDb((d) => d.prescriptions);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", category: "", stock: 0, price: 0, unit: "tablet" });

  const save = () => {
    if (!form.name) { toast.error("Name required"); return; }
    mutate((d) => d.medicines.unshift({ id: uid(), ...form }));
    toast.success("Medicine added"); setOpen(false);
    setForm({ name: "", category: "", stock: 0, price: 0, unit: "tablet" });
  };
  const adjust = (id: string, delta: number) => mutate((d) => { const m = d.medicines.find((x) => x.id === id); if (m) m.stock = Math.max(0, m.stock + delta); });

  const low = meds.filter((m) => m.stock < 50).length;
  const rxCount = prescriptions.length;
  const totalValue = meds.reduce((s, m) => s + m.stock * m.price, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Pharmacy" description="Medicine inventory and prescriptions"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Add medicine</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New medicine</DialogTitle></DialogHeader>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="col-span-2 space-y-1.5"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Category</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Unit</Label><Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Stock</Label><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: +e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Price</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: +e.target.value })} /></div>
              </div>
              <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Create</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass"><CardContent className="p-5"><p className="text-xs uppercase tracking-widest text-muted-foreground">Total items</p><p className="text-3xl font-bold mt-1">{meds.length}</p></CardContent></Card>
        <Card className="glass"><CardContent className="p-5"><p className="text-xs uppercase tracking-widest text-muted-foreground">Prescriptions</p><p className="text-3xl font-bold mt-1">{rxCount}</p></CardContent></Card>
        <Card className="glass"><CardContent className="p-5"><p className="text-xs uppercase tracking-widest text-muted-foreground">Inventory value</p><p className="text-3xl font-bold mt-1">${totalValue.toLocaleString()}</p></CardContent></Card>
      </div>

      {low > 0 && (
        <Card className="border-warning/40 bg-warning/10">
          <CardContent className="flex items-center gap-3 p-4">
            <AlertTriangle className="h-5 w-5 text-warning" />
            <p className="text-sm"><span className="font-semibold">{low}</span> medicine{low === 1 ? "" : "s"} running low on stock. Restock recommended.</p>
          </CardContent>
        </Card>
      )}

      <Card className="glass">
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-4 py-3">Medicine</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Price</th><th className="px-4 py-3 text-right">Adjust</th></tr>
            </thead>
            <tbody>
              {meds.map((m) => (
                <tr key={m.id} className="border-t border-border hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary"><Pill className="h-4 w-4" /></div>
                      <span className="font-medium">{m.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{m.category}</td>
                  <td className="px-4 py-3"><Badge variant={m.stock < 50 ? "destructive" : "secondary"}>{m.stock} {m.unit}s</Badge></td>
                  <td className="px-4 py-3">${m.price}</td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => adjust(m.id, -10)}>-10</Button>
                    <Button size="sm" variant="outline" className="ml-1" onClick={() => adjust(m.id, 10)}>+10</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
