import "server-only";
import { readStoredPdf } from "@/data/files";

// Sends a stored PDF to the browser. download=true saves it, otherwise it opens in the browser tab.
export async function pdfResponse(storedName: string, fileName: string, download: boolean): Promise<Response> {
  let bytes: Buffer;
  try {
    bytes = await readStoredPdf(storedName);
  } catch {
    return new Response("File not found", { status: 404 });
  }
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${fileName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
