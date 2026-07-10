import { createFileRoute } from "@tanstack/react-router";
import { Moon, RefreshCcw, Shield, Sun, User } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
import { resetDb } from "@/lib/mock-db";
import { useDb } from "@/hooks/use-db";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/settings")({ component: SettingsPage });

function SettingsPage() {
  const { session } = useAuth();
  const { theme, toggle } = useTheme();
  const audits = useDb((d) => d.audits);

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Profile, preferences and system controls" />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="glass">
          <CardHeader><CardTitle className="flex items-center gap-2"><User className="h-5 w-5 text-primary" />Profile</CardTitle></CardHeader>
          <CardContent className="grid gap-3">
            <div className="space-y-1.5"><Label>Full name</Label><Input defaultValue={session?.user.name} /></div>
            <div className="space-y-1.5"><Label>Email</Label><Input defaultValue={session?.user.email} /></div>
            <div className="space-y-1.5"><Label>Role</Label><div><Badge>{session?.user.role}</Badge></div></div>
            <div><Button onClick={() => toast.success("Profile saved")}>Save changes</Button></div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader><CardTitle className="flex items-center gap-2">{theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}Appearance</CardTitle><CardDescription>Toggle theme and density</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between"><Label>Dark mode</Label><Switch checked={theme === "dark"} onCheckedChange={toggle} /></div>
            <div className="flex items-center justify-between"><Label>Email notifications</Label><Switch defaultChecked /></div>
            <div className="flex items-center justify-between"><Label>SMS alerts</Label><Switch /></div>
          </CardContent>
        </Card>

        <Card className="glass lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-primary" />Audit Log</CardTitle>
            <CardDescription>Recent activity on this account</CardDescription>
          </CardHeader>
          <CardContent>
            {audits.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activity yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {audits.slice(0, 20).map((a) => (
                  <li key={a.id} className="flex items-center justify-between py-2 text-xs">
                    <div><span className="font-mono">{a.action}</span> <span className="text-muted-foreground">{a.entity}</span></div>
                    <span className="text-muted-foreground">{format(new Date(a.timestamp), "MMM d, HH:mm:ss")}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="glass border-destructive/30 lg:col-span-2">
          <CardHeader><CardTitle className="text-destructive">Danger zone</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Reset mock database to seeded state.</p>
            <Button variant="destructive" onClick={() => { resetDb(); toast.success("Database reset"); }}>
              <RefreshCcw className="mr-2 h-4 w-4" />Reset database
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
