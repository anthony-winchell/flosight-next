"use client";

import { CalendarDays, Images, LogOut, Megaphone, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { cn } from "@/lib/utils";

const links = [
  { href: "/admin/scheduling", label: "Scheduling", icon: CalendarDays },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/updates", label: "Updates", icon: Megaphone },
];

export default function Sidebar() {
  const router = useRouter();
  // The current URL path, e.g. "/admin/leads/12". A link is "active" when
  // the path starts with its href, so detail pages highlight their section.
  const pathname = usePathname();

  async function handleLogout() {
    localStorage.removeItem("token");
    router.push("/admin/login");
  }

  return (
    <aside className="w-full md:w-44 md:min-h-screen flex md:flex-col justify-between border-r border-border bg-card">
      <div>
        <div className="hidden md:block p-8 border-b border-border">
          <h2 className="text-xl font-bold">
            FloSight
            <span className="text-primary"> Admin</span>
          </h2>
        </div>

        <nav aria-label="Admin" className="flex flex-wrap md:block md:space-y-1 p-1 md:p-3 text-sm">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-1 md:gap-3 rounded-lg px-2 py-3 transition",
                  active
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                )}
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="md:mb-20">
        {/* data-leaves-page: lets an editor with unsaved changes ask first. */}
        <button onClick={handleLogout} data-leaves-page className="flex items-center gap-1 md:gap-3 rounded-lg px-2 py-3 hover:bg-red-500/10 text-red-400 transition">
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
