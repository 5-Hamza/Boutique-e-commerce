export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { ensureAuthSecret } = await import("@/lib/auth-secret");
    try {
      await ensureAuthSecret();
    } catch {
      // La première requête authentifiée réessaie ; le build peut tourner sans base.
    }
  }
}
