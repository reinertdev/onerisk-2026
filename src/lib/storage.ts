import { deleteObject, ref, uploadBytes } from "firebase/storage";
import { storage } from "./firebase";

export type UploadedLogo = {
  logoPath: string;
};

function extensionFromFile(file: File) {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext && ["png", "jpg", "jpeg", "webp"].includes(ext)) return ext === "jpeg" ? "jpg" : ext;
  if (file.type === "image/jpeg") return "jpg";
  if (file.type === "image/webp") return "webp";
  return "png";
}

export async function uploadAccountLogo(uid: string, file: File): Promise<UploadedLogo> {
  const extension = extensionFromFile(file);
  const logoPath = `accounts/${uid}/branding/logo.${extension}`;
  const logoRef = ref(storage, logoPath);

  await uploadBytes(logoRef, file, {
    contentType: file.type || "image/png",
    customMetadata: { ownerUid: uid },
  });

  return { logoPath };
}

export async function deleteAccountLogo(logoPath?: string | null) {
  if (!logoPath) return;
  try {
    await deleteObject(ref(storage, logoPath));
  } catch {
    // A remoção da referência visual no Firestore não deve ser bloqueada
    // caso o arquivo já não exista no Storage.
  }
}
