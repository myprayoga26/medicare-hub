import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { CalendarDays, Cloud, FileHeart, HardDrive, Server, Stethoscope, Users, Activity } from "lucide-react";
import { useMemo } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/stat-card";
import { PageHeader } from "@/components/page-header";
import { useDb } from "@/hooks/use-db";

export const Route = createFileRoute("/_app/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const patients = useDb((d) => d.patients);
  const doctors = useDb((d) => d.doctors);
  const appointments = useDb((d) => d.appointments);
  const records = useDb((d) => d.records);
  const s3Files = useDb((d) => d.s3Files);
  const ec2 = useDb((d) => d.ec2);

  const today = new Date().toDateString();
  const todaysAppts = appointments.filter((a) => new Date(a.date).toDateString() === today);
  const running = ec2.filter((e) => e.status === "running").length;
  const totalStorage = s3Files.reduce((s, f) => s + f.size, 0);
  const storageGB = (totalStorage / 1024 ** 3).toFixed(2);

  const growth = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 8 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (7 - i), 1);
      const count = patients.filter((p) => new Date(p.createdAt) <= d).length + i * 3;
      return { month: format(d, "MMM"), patients: count };
    });
  }, [patients]);
  const monthly = useMemo(() => growth.map((g, i) => ({ month: g.month, visits: 40 + i * 12 + (i % 2) * 8 })), [growth]);
  const diseases = [
    { name: "Cardiology", value: 32 },
    { name: "Respiratory", value: 24 },
    { name: "Diabetes", value: 18 },
    { name: "Neurology", value: 14 },
    { name: "Other", value: 12 },
  ];
  const apptStatus = useMemo(() => {
    const map: Record<string, number> = { SCHEDULED: 0, COMPLETED: 0, CANCELLED: 0, IN_PROGRESS: 0 };
    appointments.forEach((a) => { map[a.status]++; });
    return Object.entries(map).map(([status, count]) => ({ status, count }));
  }, [appointments]);
  const pieColors = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)"];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, welcome back`}
        description={`${format(new Date(), "EEEE, MMMM d, yyyy")} · Snapshot of your hospital operations`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard title="Today's Patients" value={todaysAppts.length} icon={Users} tone="primary" trend="+12% vs yesterday" delay={0} />
        <StatCard title="Total Doctors" value={doctors.length} icon={Stethoscope} tone="info" trend="Active staff" delay={0.05} />
        <StatCard title="Appointments" value={appointments.length} icon={CalendarDays} tone="success" trend="This month" delay={0.1} />
        <StatCard title="Medical Records" value={records.length} icon={FileHeart} tone="warning" trend="Total on file" delay={0.15} />
        <StatCard title="Storage Usage" value={`${storageGB} GB`} icon={HardDrive} tone="info" trend={`${s3Files.length} files on S3`} delay={0.2} />
        <StatCard title="Running EC2" value={`${running}/${ec2.length}`} icon={Server} tone="success" trend="Instances healthy" delay={0.25} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }} className="lg:col-span-2">
          <Card className="glass">
            <CardHeader>
              <CardTitle>Patient Growth</CardTitle>
              <CardDescription>Cumulative patient registrations over the last 8 months</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growth}>
                  <defs>
                    <linearGradient id="grad-p" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Area type="monotone" dataKey="patients" stroke="var(--color-primary)" strokeWidth={2} fill="url(#grad-p)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.25 }}>
          <Card className="glass h-full">
            <CardHeader>
              <CardTitle>Disease Statistics</CardTitle>
              <CardDescription>Top diagnosis groups</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={diseases} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={4}>
                    {diseases.map((_, i) => <Cell key={i} fill={pieColors[i]} />)}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}>
          <Card className="glass">
            <CardHeader><CardTitle>Monthly Visits</CardTitle><CardDescription>Outpatient consultations</CardDescription></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Line type="monotone" dataKey="visits" stroke="var(--color-primary-glow)" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.35 }}>
          <Card className="glass">
            <CardHeader><CardTitle>Appointment Statistics</CardTitle><CardDescription>By status</CardDescription></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={apptStatus}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="status" stroke="var(--color-muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="var(--color-primary)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="glass">
          <CardHeader><CardTitle>Latest Patients</CardTitle><CardDescription>Recently registered</CardDescription></CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {patients.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
                    {p.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.bloodType} · {p.gender === "M" ? "Male" : "Female"}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">{format(new Date(p.createdAt), "MMM d")}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card className="glass">
          <CardHeader><CardTitle>Today's Schedule</CardTitle><CardDescription>Upcoming appointments</CardDescription></CardHeader>
          <CardContent>
            {todaysAppts.length === 0 ? (
              <div className="flex h-40 flex-col items-center justify-center text-center">
                <Activity className="h-10 w-10 text-muted-foreground/40" />
                <p className="mt-2 text-sm text-muted-foreground">No appointments today</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {todaysAppts.slice(0, 6).map((a) => {
                  const p = patients.find((x) => x.id === a.patientId);
                  const d = doctors.find((x) => x.id === a.doctorId);
                  return (
                    <li key={a.id} className="flex items-center gap-3 py-2.5">
                      <div className="w-14 text-center">
                        <p className="text-sm font-semibold">{format(new Date(a.date), "HH:mm")}</p>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{p?.name ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">{d?.name ?? "—"} · {a.reason}</p>
                      </div>
                      <Badge variant={a.status === "COMPLETED" ? "default" : a.status === "CANCELLED" ? "destructive" : "secondary"}>{a.status}</Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
