import { getDocumentAsync } from "expo-document-picker";

export async function exportTextFile(fileName: string, text: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/** Resolves to null when the parent cancels. */
export async function pickTextFile(): Promise<string | null> {
  const result = await getDocumentAsync({ type: ["application/json", ".json"], multiple: false });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  return asset.file ? asset.file.text() : (await fetch(asset.uri)).text();
}
