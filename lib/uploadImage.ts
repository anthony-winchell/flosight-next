// Photo uploads from the admin dashboard.
//
// Drone originals can be 120 megapixels and 38 MB, far more than the API's
// small server can process (and slow to upload from a phone). So the
// browser shrinks each photo first: decode it, draw it onto a canvas at
// most 2400 px on the long edge, and export a ~1 MB JPEG. The server then
// re-encodes that copy, which is what strips GPS and other metadata.
import axios from "axios";

import { api } from "@/lib/api";
import type { ImageRef } from "@/lib/content";
import { fitWithin } from "@/lib/imageSize";

const MAX_EDGE = 2400;
const JPEG_QUALITY = 0.85;

const HEIC_MESSAGE =
  "iPhone HEIC photos aren't supported yet. Export the photo as a JPEG and try again.";
const TYPE_MESSAGE = "Upload a JPEG or PNG photo.";
const DECODE_MESSAGE =
  "This photo is too large for this browser. Try a desktop browser or export a smaller copy.";
const EXPIRED_MESSAGE =
  "Your login expired. Log in again in another tab, then try again.";

// An error whose message is safe to show the owner as-is.
class UploadError extends Error {}

function isHeic(file: File): boolean {
  return (
    file.type === "image/heic" ||
    file.type === "image/heif" ||
    /\.hei[cf]$/i.test(file.name)
  );
}

// Shrinks a photo to a JPEG at most 2400 px on its long edge.
export async function resizeForUpload(file: File): Promise<Blob> {
  if (isHeic(file)) throw new UploadError(HEIC_MESSAGE);
  if (file.type !== "image/jpeg" && file.type !== "image/png") {
    throw new UploadError(TYPE_MESSAGE);
  }

  let bitmap: ImageBitmap;
  try {
    // Decodes the file and applies its EXIF rotation, so phone photos
    // taken sideways come out upright.
    bitmap = await createImageBitmap(file);
  } catch {
    throw new UploadError(DECODE_MESSAGE);
  }

  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_EDGE);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new UploadError(DECODE_MESSAGE);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, width, height);

    // toBlob uses a callback; wrap it in a Promise so we can await it.
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY),
    );
    if (!blob) throw new UploadError(DECODE_MESSAGE);
    return blob;
  } finally {
    bitmap.close(); // frees the decoded pixels right away
  }
}

// Shrinks and uploads a photo; returns the stored image.
export async function uploadImage(file: File): Promise<ImageRef> {
  const blob = await resizeForUpload(file);
  const form = new FormData();
  form.append("file", blob, "photo.jpg");
  const res = await api.post<ImageRef>("/api/admin/images", form);
  return res.data;
}

// A message for the owner from any error an upload or admin save can throw.
export function uploadErrorMessage(err: unknown): string {
  if (err instanceof UploadError) return err.message;
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const apiMessage = (err.response?.data as { error?: string } | undefined)?.error;
    if (status === 401) return EXPIRED_MESSAGE;
    // The API's own messages for these are written to be shown as-is
    // (bad photo, too large, address already used).
    if ((status === 400 || status === 409 || status === 413) && apiMessage) {
      return capitalize(apiMessage) + ".";
    }
    if (!err.response) return "Can't reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
