import { getDocumentAsync } from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { isAvailableAsync, shareAsync } from "expo-sharing";

export async function exportTextFile(fileName: string, text: string): Promise<void> {
  const file = new File(Paths.cache, fileName);
  if (file.exists) file.delete();
  file.create();
  file.write(text);
  if (!(await isAvailableAsync())) throw new Error("Sharing is not available on this device");
  await shareAsync(file.uri, { mimeType: "application/json", UTI: "public.json" });
}

/** Resolves to null when the parent cancels. */
export async function pickTextFile(): Promise<string | null> {
  // Android file providers often report .json files as application/octet-stream.
  const result = await getDocumentAsync({
    type: "*/*",
    copyToCacheDirectory: true,
    multiple: false,
  });
  const asset = result.canceled ? undefined : result.assets[0];
  return asset ? new File(asset.uri).text() : null;
}
