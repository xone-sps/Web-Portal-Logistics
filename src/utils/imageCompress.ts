/**
 * Shrinks an image until it fits under the ceiling the server actually accepts.
 *
 * Why this exists: `config.intake.max_file_bytes` is nginx's `client_max_body_size`,
 * not a validation rule. Going over it means nginx answers 413 with an HTML page that
 * cannot be parsed as JSON, so the user just sees "upload failed" with no reason.
 *
 * Ported from the Flutter app (CLAIM-CUSTOMER-WEB-API.md §3.6): quality steps
 * [85, 70, 55, 40], 0.9 headroom for the multipart envelope, and a 1600px long edge.
 * It stops at the FIRST quality that fits — the photos are damage evidence, and
 * squeezing until the damage is no longer visible is the same as uploading nothing.
 */

const QUALITY_STEPS = [0.85, 0.7, 0.55, 0.4];
const MAX_LONG_EDGE = 1600;
/** Leaves room for the multipart envelope around the file bytes. */
const HEADROOM = 0.9;

/**
 * Returns a file that fits, or `null` when even the lowest quality is too big.
 * A `null` must abort the whole upload: dropping one photo silently tends to drop
 * exactly the photo that showed the damage.
 */
export async function fitUnderCeiling(
  file: File,
  ceilingBytes: number
): Promise<File | null> {
  const target = Math.round(ceilingBytes * HEADROOM);
  if (file.size <= target) return file;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    // Not decodable as an image (or the browser refused) — let the caller reject it.
    return null;
  }

  try {
    const scale = Math.min(1, MAX_LONG_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    for (const quality of QUALITY_STEPS) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality)
      );
      if (blob && blob.size <= target) {
        return new File([blob], toJpegName(file.name), { type: "image/jpeg" });
      }
    }
    return null;
  } finally {
    bitmap.close();
  }
}

/** Re-encoding to JPEG means the extension has to follow, or the server rejects it. */
function toJpegName(name: string): string {
  return name.replace(/\.[^.]+$/, "") + ".jpg";
}

/**
 * Compresses a whole set. Returns `null` if ANY file cannot be made to fit, so the
 * caller can refuse the submission rather than send a partial set of evidence.
 */
export async function fitAllUnderCeiling(
  files: File[],
  ceilingBytes: number
): Promise<File[] | null> {
  const out: File[] = [];
  for (const file of files) {
    const fitted = await fitUnderCeiling(file, ceilingBytes);
    if (!fitted) return null;
    out.push(fitted);
  }
  return out;
}
