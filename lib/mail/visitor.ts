import { isIPv6 } from "node:net";

/** The first four of the eight groups of an IPv6 address: one connection has all addresses that begin with them. */
function findNetwork(address: string): string {
  const [start = "", end] = address.toLowerCase().split("::");
  const first = start.split(":").filter(Boolean);
  const last = (end ?? "").split(":").filter(Boolean);
  const gap = end === undefined ? 0 : 8 - first.length - last.length;
  const groups = [...first, ...Array<string>(gap).fill("0"), ...last];
  return groups.slice(0, 4).map((group) => Number.parseInt(group, 16).toString(16)).join(":");
}

/** By what visitors are told apart. The reverse proxy writes the address there itself, whatever the visitor sent. */
export function nameVisitor(request: Request): string {
  const address = request.headers.get("x-forwarded-for")?.trim() ?? "";
  // one with a dot is an IPv4 address in the clothes of the other kind
  return isIPv6(address) && !address.includes(".") ? findNetwork(address) : address;
}
