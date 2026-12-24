// Stores uploaded PDFs on disk in frontend/data/uploads (never in public/, so nobody can open them by URL).
// Files get random names. The original file name is kept only in the database.
import "server-only";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR } from "./paths";

export const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

// Checks that the upload is a real PDF by looking at its content, not only its name.
export async function readPdf(file: unknown): Promise<{ bytes: Buffer; fileName: string } | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return { error: "Please choose a PDF file." };
  if (file.size > MAX_PDF_BYTES) return { error: "The file is too large. The maximum size is 5 MB." };

  const bytes = Buffer.from(await file.arrayBuffer());
  const startsLikePdf = bytes.subarray(0, 5).toString("latin1") === "%PDF-"; // every PDF starts with this
  const endsLikePdf = bytes.subarray(-1024).toString("latin1").includes("%%EOF"); // and ends with this
  if (!startsLikePdf || !endsLikePdf) return { error: "This is not a valid PDF file." };

  // Keep only safe characters from the original name (used for the download name).
  const fileName = path.basename(file.name).replace(/[^A-Za-z0-9._ -]/g, "_").slice(-100) || "file.pdf";
  return { bytes, fileName };
}

export async function storePdf(bytes: Buffer): Promise<string> {
  mkdirSync(UPLOAD_DIR, { recursive: true });
  const storedName = `${randomUUID()}.pdf`;
  await writeFile(path.join(UPLOAD_DIR, storedName), bytes);
  return storedName;
}

// storedName always comes from our database, but we check its shape anyway.
function pathFor(storedName: string): string {
  if (!/^[0-9a-f-]{36}\.pdf$/.test(storedName)) throw new Error("Bad file name");
  return path.join(UPLOAD_DIR, storedName);
}

export function readStoredPdf(storedName: string): Promise<Buffer> {
  return readFile(pathFor(storedName));
}

export async function deleteStoredPdf(storedName: string) {
  await unlink(pathFor(storedName)).catch(() => {}); // already gone is fine
}

// ---------- student photos (JPG or PNG, up to 2 MB, stored privately next to the PDFs) ----------
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB

// Checks that the upload is really a JPG or PNG by looking at its content, not at its name or the type the browser says.
export async function readPhoto(file: unknown): Promise<{ bytes: Buffer; ext: "jpg" | "png" } | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return { error: "Please choose a photo." };
  if (file.size > MAX_PHOTO_BYTES) return { error: "The photo is too large. The maximum size is 2 MB." };

  const bytes = Buffer.from(await file.arrayBuffer());
  const isPng = bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) && bytes.subarray(-12).includes("IEND");
  const isJpg = bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) && bytes.subarray(-2).equals(Buffer.from([0xff, 0xd9]));
  if (!isPng && !isJpg) return { error: "The photo must be a valid JPG or PNG file." };
  return { bytes, ext: isPng ? "png" : "jpg" };
}

export async function storePhoto(bytes: Buffer, ext: "jpg" | "png"): Promise<string> {
  mkdirSync(UPLOAD_DIR, { recursive: true });
  const storedName = `${randomUUID()}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, storedName), bytes);
  return storedName;
}

function photoPath(storedName: string): string {
  if (!/^[0-9a-f-]{36}\.(jpg|png)$/.test(storedName)) throw new Error("Bad file name");
  return path.join(UPLOAD_DIR, storedName);
}

export function readStoredPhoto(storedName: string): Promise<Buffer> {
  return readFile(photoPath(storedName));
}

export async function deleteStoredPhoto(storedName: string) {
  await unlink(photoPath(storedName)).catch(() => {});
}
