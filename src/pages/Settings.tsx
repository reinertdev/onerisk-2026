import type * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { ImagePlus, Trash2, UploadCloud } from "lucide-react";
import Shell from "../components/layout/Shell";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { Field, Input, TextArea } from "../components/ui/Input";
import { useAuth } from "../context/AuthContext";
import { getAccountSettings, saveAccountSettings } from "../lib/firestore";
import { deleteAccountLogo, uploadAccountLogo } from "../lib/storage";
import type { AccountSettings } from "../types/documentPlatform";


async function fileToCompressedLogoDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Não foi possível ler a logo."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Não foi possível preparar a logo para o PDF."));
      img.onload = () => {
        const maxWidth = 900;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Não foi possível converter a logo."));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/png", 0.92));
      };
      img.src = String(reader.result || "");
    };

    reader.readAsDataURL(file);
  });
}

const defaults: AccountSettings = {
  companyName: "",
  companyLegalName: "",
  cnpj: "",
  companyEmail: "",
  companyPhone: "",
  companyAddress: "",
  companyCity: "",
  companySite: "",
  headerTitle: "",
  headerSubtitle: "",
  footerLine1: "",
  footerLine2: "",
  footerLine3: "",
  headerColor: "#041238",
  footerColor: "#041238",
  detailColor: "#D4AF37",
  headerTextColor: "#FFFFFF",
  footerTextColor: "#FFFFFF",
  logoUrl: "",
  logoPath: "",
  logoDataUrl: "",
};

export default function Settings() {
  const { user } = useAuth();
  const [form, setForm] = useState<AccountSettings>(defaults);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    getAccountSettings(user.uid)
      .then((settings) => setForm({ ...defaults, ...(settings || {}) }))
      .finally(() => setLoading(false));
  }, [user]);

  const previewLogo = useMemo(() => {
    if (logoFile) return URL.createObjectURL(logoFile);
    return form.logoDataUrl || "";
  }, [logoFile, form.logoDataUrl]);

  useEffect(() => {
    if (!logoFile || !previewLogo.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(previewLogo);
  }, [logoFile, previewLogo]);

  function set<K extends keyof AccountSettings>(key: K, value: AccountSettings[K]) {
    setForm((old) => ({ ...old, [key]: value }));
  }

  function handleLogo(file?: File) {
    setError("");
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Envie uma logo em PNG, JPG ou WebP.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("A logo deve ter no máximo 2 MB.");
      return;
    }
    setLogoFile(file);
  }

  async function removeLogo() {
    setError("");
    setLogoFile(null);
    if (form.logoPath) await deleteAccountLogo(form.logoPath);
    setForm((old) => ({ ...old, logoUrl: "", logoPath: "", logoDataUrl: "" }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaved(false);
    setError("");

    try {
      let next = { ...form };
      if (logoFile) {
        if (form.logoPath) await deleteAccountLogo(form.logoPath);
        const [uploaded, logoDataUrl] = await Promise.all([
          uploadAccountLogo(user.uid, logoFile),
          fileToCompressedLogoDataUrl(logoFile),
        ]);
        next = { ...next, logoUrl: "", logoPath: uploaded.logoPath, logoDataUrl };
      }

      await saveAccountSettings(user.uid, next);
      setForm(next);
      setLogoFile(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar as configurações.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Shell title="Configurações" subtitle="Personalize a identidade dos seus documentos.">
      <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_.75fr]">
        <Card>
          <h2 className="text-lg font-bold text-brand">Identidade dos documentos</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Essas informações serão aplicadas automaticamente nos documentos gerados.</p>
          {loading ? <p className="mt-6 text-sm text-slate-500">Carregando...</p> : <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Field label="Nome de exibição"><Input value={form.companyName || ""} onChange={(e) => set("companyName", e.target.value)} placeholder="Ex.: Nome da empresa" /></Field>
            <Field label="Razão social"><Input value={form.companyLegalName || ""} onChange={(e) => set("companyLegalName", e.target.value)} placeholder="Ex.: EMPRESA LTDA" /></Field>
            <Field label="CNPJ"><Input value={form.cnpj || ""} onChange={(e) => set("cnpj", e.target.value)} placeholder="00.000.000/0000-00" /></Field>
            <Field label="E-mail institucional"><Input value={form.companyEmail || ""} onChange={(e) => set("companyEmail", e.target.value)} placeholder="contato@empresa.com" /></Field>
            <Field label="Telefone"><Input value={form.companyPhone || ""} onChange={(e) => set("companyPhone", e.target.value)} placeholder="(00) 00000-0000" /></Field>
            <Field label="Cidade"><Input value={form.companyCity || ""} onChange={(e) => set("companyCity", e.target.value)} placeholder="Cidade/UF" /></Field>
            <Field label="Site"><Input value={form.companySite || ""} onChange={(e) => set("companySite", e.target.value)} placeholder="www.empresa.com.br" /></Field>
            <Field label="Logo" hint="PNG, JPG ou WebP até 2 MB."><Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => handleLogo(e.target.files?.[0])} /></Field>
            <div className="md:col-span-2"><Field label="Endereço"><Input value={form.companyAddress || ""} onChange={(e) => set("companyAddress", e.target.value)} placeholder="Rua, número, bairro" /></Field></div>
            <Field label="Título do cabeçalho"><Input value={form.headerTitle || ""} onChange={(e) => set("headerTitle", e.target.value)} placeholder="Ex.: Relatório institucional" /></Field>
            <Field label="Subtítulo do cabeçalho"><Input value={form.headerSubtitle || ""} onChange={(e) => set("headerSubtitle", e.target.value)} placeholder="Ex.: Documento interno" /></Field>
            <Field label="Rodapé - linha 1"><Input value={form.footerLine1 || ""} onChange={(e) => set("footerLine1", e.target.value)} /></Field>
            <Field label="Rodapé - linha 2"><Input value={form.footerLine2 || ""} onChange={(e) => set("footerLine2", e.target.value)} /></Field>
            <div className="md:col-span-2"><Field label="Rodapé - linha 3"><TextArea rows={2} value={form.footerLine3 || ""} onChange={(e) => set("footerLine3", e.target.value)} /></Field></div>
            <Field label="Cor do cabeçalho"><Input type="color" value={form.headerColor || "#041238"} onChange={(e) => set("headerColor", e.target.value)} className="h-12 p-1" /></Field>
            <Field label="Texto do cabeçalho"><Input type="color" value={form.headerTextColor || "#FFFFFF"} onChange={(e) => set("headerTextColor", e.target.value)} className="h-12 p-1" /></Field>
            <Field label="Cor do rodapé"><Input type="color" value={form.footerColor || "#041238"} onChange={(e) => set("footerColor", e.target.value)} className="h-12 p-1" /></Field>
            <Field label="Texto do rodapé"><Input type="color" value={form.footerTextColor || "#FFFFFF"} onChange={(e) => set("footerTextColor", e.target.value)} className="h-12 p-1" /></Field>
            <Field label="Cor dos detalhes"><Input type="color" value={form.detailColor || "#D4AF37"} onChange={(e) => set("detailColor", e.target.value)} className="h-12 p-1" /></Field>
          </div>}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={saving}><UploadCloud size={16} /> {saving ? "Salvando..." : "Salvar configurações"}</Button>
            {(form.logoDataUrl || logoFile) && <Button type="button" variant="secondary" onClick={removeLogo}><Trash2 size={16} /> Remover logo</Button>}
            {saved && <span className="text-sm font-semibold text-green-700">Configurações salvas.</span>}
            {error && <span className="text-sm font-semibold text-red-700">{error}</span>}
          </div>
        </Card>
        <Card>
          <h2 className="text-lg font-bold text-brand">Prévia</h2>
          <div className="mt-5 rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <div className="rounded-2xl p-4" style={{ backgroundColor: form.headerColor || "#041238", borderBottom: `3px solid ${form.detailColor || "#D4AF37"}`, color: form.headerTextColor || "#FFFFFF" }}>
              {previewLogo ? <img src={previewLogo} className="mb-4 max-h-14 max-w-[180px] rounded bg-white/5 object-contain" alt="Logo da conta" /> : <div className="mb-4 flex h-14 w-36 items-center justify-center rounded-xl bg-white/10 text-white/60"><ImagePlus size={22} /></div>}
              <p className="font-bold">{form.headerTitle || form.companyName || "Título do documento"}</p>
              <p className="mt-1 text-xs opacity-75">{form.companyLegalName || form.headerSubtitle || "Razão social / subtítulo"}</p>
              <p className="mt-1 text-xs opacity-65">{form.cnpj || "CNPJ não informado"}</p>
            </div>
            <div className="mt-4 rounded-2xl p-3 text-center text-xs" style={{ backgroundColor: form.footerColor || "#041238", borderTop: `3px solid ${form.detailColor || "#D4AF37"}`, color: form.footerTextColor || "#FFFFFF" }}>
              <p>{form.footerLine1 || form.companyEmail || "Linha de rodapé principal"}</p>
              <p>{form.footerLine2 || form.companyPhone || "Linha de rodapé secundária"}</p>
              <p>{form.footerLine3 || form.companySite || "Site ou observação institucional"}</p>
            </div>
          </div>
        </Card>
      </form>
    </Shell>
  );
}
