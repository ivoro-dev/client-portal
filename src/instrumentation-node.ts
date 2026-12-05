import { readEnv } from "@/lib/env";

// Run once when the server starts, so a missing variable shows then and not on a client's first visit.
export function checkEnv() {
  try {
    readEnv();
  } catch (e) {
    // Throwing is not enough: Next keeps the server up and answers 500 to everything.
    console.error((e as Error).message);
    process.exit(1);
  }
}
