import type * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import Shell from "../components/layout/Shell";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { Field, Input, TextArea } from "../components/ui/Input";
import { deleteTemplate, listAccounts, listAllTemplates, listTemplateAccess, saveTemplate, setTemplateAccess } from "../lib/firestore";
import type { Account, DocumentTemplate, TemplateField, TemplateFieldType } from "../types/documentPlatform";

const emptyTemplate: Omit<DocumentTemplate, "id"> & { id?: string } = {
  title: "",
  description: "",
  category: "Geral",
  status: "active",
  content: "",
  fields: [],
};

const sampleContent = `1. Identificação\n\nEmpresa: {{empresa}}\nRazão Social: {{razaoSocial}}\nCNPJ: {{cnpj}}\nCidade: {{cidade}}\nData: {{data}}\n\n2. Descrição\n\n{{descricao}}\n\n3. Conclusão\n\n{{conclusao}}`;

export default function Admin() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [access, setAccess] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<typeof emptyTemplate>({ ...emptyTemplate, content: sampleContent, fields: [
    { id: "data", label: "Data", type: "date" },
    { id: "descricao", label: "Descrição", type: "textarea" },
    { id: "conclusao", label: "Conclusão", type: "textarea" },
  ] });
  const [saved, setSaved] = useState("");

  async function refresh() {
    const [accs, tpls] = await Promise.all([listAccounts(), listAllTemplates()]);
    setAccounts(accs);
    setTemplates(tpls);
    if (!selectedAccount && accs[0]) setSelectedAccount(accs[0].id);
  }

  useEffect(() => { refresh(); }, []);
  useEffect(() => {
    if (!selectedAccount) return;
    listTemplateAccess(selectedAccount).then(setAccess);
  }, [selectedAccount]);

  const fieldJson = useMemo(() => JSON.stringify(editing.fields, null, 2), [editing.fields]);

  function updateFieldJson(value: string) {
    try {
      const parsed = JSON.parse(value) as TemplateField[];
      setEditing((old) => ({ ...old, fields: parsed }));
    } catch {
      setEditing((old) => ({ ...old, fields: old.fields }));
    }
  }

  async function submitTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!editing.title.trim() || !editing.content.trim()) return;
    await saveTemplate(editing as DocumentTemplate);
    setSaved("Modelo salvo.");
    setEditing({ ...emptyTemplate, content: sampleContent, fields: [] });
    await refresh();
    setTimeout(() => setSaved(""), 2200);
  }

  async function toggle(templateId: string, enabled: boolean) {
    if (!selectedAccount) return;
    await setTemplateAccess(selectedAccount, templateId, enabled);
    const next = new Set(access);
    enabled ? next.add(templateId) : next.delete(templateId);
    setAccess(next);
  }

  return (
    <Shell title="Administrador" subtitle="Área de criação e liberação de modelos.">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
        <Card>
          <div className="flex items-center justify-between"><div><h2 className="text-lg font-bold text-brand">Modelos disponíveis</h2><p className="mt-1 text-sm text-slate-500">Crie modelos com variáveis no formato {"{{campo}}"}. Dados institucionais, como empresa, razão social e CNPJ, vêm das configurações da conta.</p></div><Plus className="text-brand-accent" /></div>
          <form onSubmit={submitTemplate} className="mt-6 grid gap-4 md:grid-cols-2">
            <Field label="Título"><Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required /></Field>
            <Field label="Categoria"><Input value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} /></Field>
            <Field label="Status"><select className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as "active" | "draft" })}><option value="active">Ativo</option><option value="draft">Rascunho</option></select></Field>
            <Field label="Descrição"><Input value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
            <div className="md:col-span-2"><Field label="Conteúdo do template"><TextArea rows={10} value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} required /></Field></div>
            <div className="md:col-span-2"><Field label="Campos manuais do formulário em JSON" hint='Use apenas campos específicos do documento. Ex.: [{"id":"data","label":"Data","type":"date"}]'><TextArea rows={8} defaultValue={fieldJson} onBlur={(e) => updateFieldJson(e.target.value)} /></Field></div>
            <div className="md:col-span-2"><Button type="submit"><Save size={16} /> Salvar modelo</Button>{saved && <span className="ml-3 text-sm font-semibold text-green-700">{saved}</span>}</div>
          </form>
          <div className="mt-8 space-y-3">{templates.map((template) => <div key={template.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:flex-row md:items-center md:justify-between"><div><p className="font-bold text-brand">{template.title}</p><p className="text-sm text-slate-500">{template.category} · {template.status}</p></div><div className="flex gap-2"><Button type="button" variant="secondary" onClick={() => setEditing(template)}>Editar</Button><Button type="button" variant="danger" onClick={async () => { await deleteTemplate(template.id); await refresh(); }}><Trash2 size={16} /></Button></div></div>)}</div>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-brand">Liberar modelos por conta</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Somente contas que já acessaram o sistema aparecem aqui. Selecione uma conta e marque os modelos disponíveis para ela.</p>
          <div className="mt-5"><Field label="Conta"><select className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" value={selectedAccount} onChange={(e) => setSelectedAccount(e.target.value)}>{accounts.map((account) => <option key={account.id} value={account.id}>{account.email}</option>)}</select></Field></div>
          <div className="mt-6 space-y-3">{templates.map((template) => <label key={template.id} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4"><input type="checkbox" className="mt-1 h-4 w-4" checked={access.has(template.id)} onChange={(e) => toggle(template.id, e.target.checked)} /><span><span className="block font-bold text-brand">{template.title}</span><span className="text-sm text-slate-500">{template.description || "Sem descrição"}</span></span></label>)}</div>
        </Card>
      </div>
    </Shell>
  );
}
