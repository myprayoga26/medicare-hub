import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Activity, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";
import type { Role } from "@/lib/mock-db";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const { login, register, session } = useAuth();
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);

  const [lEmail, setLEmail] = useState("admin@medicore.io");
  const [lPass, setLPass] = useState("admin123");
  const [rName, setRName] = useState("");
  const [rEmail, setREmail] = useState("");
  const [rPass, setRPass] = useState("");
  const [rRole, setRRole] = useState<Role>("DOCTOR");

  useEffect(() => {
    if (session) nav({ to: "/dashboard", replace: true });
  }, [session, nav]);

  const doLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const r = await login(lEmail, lPass);
    setLoading(false);
    if (r.ok) { toast.success("Welcome back to MediCore"); nav({ to: "/dashboard" }); }
    else toast.error(r.error ?? "Login failed");
  };
  const doRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const r = await register(rName, rEmail, rPass, rRole);
    setLoading(false);
    if (r.ok) { toast.success("Account created"); nav({ to: "/dashboard" }); }
    else toast.error(r.error ?? "Registration failed");
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute top-1/2 -right-32 h-[28rem] w-[28rem] rounded-full bg-primary-glow/20 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(var(--color-foreground)_1px,transparent_1px),linear-gradient(90deg,var(--color-foreground)_1px,transparent_1px)] [background-size:32px_32px]" />
      </div>

      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 items-center gap-10 p-6 lg:grid-cols-2 lg:p-12">
        <motion.div
          initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}
          className="hidden lg:block"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl gradient-primary shadow-elegant">
              <Activity className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight">MediCore EMR</p>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Hospital Information System</p>
            </div>
          </div>
          <h1 className="mt-10 text-5xl font-bold tracking-tight leading-tight">
            Premium care starts with <span className="bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">precise records.</span>
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            A unified platform for patient records, appointments, lab results, pharmacy, billing and AWS-integrated storage — trusted by modern hospitals.
          </p>
          <ul className="mt-8 space-y-2 text-sm">
            {["HIPAA-aware role based access", "Realtime dashboards & analytics", "AWS S3 attachments & EC2 monitoring", "SOAP notes, prescriptions & lab reports"].map((t) => (
              <li key={t} className="flex items-center gap-2 text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {t}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          <Card className="glass border-border/60 p-6 md:p-8 shadow-elegant">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary">
                <Activity className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold">MediCore EMR</span>
            </div>
            <Tabs defaultValue="login">
              <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="login">Sign in</TabsTrigger><TabsTrigger value="register">Register</TabsTrigger></TabsList>
              <TabsContent value="login" className="mt-6">
                <form onSubmit={doLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={lEmail} onChange={(e) => setLEmail(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pass">Password</Label>
                    <Input id="pass" type="password" value={lPass} onChange={(e) => setLPass(e.target.value)} required />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Sign in
                  </Button>
                  <div className="rounded-lg border border-dashed border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                    <p className="mb-1 font-medium text-foreground">Demo credentials</p>
                    <p>admin@medicore.io / admin123 · doctor@medicore.io / doctor123</p>
                    <p>nurse@medicore.io / nurse123 · reception@medicore.io / reception123</p>
                  </div>
                </form>
              </TabsContent>
              <TabsContent value="register" className="mt-6">
                <form onSubmit={doRegister} className="space-y-4">
                  <div className="space-y-2"><Label>Full name</Label><Input value={rName} onChange={(e) => setRName(e.target.value)} required /></div>
                  <div className="space-y-2"><Label>Email</Label><Input type="email" value={rEmail} onChange={(e) => setREmail(e.target.value)} required /></div>
                  <div className="space-y-2"><Label>Password</Label><Input type="password" value={rPass} onChange={(e) => setRPass(e.target.value)} required minLength={6} /></div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Select value={rRole} onValueChange={(v) => setRRole(v as Role)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                        <SelectItem value="DOCTOR">Doctor</SelectItem>
                        <SelectItem value="NURSE">Nurse</SelectItem>
                        <SelectItem value="RECEPTIONIST">Receptionist</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Create account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
