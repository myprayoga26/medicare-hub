import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    // Client-side redirect handled in component (SSR has no session).
  },
  component: IndexRedirect,
});

function IndexRedirect() {
  // Reads session from client — do it in an effect to avoid SSR mismatch.
  if (typeof window !== "undefined") {
    const s = localStorage.getItem("medicore.session");
    window.location.replace(s ? "/dashboard" : "/login");
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-muted-foreground text-sm">Loading MediCore EMR…</div>
    </div>
  );
}
