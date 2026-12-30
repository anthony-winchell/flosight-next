// app/(admin)/admin/(dashboard)/layout.tsx
// Wraps every admin page except login: auth check, sidebar and topbar.
"use client";
import Sidebar from "@/components/admin/Sidebar";
import Topbar from "@/components/admin/Topbar";
import { useAuthGuard } from "@/lib/useAuthGuard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useAuthGuard();

  return (
    <div className="min-h-screen bg-background">
      <div className="flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 min-w-0">
          <Topbar />

          <div className="p-3 lg:p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
