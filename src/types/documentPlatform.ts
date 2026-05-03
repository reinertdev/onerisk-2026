export const ADMIN_EMAIL = "reinert.py@gmail.com";

export type Account = {
  id: string;
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  createdAt?: unknown;
  lastLoginAt?: unknown;
};

export type TemplateStatus = "active" | "draft";

export type TemplateFieldType = "text" | "textarea" | "date" | "currency" | "number";

export type TemplateField = {
  id: string;
  label: string;
  type: TemplateFieldType;
  placeholder?: string;
  required?: boolean;
};

export type DocumentTemplate = {
  id: string;
  title: string;
  description: string;
  category?: string;
  status: TemplateStatus;
  content: string;
  fields: TemplateField[];
  createdAt?: unknown;
  updatedAt?: unknown;
};

export type AccountSettings = {
  logoUrl?: string;
  logoPath?: string;
  logoDataUrl?: string; // compatibilidade com versões anteriores
  companyName?: string;
  companyLegalName?: string;
  cnpj?: string;
  companyEmail?: string;
  companyPhone?: string;
  companyAddress?: string;
  companyCity?: string;
  companySite?: string;
  headerTitle?: string;
  headerSubtitle?: string;
  footerLine1?: string;
  footerLine2?: string;
  footerLine3?: string;
  headerColor?: string;
  footerColor?: string;
  detailColor?: string;
  headerTextColor?: string;
  footerTextColor?: string;
  updatedAt?: unknown;
};

export type GeneratedDocument = {
  id: string;
  templateId: string;
  templateTitle: string;
  values: Record<string, string>;
  createdAt?: unknown;
};
