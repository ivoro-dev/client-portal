// The portal's server environment. Checked once on start (src/instrumentation.ts) and on every read.
// Add new variables here and in .env.example. Server only: it holds the API secret.

export function readEnv(source: Record<string, string | undefined> = process.env) {
  const coreUrl = source.CORE_API_URL?.trim() ?? "";
  const apiSecret = source.PORTAL_API_SECRET?.trim() ?? "";

  const problems: string[] = [];
  if (!coreUrl) problems.push("CORE_API_URL is not set.");
  else if (!/^https?:\/\//.test(coreUrl) || !URL.canParse(coreUrl)) {
    problems.push("CORE_API_URL must be a full http or https address.");
  }
  if (!apiSecret) problems.push("PORTAL_API_SECRET is not set.");
  if (problems.length) throw new Error(`Check .env.local (see .env.example). ${problems.join(" ")}`);

  return { coreUrl: coreUrl.replace(/\/+$/, ""), apiSecret };
}
