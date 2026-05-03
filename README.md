# OneRisk Documentos

Projeto migrado para uma plataforma de geração de documentos com autenticação, modelos liberados por conta, configurações institucionais e exportação em PDF.

## Principais recursos

- Login com Google.
- Login e cadastro com e-mail e senha.
- Modelos globais criados na área administrativa.
- Liberação de modelos por conta já cadastrada.
- Configurações institucionais por conta: logo, razão social, CNPJ, cabeçalho, rodapé e contatos.
- Upload de logo no Firebase Storage, com uso da logo nos PDFs exportados.
- Exportação de documentos em PDF usando os dados da conta e os campos do modelo.
- `/admin` restrito ao e-mail `reinert.py@gmail.com`.

## Configuração local

Copie `.env.example` para `.env` e preencha com as credenciais web do Firebase:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

Depois execute:

```bash
npm install
npm run dev
```

## Estrutura principal

```txt
accounts/{uid}
  email
  displayName
  photoURL
  createdAt
  lastLoginAt

accounts/{uid}/private/settings
  companyName
  companyLegalName
  cnpj
  companyEmail
  companyPhone
  companyAddress
  companyCity
  companySite
  headerTitle
  headerSubtitle
  footerLine1
  footerLine2
  footerLine3
  logoUrl
  logoPath

accounts/{uid}/templateAccess/{templateId}
  templateId
  enabled
  assignedAt

accounts/{uid}/documents/{documentId}
  templateId
  templateTitle
  values
  createdAt

templates/{templateId}
  title
  description
  category
  status
  content
  fields
```

## Storage

A logo da conta é enviada para:

```txt
accounts/{uid}/branding/logo.{png|jpg|webp}
```

A URL pública gerada pelo Storage é salva em `accounts/{uid}/private/settings.logoUrl`.


## CORS do Firebase Storage

A exportação em PDF usa uma cópia otimizada da logo salva junto às configurações da conta. Para logos antigas, previews e leituras diretas do Storage no navegador, aplique também a configuração de CORS do bucket.

O arquivo `cors.storage.json` já está incluído neste projeto. No terminal, execute:

```bash
gcloud config set project onerisk
gcloud storage buckets update gs://onerisk.firebasestorage.app --cors-file=cors.storage.json
```

Para conferir se a configuração foi aplicada:

```bash
gcloud storage buckets describe gs://onerisk.firebasestorage.app --format="default(cors_config)"
```

Se a logo já havia sido enviada antes desta versão, reenvie a logo uma vez em **Configurações** para salvar também a versão otimizada usada pelo PDF.

## Deploy

Antes do deploy, habilite no Firebase Console:

1. Authentication com Google.
2. Authentication com e-mail/senha.
3. Firestore Database.
4. Firebase Storage.

Depois publique:

```bash
npm run build
firebase deploy --only hosting,firestore:rules,storage
```


## Atualização desta versão

- A exportação em PDF lê a logo pelo caminho salvo no Storage e converte a imagem para PNG antes de inserir no arquivo.
- A página de configurações permite escolher a cor do cabeçalho, do rodapé e das linhas de detalhe.
- A página inicial foi simplificada para comunicação institucional.
