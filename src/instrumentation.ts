export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { ensureAuthSecret } = await import("@/lib/auth-secret");
    try {
      await ensureAuthSecret();
    } catch {
      // The first authenticated request retries; build can run without a database.
    }
  }
}
