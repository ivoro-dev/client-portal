export async function register() {
  // Node only: the check uses process.exit, which the Edge runtime lacks.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    (await import("./instrumentation-node")).checkEnv();
  }
}
