import { lookup } from "node:dns/promises";
import { request } from "node:https";
import { isIP } from "node:net";
import { PermanentError } from "./config";

export function publicAddress(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return !(
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && (b === 168 || b === 0)) ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 198 && (b === 18 || b === 19))
    );
  }
  if (isIP(ip) === 6)
    return (
      /^2[0-9a-f]{3}:/i.test(ip) &&
      !ip.toLowerCase().startsWith("2001:db8:") &&
      !ip.toLowerCase().startsWith("2002:") &&
      !ip.toLowerCase().startsWith("2001:0:")
    );
  return false;
}
export function publicUrl(raw: string): URL {
  const url = new URL(raw);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    (url.port && url.port !== "443") ||
    url.hostname === "localhost" ||
    url.hostname.endsWith(".local") ||
    isIP(url.hostname.replace(/[\[\]]/g, ""))
  )
    throw new PermanentError(
      "Only public HTTPS hostnames on port 443 are allowed",
    );
  return url;
}
// Pin the validated DNS result into TLS's lookup: no DNS-rebinding gap and no redirects.
export async function fetchPermittedJson(
  raw: string,
  maxBytes = 1000000,
  headers: Record<string, string> = {},
): Promise<unknown> {
  const url = publicUrl(raw);
  const addresses = await lookup(url.hostname, { all: true });
  if (!addresses.length || addresses.some((a) => !publicAddress(a.address)))
    throw new PermanentError(
      "Source resolves to a private or reserved network",
    );
  const pinned = addresses[0];
  return new Promise((resolve, reject) => {
    const req = request(
      url,
      {
        method: "GET",
        family: pinned.family,
        headers: {
          Accept: "application/json",
          "User-Agent": "DeleDevBusinessDevelopment/1.0 (+https://deledev.com)",
          ...headers,
        },
        lookup: (_hostname, _options, callback) =>
          callback(null, pinned.address, pinned.family),
      },
      (res) => {
        if (
          res.statusCode !== 200 ||
          !res.headers["content-type"]?.includes("json")
        ) {
          res.resume();
          reject(
            new Error(
              `Source must return JSON with HTTP 200 (${res.statusCode})`,
            ),
          );
          return;
        }
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > maxBytes)
            req.destroy(
              new PermanentError("Source response exceeds size limit"),
            );
          else chunks.push(chunk);
        });
        res.on("error", reject);
        res.on("end", () => {
          try {
            resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
          } catch {
            reject(new Error("Source returned invalid JSON"));
          }
        });
      },
    );
    const deadline = setTimeout(
      () => req.destroy(new Error("Source request deadline exceeded")),
      20000,
    );
    req.once("close", () => clearTimeout(deadline));
    req.setTimeout(20000, () =>
      req.destroy(new Error("Source request timed out")),
    );
    req.on("error", reject);
    req.end();
  });
}
