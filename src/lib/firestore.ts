import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Account, AccountSettings, DocumentTemplate, GeneratedDocument } from "../types/documentPlatform";

const clean = <T extends Record<string, unknown>>(obj: T): T => {
  const copy = { ...obj };
  Object.keys(copy).forEach((key) => copy[key] === undefined && delete copy[key]);
  return copy;
};

export async function listAccounts() {
  const snap = await getDocs(query(collection(db, "accounts"), orderBy("email", "asc")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Account[];
}

export async function listAllTemplates() {
  const snap = await getDocs(query(collection(db, "templates"), orderBy("title", "asc")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as DocumentTemplate[];
}

export async function listActiveTemplates() {
  const snap = await getDocs(query(collection(db, "templates"), where("status", "==", "active"), orderBy("title", "asc")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as DocumentTemplate[];
}

export async function getTemplate(templateId: string) {
  const snap = await getDoc(doc(db, "templates", templateId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as DocumentTemplate;
}

export async function saveTemplate(template: Partial<DocumentTemplate> & Pick<DocumentTemplate, "title" | "content" | "fields" | "status">) {
  const payload = clean({
    title: template.title,
    description: template.description || "",
    category: template.category || "Geral",
    status: template.status,
    content: template.content,
    fields: template.fields,
    updatedAt: serverTimestamp(),
  });
  if (template.id) {
    await updateDoc(doc(db, "templates", template.id), payload);
    return template.id;
  }
  const created = await addDoc(collection(db, "templates"), { ...payload, createdAt: serverTimestamp() });
  return created.id;
}

export async function deleteTemplate(templateId: string) {
  await deleteDoc(doc(db, "templates", templateId));
}

export async function getAccountSettings(uid: string) {
  const snap = await getDoc(doc(db, "accounts", uid, "private", "settings"));
  return snap.exists() ? (snap.data() as AccountSettings) : null;
}

export async function saveAccountSettings(uid: string, settings: AccountSettings) {
  await setDoc(doc(db, "accounts", uid, "private", "settings"), clean({ ...settings, updatedAt: serverTimestamp() }), { merge: true });
}

export async function listTemplateAccess(uid: string) {
  const snap = await getDocs(collection(db, "accounts", uid, "templateAccess"));
  return new Set(snap.docs.map((d) => d.id));
}

export async function setTemplateAccess(uid: string, templateId: string, enabled: boolean) {
  const ref = doc(db, "accounts", uid, "templateAccess", templateId);
  if (enabled) {
    await setDoc(ref, { templateId, enabled: true, assignedAt: serverTimestamp() });
  } else {
    await deleteDoc(ref);
  }
}

export async function listAllowedTemplates(uid: string) {
  const access = await listTemplateAccess(uid);
  const templates = await Promise.all(Array.from(access).map((templateId) => getTemplate(templateId)));
  return templates
    .filter((template): template is DocumentTemplate => Boolean(template && template.status === "active"))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export async function saveGeneratedDocument(uid: string, data: Omit<GeneratedDocument, "id" | "createdAt">) {
  await addDoc(collection(db, "accounts", uid, "documents"), clean({ ...data, createdAt: serverTimestamp() }));
}
