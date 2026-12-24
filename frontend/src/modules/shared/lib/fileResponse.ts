import "server-only";
import { readStoredPdf, readStoredPhoto } from "@/data/files";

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

// Sends a stored student photo (never cached, shown inside the page only).
export async function imageResponse(storedName: string): Promise<Response> {
  let bytes: Buffer;
  try {
    bytes = await readStoredPhoto(storedName);
  } catch {
    return new Response("File not found", { status: 404 });
  }
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": storedName.endsWith(".png") ? "image/png" : "image/jpeg",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
