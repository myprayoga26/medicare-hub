import { createFileRoute } from "@tanstack/react-router";
import { Cloud, Upload, Trash2, Download, Search, FileText, ImageIcon, FileSpreadsheet, File } from "lucide-react";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { useDb } from "@/hooks/use-db";
import { mutate, uid, iso } from "@/lib/mock-db";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/aws-s3")({ component: S3Page });

const iconFor = (t: string) => {
  if (["png", "jpg", "jpeg"].includes(t)) return ImageIcon;
  if (t === "pdf") return FileText;
  if (["xlsx", "csv"].includes(t)) return FileSpreadsheet;
  return File;
};
const humanSize = (b: number) => {
  if (b < 1024) return `${b} B`;
  if (b < 1024 ** 2) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1024 ** 3) return `${(b / 1024 ** 2).toFixed(1)} MB`;
  return `${(b / 1024 ** 3).toFixed(2)} GB`;
};

function S3Page() {
  const files = useDb((d) => d.s3Files);
  const [q, setQ] = useState("");
  const filtered = useMemo(() => files.filter((f) => f.key.toLowerCase().includes(q.toLowerCase())), [files, q]);
  const total = files.reduce((s, f) => s + f.size, 0);
  const quotaGB = 50;
  const usedGB = total / 1024 ** 3;
  const percent = Math.min(100, (usedGB / quotaGB) * 100);

  const simulate = (type: string) => {
    const ext = type;
    mutate((d) => d.s3Files.unshift({
      id: uid(), key: `uploads/${Date.now()}.${ext}`,
      size: 100_000 + Math.floor(Math.random() * 5_000_000),
      type: ext, uploadedAt: iso(), uploadedBy: "You",
    }));
    toast.success(`Uploaded .${ext} to AWS S3 (mock)`);
  };
  const remove = (id: string) => { mutate((d) => { d.s3Files = d.s3Files.filter((f) => f.id !== id); }); toast.success("File deleted"); };

  return (
    <div className="space-y-6">
      <PageHeader title="AWS S3 Storage" description="Bucket: medicore-emr-prod · region us-east-1"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => simulate("png")}><ImageIcon className="mr-2 h-4 w-4" />Image</Button>
            <Button variant="outline" onClick={() => simulate("pdf")}><FileText className="mr-2 h-4 w-4" />PDF</Button>
            <Button onClick={() => simulate("xlsx")}><Upload className="mr-2 h-4 w-4" />Upload file</Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Total Objects" value={files.length} icon={Cloud} tone="info" />
        <StatCard title="Total Storage" value={humanSize(total)} icon={Cloud} tone="primary" />
        <StatCard title="Bucket Region" value="us-east-1" icon={Cloud} tone="success" />
      </div>

      <Card className="glass">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Storage usage</p>
            <p className="text-xs text-muted-foreground">{usedGB.toFixed(2)} / {quotaGB} GB</p>
          </div>
          <Progress value={percent} className="mt-3" />
        </CardContent>
      </Card>

      <Card className="glass">
        <CardContent className="p-4">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files…" className="pl-9" />
          </div>
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr><th className="px-4 py-3">File</th><th className="px-4 py-3">Size</th><th className="px-4 py-3 hidden md:table-cell">Uploaded</th><th className="px-4 py-3 hidden lg:table-cell">By</th><th className="px-4 py-3 text-right">Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((f) => {
                  const Icon = iconFor(f.type);
                  return (
                    <tr key={f.id} className="border-t border-border hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary"><Icon className="h-4 w-4" /></div>
                          <div>
                            <p className="font-medium text-xs">{f.key}</p>
                            <Badge variant="outline" className="mt-0.5 text-[9px] uppercase">{f.type}</Badge>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">{humanSize(f.size)}</td>
                      <td className="px-4 py-3 hidden md:table-cell text-xs text-muted-foreground">{format(new Date(f.uploadedAt), "MMM d, HH:mm")}</td>
                      <td className="px-4 py-3 hidden lg:table-cell text-xs text-muted-foreground">{f.uploadedBy}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button size="icon" variant="ghost" onClick={() => toast.info(`Preview: ${f.key}`)}><Download className="h-4 w-4" /></Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button size="icon" variant="ghost"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader><AlertDialogTitle>Delete file?</AlertDialogTitle><AlertDialogDescription>{f.key} will be permanently removed from S3.</AlertDialogDescription></AlertDialogHeader>
                              <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => remove(f.id)}>Delete</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && <tr><td colSpan={5} className="px-4 py-16 text-center text-sm text-muted-foreground">No files.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">Supported: jpg, png, pdf, docx, xlsx, csv · Uploads route through AWS SDK v3 <code className="text-[10px]">@aws-sdk/client-s3</code> in production.</p>
        </CardContent>
      </Card>
    </div>
  );
}
