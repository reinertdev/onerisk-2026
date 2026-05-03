import { useAuth } from "../../context/AuthContext";

export default function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  const { user } = useAuth();
  return (
    <header className="flex flex-col gap-3 border-b border-slate-200/80 bg-white/80 px-6 py-5 backdrop-blur md:flex-row md:items-center md:justify-between md:px-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-accent">OneRisk Documentos</p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-brand">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      <div className="text-left text-xs text-slate-500 md:text-right">
        <p className="font-semibold text-brand">{user?.displayName || "Usuário"}</p>
        <p>{user?.email}</p>
      </div>
    </header>
  );
}
