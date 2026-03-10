import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../lib/auth";

export default function LoginPage() {
  const { signIn, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setError(null);
    try {
      await signIn(email.trim());
      setSent(true);
    } catch {
      setError("Failed to send magic link. Please try again.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f]">
      <div className="w-full max-w-sm rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-8">
        <h1 className="mb-1 text-center text-2xl font-bold text-amber-500">
          KBros PM
        </h1>
        <p className="mb-6 text-center text-sm text-[#666]">
          Sign in to continue
        </p>

        {sent ? (
          <div className="rounded-lg bg-green-500/10 border border-green-500/30 p-4 text-center text-sm text-green-400">
            Check your email for the magic link
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-xs font-medium text-[#666]"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded border border-[#2a2a2a] bg-[#0f0f0f] px-3 py-2 text-sm text-[#f0f0f0] outline-none focus:border-amber-500"
              />
            </div>

            {error && (
              <p className="text-xs text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="w-full rounded bg-amber-500 px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Sending..." : "Send Magic Link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
