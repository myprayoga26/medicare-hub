import { motion } from "motion/react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  title, value, icon: Icon, trend, tone = "primary", delay = 0,
}: {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  tone?: "primary" | "success" | "warning" | "info" | "destructive";
  delay?: number;
}) {
  const tones: Record<string, string> = {
    primary: "from-primary/20 to-primary/5 text-primary",
    success: "from-success/20 to-success/5 text-success",
    warning: "from-warning/20 to-warning/5 text-warning",
    info: "from-info/20 to-info/5 text-info",
    destructive: "from-destructive/20 to-destructive/5 text-destructive",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="h-full"
    >
      <Card className="glass flex h-full flex-col justify-between overflow-hidden transition-all hover:shadow-elegant hover:-translate-y-0.5">
        <CardContent className="flex flex-1 flex-col justify-between p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight">{value}</p>
            </div>
            <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br", tones[tone])}>
              <Icon className="h-4 w-4" />
            </div>
          </div>
          {trend ? (
            <p className="mt-2 truncate text-[11px] text-muted-foreground">{trend}</p>
          ) : (
            <div className="mt-2 h-3" />
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
