import { requireSession } from "@/lib/auth";
import { ENTITIES } from "@/lib/entities";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();

  return (
    <div className="flex min-h-screen">
      <Sidebar
        entities={ENTITIES.map(({ slug, title, icon }) => ({ slug, title, icon }))}
        role={session.role}
      />
      <div className="min-w-0 flex-1">
        <Topbar nome={session.nome} email={session.email} role={session.role} />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
