import type * as React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FileText, Home, LogOut, Menu, Settings, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Header from "./Header";
import Sidebar from "./Sidebar";

export default function Shell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const active = (path: string) => location.pathname.startsWith(path);
  const link = (path: string) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold ${active(path) ? "bg-brand text-white" : "text-slate-700 hover:bg-slate-100"}`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8FAFC] to-[#E6E9F2]">
      <Sidebar />
      <button onClick={() => setOpen(true)} className="fixed right-4 top-4 z-50 rounded-xl border border-slate-200 bg-white p-2 shadow lg:hidden"><Menu size={20} /></button>
      {open && <div className="fixed inset-0 z-50 bg-black/30 lg:hidden" onClick={() => setOpen(false)}><div className="h-full w-72 bg-white p-5" onClick={(e) => e.stopPropagation()}>
        <img src="/logoazul.webp" className="mb-8 h-8" />
        <nav className="space-y-2">
          <Link to="/dashboard" className={link("/dashboard")}><Home size={18} /> Início</Link>
          <Link to="/templates" className={link("/templates")}><FileText size={18} /> Gerar documentos</Link>
          <Link to="/settings" className={link("/settings")}><Settings size={18} /> Configurações</Link>
          {isAdmin && <Link to="/admin" className={link("/admin")}><ShieldCheck size={18} /> Administrador</Link>}
        </nav>
        <button className="mt-8 flex items-center gap-2 text-sm font-semibold text-slate-600" onClick={async () => { await logout(); navigate("/login"); }}><LogOut size={17} /> Sair</button>
      </div></div>}
      <div className="lg:pl-64">
        <Header title={title} subtitle={subtitle} />
        <main className="px-5 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
