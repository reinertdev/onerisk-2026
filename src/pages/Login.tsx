import type * as React from "react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Button from "../components/ui/Button";
import { Field, Input } from "../components/ui/Input";

export default function Login() {
  const { user, loading, loginWithGoogle, loginWithEmail, registerWithEmail } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const from = (location.state as { from?: string } | null)?.from || "/dashboard";

  useEffect(() => {
    if (!loading && user) navigate(from, { replace: true });
  }, [loading, user, navigate, from]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "login") await loginWithEmail(email.trim(), password);
      else await registerWithEmail(name.trim(), email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível autenticar.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="grid min-h-screen place-items-center text-brand">Verificando sessão...</div>;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.62), rgba(255,255,255,1)), url('/bg-white-tech.webp')", backgroundSize: "cover", backgroundPosition: "center" }}>
      <motion.img src="/logoazul.webp" alt="OneRisk" className="mb-6 w-48" initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} />
      <motion.form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/70 bg-white/90 p-7 text-left shadow-2xl shadow-brand/10 backdrop-blur" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-brand">{mode === "login" ? "Acessar conta" : "Criar conta"}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Entre com Google ou com e-mail e senha. Após o primeiro acesso, seus modelos poderão ser liberados pelo responsável da conta.</p>
        <Button type="button" variant="secondary" className="mt-6 w-full" onClick={async () => { setError(""); await loginWithGoogle(); }}><Mail size={17} /> Entrar com Google</Button>
        <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-slate-400"><span className="h-px flex-1 bg-slate-200" />ou<span className="h-px flex-1 bg-slate-200" /></div>
        <div className="space-y-4">
          {mode === "register" && <Field label="Nome"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome da conta" required /></Field>}
          <Field label="E-mail"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" required /></Field>
          <Field label="Senha"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" minLength={6} required /></Field>
        </div>
        {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" disabled={submitting} className="mt-6 w-full">{submitting ? "Processando..." : mode === "login" ? "Entrar" : "Criar conta"}</Button>
        <button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")} className="mt-4 flex w-full items-center justify-center gap-2 text-sm font-semibold text-brand hover:underline"><UserPlus size={16} /> {mode === "login" ? "Criar nova conta com e-mail" : "Já tenho conta"}</button>
      </motion.form>
      <footer className="absolute bottom-6 text-sm text-slate-500">© {new Date().getFullYear()} OneRisk</footer>
    </div>
  );
}
