import { FileText, Home, LogOut, Settings, ShieldCheck, Sparkles } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Button from "../ui/Button";

const base = "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition";

export default function Sidebar() {
  const { logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const item = ({ isActive }: { isActive: boolean }) => `${base} ${isActive ? "bg-brand text-white shadow-lg shadow-brand/20" : "text-slate-600 hover:bg-slate-100 hover:text-brand"}`;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white/92 px-4 py-5 backdrop-blur lg:flex">
      <button onClick={() => navigate("/dashboard")} className="mb-8 flex items-center gap-3 px-2 text-left">
        <img src="/simboloazul.webp" className="h-10 w-10" alt="OneRisk" />
        <div>
          <img src="/logoazul.webp" className="h-6" alt="OneRisk" />
          <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-slate-400">Documentos</p>
        </div>
      </button>

      <nav className="space-y-2">
        <NavLink to="/dashboard" className={item}><Home size={18} /> Início</NavLink>
        <NavLink to="/templates" className={item}><FileText size={18} /> Gerar documentos</NavLink>
        <NavLink to="/settings" className={item}><Settings size={18} /> Configurações</NavLink>
        {isAdmin && <NavLink to="/admin" className={item}><ShieldCheck size={18} /> Administrador</NavLink>}
      </nav>

      <div className="mt-auto rounded-3xl bg-gradient-to-br from-brand to-brand-light p-4 text-white shadow-xl">
        <Sparkles size={20} className="text-brand-accent" />
        <p className="mt-3 text-sm font-semibold">Modelos liberados por conta</p>
        <p className="mt-1 text-xs text-white/70">Ambiente seguro para criação e liberação de modelos.</p>
        <Button variant="ghost" className="mt-4 w-full bg-white/10 text-white hover:bg-white/15" onClick={async () => { await logout(); navigate("/login"); }}><LogOut size={16} /> Sair</Button>
      </div>
    </aside>
  );
}
