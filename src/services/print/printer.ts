/** The browser print dialog saves to PDF itself, so no separate share action on the web. */
export const canSharePdf = false;

/** Prints through a hidden iframe so the app page itself is never printed. */
export async function printHtml(html: string): Promise<void> {
  document.querySelector("iframe[data-print-kit]")?.remove();
  const frame = document.createElement("iframe");
  frame.setAttribute("data-print-kit", "");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  const loaded = new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
  frame.srcdoc = html;
  document.body.appendChild(frame);
  await loaded;
  const view = frame.contentWindow;
  if (!view) throw new Error("print frame has no window");
  view.focus();
  view.print();
}

export async function sharePdf(_html: string): Promise<void> {
  throw new Error("sharePdf is not available on the web");
}
