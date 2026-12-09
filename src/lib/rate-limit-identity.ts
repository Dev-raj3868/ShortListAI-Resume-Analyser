export function normalizeTrustedRequestIp(ip: string | undefined): string | null {
  const normalized = ip?.trim();
  return normalized || null;
}