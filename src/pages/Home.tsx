import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FileText, LockKeyhole, Settings2 } from "lucide-react";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden px-6 text-center" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.68), rgba(255,255,255,1)), url('/bg-white-tech.webp')", backgroundSize: "cover", backgroundPosition: "center" }}>
      <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-brand/10 to-transparent" />
      <main className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center py-20">
        <motion.img src="/logoazul.webp" alt="OneRisk" className="mb-8 w-56 drop-shadow-lg" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} />
        <motion.p className="mb-4 rounded-full border border-brand-accent/30 bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-brand-accent shadow-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>OneRisk</motion.p>
        <motion.h1 className="max-w-3xl text-4xl font-bold tracking-tight text-brand md:text-6xl" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          Monitoramento inteligente de risco e conformidade
        </motion.h1>
        <motion.p className="mt-5 max-w-2xl text-base leading-8 text-slate-600" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .2 }}>
          Soluções avançadas de compliance, governança e monitoramento.
        </motion.p>
        <motion.div className="mt-9 flex flex-col gap-3 sm:flex-row" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .3 }}>
          <Link to="/login" className="rounded-2xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-light">Acessar plataforma</Link>
          <a href="https://bussolaone.com/digital" className="rounded-2xl border border-brand px-6 py-3 text-sm font-semibold text-brand transition hover:bg-brand hover:text-white">Falar com especialista</a>
        </motion.div>
        <div className="mt-14 grid w-full gap-4 md:grid-cols-3">
          {[{ icon: FileText, title: "Modelos", text: "Documentos padronizados para rotinas críticas." }, { icon: Settings2, title: "Configurações", text: "Identidade visual aplicada aos documentos." }, { icon: LockKeyhole, title: "Permissões", text: "Permissões alinhadas à governança da operação." }].map((item) => <div key={item.title} className="rounded-3xl border border-white/80 bg-white/80 p-5 text-left shadow-lg shadow-brand/5 backdrop-blur"><item.icon className="text-brand-accent" /><h3 className="mt-4 font-bold text-brand">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p></div>)}
        </div>
      </main>
      <footer className="absolute inset-x-0 bottom-6 text-sm text-slate-500">© {new Date().getFullYear()} OneRisk. Todos os direitos reservados.</footer>
    </div>
  );
}
