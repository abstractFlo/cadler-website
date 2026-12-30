/** Lets each visitor send `most` times within `span` ms. Addresses stay in memory, and no longer than that. */
export function makeLimit(most: number, span: number, now: () => number = Date.now) {
  const sent = new Map<string, number[]>();
  return (visitor: string): boolean => {
    const start = now() - span;
    for (const [address, times] of sent) {
      const recent = times.filter((time) => time > start);
      if (recent.length > 0) sent.set(address, recent);
      else sent.delete(address);
    }
    const times = sent.get(visitor) ?? [];
    if (times.length >= most) return false;
    sent.set(visitor, [...times, now()]);
    return true;
  };
}
