"use client";

import { useRouter, usePathname } from "next/navigation";
import {
  FiUser,
  FiBriefcase,
  FiCode,
  FiFolder,
  FiMail,
  FiFileText,
  FiLogOut,
  FiExternalLink,
} from "react-icons/fi";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin/profile", label: "Profile", icon: FiUser },
  { href: "/admin/experience", label: "Experience", icon: FiBriefcase },
  { href: "/admin/skills", label: "Skills", icon: FiCode },
  { href: "/admin/projects", label: "Projects", icon: FiFolder },
  { href: "/admin/blog", label: "Blog", icon: FiFileText },
  { href: "/admin/messages", label: "Messages", icon: FiMail },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-base-950 text-slate-200 lg:flex">
      <aside className="border-b border-white/5 bg-base-900 lg:flex lg:min-h-screen lg:w-64 lg:flex-none lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-6 py-5 lg:block">
          <div>
            <p className="font-display text-lg font-bold text-white">
              Portfolio Admin
            </p>
            <p className="text-xs text-slate-500">priyankdesai.in</p>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-4 pb-3 lg:mt-4 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-4">
          {NAV.map((item) => {
            const active = pathname?.startsWith(item.href);
            return (
              <a
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-none items-center gap-3 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition lg:flex-1",
                  active
                    ? "bg-gradient-to-r from-accent-violet/20 to-accent-cyan/20 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <item.icon size={16} />
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-white/5 p-4 lg:mt-auto">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <FiExternalLink size={16} />
            View live site
          </a>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-red-400"
          >
            <FiLogOut size={16} />
            Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 px-6 py-10 sm:px-10 lg:py-12">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
