/** In ms: who sends slower than this would hold a place that others wait for. */
const longestReading = 120_000;

/** The body of a request, or null where it has more bytes than that or takes too long to come. */
export async function readBody(
  request: Request,
  most: number,
  longest = longestReading,
): Promise<Buffer<ArrayBuffer> | null> {
  const parts: Uint8Array[] = [];
  let length = 0;
  let isTooSlow = false;
  const reader = request.body?.getReader();
  const deadline = setTimeout(() => {
    isTooSlow = true;
    // ends the read that is waiting
    reader?.cancel().catch(() => {});
  }, longest);
  try {
    for (let part = await reader?.read(); part?.value; part = await reader?.read()) {
      length += part.value.length;
      if (length > most) {
        await reader?.cancel();
        return null;
      }
      parts.push(part.value);
    }
  } finally {
    clearTimeout(deadline);
  }
  return isTooSlow ? null : Buffer.concat(parts);
}
