import { expect, test } from "bun:test";
import { buildCoverLetterPrintHtml } from "../lib/cover-letter-print.ts";
import { normalizeTrustedRequestIp } from "../lib/rate-limit-identity.ts";

test("cover letter print output treats every submitted value as text", () => {
  const payload = `<img src=x onerror="run()"> & 'quoted'`;
  const html = buildCoverLetterPrintHtml(
    { name: payload, email: payload, phone: payload },
    { company: payload, hiringManager: payload, companyLocation: payload },
    payload,
    "May 18, 2025",
  );
  const encoded = "&lt;img src=x onerror=&quot;run()&quot;&gt; &amp; &#39;quoted&#39;";

  expect(html).not.toContain(payload);
  expect(html.split(encoded)).toHaveLength(8);
});

test("request limits reject missing trusted network identity", () => {
  expect(normalizeTrustedRequestIp(" 203.0.113.8 ")).toBe("203.0.113.8");
  expect(normalizeTrustedRequestIp(undefined)).toBeNull();
});