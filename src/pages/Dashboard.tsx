import { Link } from "react-router-dom";
import { FileText, Settings, ShieldCheck } from "lucide-react";
import Shell from "../components/layout/Shell";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { isAdmin } = useAuth();
  return (
    <Shell title="Início" subtitle="Gere documentos em PDF a partir dos modelos liberados para sua conta.">
      <section className="grid gap-5 xl:grid-cols-[1.4fr_.8fr]">
        <Card className="overflow-hidden bg-gradient-to-br from-brand to-brand-light text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-accent">Documentos</p>
          <h2 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">Gere documentos a partir dos modelos liberados para sua conta.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75">O conteúdo é preenchido em formulário, renderizado no navegador e exportado em PDF com cabeçalho, rodapé e logo configurados pela própria conta.</p>
          <Link to="/templates"><Button variant="accent" className="mt-7">Começar geração</Button></Link>
        </Card>
        <Card>
          <h3 className="text-lg font-bold text-brand">Estrutura implementada</h3>
          <div className="mt-5 space-y-4 text-sm text-slate-600">
            <p className="flex gap-3"><FileText className="mt-0.5 shrink-0 text-brand-accent" size={18} /> Modelos prontos para preenchimento e exportação.</p>
            <p className="flex gap-3"><Settings className="mt-0.5 shrink-0 text-brand-accent" size={18} /> Identidade visual aplicada automaticamente aos documentos.</p>
            <p className="flex gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-brand-accent" size={18} /> Área administrativa disponível apenas para contas autorizadas.</p>
          </div>
        </Card>
      </section>
      <section className="mt-6 grid gap-5 md:grid-cols-3">
        <Link to="/templates"><Card className="h-full transition hover:-translate-y-1 hover:shadow-xl"><FileText className="text-brand-accent" /><h3 className="mt-4 font-bold text-brand">Gerar documentos</h3><p className="mt-2 text-sm leading-6 text-slate-600">Veja os modelos liberados e exporte em PDF.</p></Card></Link>
        <Link to="/settings"><Card className="h-full transition hover:-translate-y-1 hover:shadow-xl"><Settings className="text-brand-accent" /><h3 className="mt-4 font-bold text-brand">Configurações</h3><p className="mt-2 text-sm leading-6 text-slate-600">Defina logo, cabeçalho e rodapé dos documentos.</p></Card></Link>
        {isAdmin && <Link to="/admin"><Card className="h-full transition hover:-translate-y-1 hover:shadow-xl"><ShieldCheck className="text-brand-accent" /><h3 className="mt-4 font-bold text-brand">Administrador</h3><p className="mt-2 text-sm leading-6 text-slate-600">Crie modelos e libere acesso por conta.</p></Card></Link>}
      </section>
    </Shell>
  );
}
