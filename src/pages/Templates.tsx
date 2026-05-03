import { useEffect, useState } from "react";
import { FileText, Wand2 } from "lucide-react";
import Shell from "../components/layout/Shell";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { Field, Input, TextArea } from "../components/ui/Input";
import { useAuth } from "../context/AuthContext";
import { exportDocumentPdf, mergeTemplateValues, renderTemplate, settingsToTemplateValues } from "../lib/pdf";
import { getAccountSettings, listAllowedTemplates, saveGeneratedDocument } from "../lib/firestore";
import type { AccountSettings, DocumentTemplate } from "../types/documentPlatform";

export default function Templates() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [selected, setSelected] = useState<DocumentTemplate | null>(null);
  const [settings, setSettings] = useState<AccountSettings | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([listAllowedTemplates(user.uid), getAccountSettings(user.uid)])
      .then(([tpls, cfg]) => {
        setTemplates(tpls);
        setSettings(cfg);
        if (tpls[0]) setSelected(tpls[0]);
      })
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!selected) return;
    const initial: Record<string, string> = {};
    selected.fields.forEach((f) => (initial[f.id] = values[f.id] || ""));
    setValues(initial);
  }, [selected?.id]);

  const settingsValues = settingsToTemplateValues(settings);
  const documentFields = selected?.fields.filter((field) => !(field.id in settingsValues)) || [];
  const previewValues = mergeTemplateValues(values, settings);

  async function exportPdf() {
    if (!selected || !user) return;
    await exportDocumentPdf({ template: selected, values, settings });
    await saveGeneratedDocument(user.uid, { templateId: selected.id, templateTitle: selected.title, values: previewValues });
  }

  return (
    <Shell title="Gerar documentos" subtitle="Preencha apenas os dados específicos do documento. Dados da empresa vêm das configurações.">
      <div className="grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="text-lg font-bold text-brand">Modelos liberados</h2><p className="mt-1 text-sm text-slate-500">A lista mostra os modelos disponíveis para sua conta.</p></div>
            <FileText className="text-brand-accent" />
          </div>
          {loading ? <p className="mt-6 text-sm text-slate-500">Carregando modelos...</p> : templates.length === 0 ? <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">Nenhum modelo foi liberado para esta conta. Entre em contato com o responsável pelo acesso.</div> : <div className="mt-5 space-y-3">{templates.map((template) => <button key={template.id} onClick={() => setSelected(template)} className={`w-full rounded-2xl border p-4 text-left transition ${selected?.id === template.id ? "border-brand bg-brand text-white shadow-lg shadow-brand/15" : "border-slate-200 bg-white hover:border-brand/30 hover:bg-slate-50"}`}><p className="font-bold">{template.title}</p><p className={`mt-1 text-sm leading-6 ${selected?.id === template.id ? "text-white/70" : "text-slate-500"}`}>{template.description || "Modelo sem descrição."}</p><span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${selected?.id === template.id ? "bg-white/10 text-brand-accent" : "bg-slate-100 text-slate-500"}`}>{template.category || "Geral"}</span></button>)}</div>}
        </Card>

        <Card>
          {!selected ? <div className="grid min-h-[420px] place-items-center text-center"><div><Wand2 className="mx-auto text-brand-accent" size={34} /><h2 className="mt-4 text-xl font-bold text-brand">Selecione um modelo</h2><p className="mt-2 text-sm text-slate-500">Os campos aparecerão aqui.</p></div></div> : <div>
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-accent">Documento</p><h2 className="mt-2 text-2xl font-bold text-brand">{selected.title}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{selected.description}</p></div><Button onClick={exportPdf}>Exportar PDF</Button></div>
            <div className="mt-7 rounded-3xl border border-slate-200 bg-white/70 p-4 text-sm leading-6 text-slate-600"><b className="text-brand">Dados automáticos:</b> empresa, razão social, CNPJ, e-mail, telefone, endereço, cidade, site, cabeçalho e rodapé são puxados das configurações da conta.</div>
            {documentFields.length === 0 ? <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Este modelo não possui campos manuais. Basta exportar o PDF.</div> : <div className="mt-5 grid gap-4 md:grid-cols-2">{documentFields.map((field) => <Field key={field.id} label={field.label}>{field.type === "textarea" ? <TextArea rows={4} placeholder={field.placeholder} value={values[field.id] || ""} onChange={(e) => setValues((old) => ({ ...old, [field.id]: e.target.value }))} required={field.required} /> : <Input type={field.type === "currency" ? "text" : field.type} placeholder={field.placeholder} value={values[field.id] || ""} onChange={(e) => setValues((old) => ({ ...old, [field.id]: e.target.value }))} required={field.required} />}</Field>)}</div>}
            <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-5"><p className="mb-3 text-sm font-bold text-brand">Prévia do texto</p><pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-slate-700">{renderTemplate(selected.content, previewValues)}</pre></div>
          </div>}
        </Card>
      </div>
    </Shell>
  );
}
