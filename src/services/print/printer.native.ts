import { printAsync, printToFileAsync } from "expo-print";
import { isAvailableAsync, shareAsync } from "expo-sharing";

export const canSharePdf = true;

// expo-print defaults to US Letter; A4 at 72 points per inch. The kit draws its own margins.
const A4 = { width: 595, height: 842, margins: { left: 0, top: 0, right: 0, bottom: 0 } };

export async function printHtml(html: string): Promise<void> {
  await printAsync({ html, ...A4 });
}

export async function sharePdf(html: string): Promise<void> {
  const { uri } = await printToFileAsync({ html, ...A4 });
  if (!(await isAvailableAsync())) throw new Error("Sharing is not available on this device");
  await shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf" });
}
