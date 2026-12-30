/** What the first bytes of a file say that it is, whatever its name and its sender claim. */
export type PictureType = "png" | "jpeg" | "webp";

export function findPictureType(file: Buffer): PictureType | null {
  if (file.subarray(0, 8).equals(Buffer.from("\x89PNG\r\n\x1a\n", "latin1"))) return "png";
  if (file.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpeg";
  const isWebp = file.toString("latin1", 0, 4) === "RIFF" && file.toString("latin1", 8, 12) === "WEBP";
  return isWebp ? "webp" : null;
}
