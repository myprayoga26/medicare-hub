import { createFileRoute } from "@tanstack/react-router";
import { Server, Play, Square, RefreshCw, Trash2, CircleDot } from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { useDb } from "@/hooks/use-db";
import { mutate, type EC2Instance } from "@/lib/mock-db";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/aws-ec2")({ component: EC2Page });

const statusTone: Record<EC2Instance["status"], "success" | "destructive" | "warning" | "info"> = {
  running: "success", stopped: "destructive", pending: "warning", terminated: "info",
};

function EC2Page() {
  const instances = useDb((d) => d.ec2);
  const running = instances.filter((i) => i.status === "running").length;
  const stopped = instances.filter((i) => i.status === "stopped").length;

  const setStatus = (id: string, s: EC2Instance["status"]) =>
    mutate((d) => { const inst = d.ec2.find((x) => x.id === id); if (inst) inst.status = s; });

  const start = (id: string) => { setStatus(id, "pending"); setTimeout(() => setStatus(id, "running"), 800); toast.success("Starting instance…"); };
  const stop = (id: string) => { setStatus(id, "pending"); setTimeout(() => setStatus(id, "stopped"), 800); toast.success("Stopping instance…"); };
  const reboot = (id: string) => { setStatus(id, "pending"); setTimeout(() => setStatus(id, "running"), 1200); toast.success("Rebooting…"); };
  const terminate = (id: string) => { setStatus(id, "terminated"); toast.success("Instance terminated"); };
  const refresh = () => toast.info("Statuses refreshed from AWS SDK (mock)");

  return (
    <div className="space-y-6">
      <PageHeader title="AWS EC2 Instances" description="Manage compute infrastructure powering MediCore"
        actions={<Button variant="outline" onClick={refresh}><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Total" value={instances.length} icon={Server} tone="info" />
        <StatCard title="Running" value={running} icon={Server} tone="success" />
        <StatCard title="Stopped" value={stopped} icon={Server} tone="destructive" />
        <StatCard title="Regions" value={new Set(instances.map((i) => i.region)).size} icon={Server} tone="primary" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {instances.map((i) => (
          <Card key={i.id} className="glass transition-all hover:shadow-elegant">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CircleDot className={`h-3 w-3 ${i.status === "running" ? "text-success" : i.status === "stopped" ? "text-destructive" : i.status === "pending" ? "text-warning animate-pulse" : "text-muted-foreground"}`} />
                    <p className="font-semibold">{i.name}</p>
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-muted-foreground">{i.instanceId}</p>
                </div>
                <Badge variant="secondary" className={`
                  ${statusTone[i.status] === "success" ? "bg-success/15 text-success" : ""}
                  ${statusTone[i.status] === "destructive" ? "bg-destructive/15 text-destructive" : ""}
                  ${statusTone[i.status] === "warning" ? "bg-warning/15 text-warning" : ""}
                  ${statusTone[i.status] === "info" ? "bg-muted text-muted-foreground" : ""}
                  uppercase text-[10px]`}>{i.status}</Badge>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-y-2 text-xs">
                <dt className="text-muted-foreground">Type</dt><dd className="font-mono">{i.type}</dd>
                <dt className="text-muted-foreground">Region</dt><dd className="font-mono">{i.region}</dd>
                <dt className="text-muted-foreground">Public IP</dt><dd className="font-mono">{i.publicIp}</dd>
                <dt className="text-muted-foreground">Private IP</dt><dd className="font-mono">{i.privateIp}</dd>
                <dt className="text-muted-foreground">Launched</dt><dd>{format(new Date(i.launchTime), "MMM d, yyyy")}</dd>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" disabled={i.status === "running" || i.status === "terminated"} onClick={() => start(i.id)}><Play className="mr-1.5 h-3.5 w-3.5" />Start</Button>
                <Button size="sm" variant="outline" disabled={i.status !== "running"} onClick={() => stop(i.id)}><Square className="mr-1.5 h-3.5 w-3.5" />Stop</Button>
                <Button size="sm" variant="outline" disabled={i.status !== "running"} onClick={() => reboot(i.id)}><RefreshCw className="mr-1.5 h-3.5 w-3.5" />Reboot</Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" disabled={i.status === "terminated"}><Trash2 className="mr-1.5 h-3.5 w-3.5" />Terminate</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader><AlertDialogTitle>Terminate {i.name}?</AlertDialogTitle>
                      <AlertDialogDescription>This is irreversible. All ephemeral storage on this instance will be destroyed.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => terminate(i.id)}>Terminate</AlertDialogAction></AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">In production, actions call <code className="text-[10px]">@aws-sdk/client-ec2</code> commands (StartInstances, StopInstances, RebootInstances, TerminateInstances) via a server function.</p>
    </div>
  );
}
