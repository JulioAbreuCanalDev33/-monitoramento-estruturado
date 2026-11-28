"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  BriefcaseBusiness,
  ClipboardList,
  LayoutDashboard,
  Radar,
  Route,
  Shield,
  Users,
  Building2,
  FileBarChart,
  UserCog,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  building: Building2,
  users: Users,
  clipboard: ClipboardList,
  route: Route,
  alert: AlertTriangle,
  shield: Shield,
  briefcase: BriefcaseBusiness,
};

type SidebarProps = {
  entities: { slug: string; title: string; icon: string }[];
  role: "admin" | "user";
};

export function Sidebar({ entities, role }: SidebarProps) {
  const pathname = usePathname();

  const links = [
    { href: "/dashboard", label: "Painel", icon: LayoutDashboard },
    ...entities.map((entity) => ({
      href: `/${entity.slug}`,
      label: entity.title,
      icon: icons[entity.icon] ?? Radar,
    })),
    { href: "/relatorios", label: "Relatórios", icon: FileBarChart },
    ...(role === "admin" ? [{ href: "/usuarios", label: "Usuários", icon: UserCog }] : []),
  ];

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950 lg:flex">
      <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-5 text-white">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600">
          <Radar className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <strong className="block text-sm leading-tight">Monitoramento</strong>
          <span className="text-[11px] text-slate-400">Estruturado</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Navegação principal">
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                active ? "bg-sky-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 px-5 py-4 text-[11px] text-slate-500">
        Área restrita · {role === "admin" ? "Administrador" : "Operador"}
      </div>
    </aside>
  );
}
