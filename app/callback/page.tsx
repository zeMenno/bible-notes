"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { useYouVersionStatus } from "@/app/providers";

// Import YouVersion SDK if available
let YouVersionAPIUsers: {
  handleAuthCallback: () => Promise<unknown>;
} | null = null;

try {
  const yvCore = require("@youversion/platform-core");
  YouVersionAPIUsers = yvCore.YouVersionAPIUsers;
} catch {
  // YouVersion SDK not available
}

type AuthState = "processing" | "success" | "error";

export default function CallbackPage() {
  const router = useRouter();
  const { isAvailable } = useYouVersionStatus();
  const [authState, setAuthState] = useState<AuthState>("processing");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    async function handleCallback() {
      // Check if we're in an OAuth callback (has state or error params)
      const urlParams = new URLSearchParams(window.location.search);
      const hasAuthParams = urlParams.has("state") || urlParams.has("error");
      const errorParam = urlParams.get("error");
      const errorDescription = urlParams.get("error_description");

      // If there's an error parameter, show error state
      if (errorParam) {
        setAuthState("error");
        setErrorMessage(errorDescription || errorParam || "Authentication failed");
        return;
      }

      // If no auth params and YouVersion is available, the provider will handle it
      // Just wait a moment and redirect
      if (!hasAuthParams) {
        // No callback params, redirect to home
        router.replace("/");
        return;
      }

      // If YouVersion SDK is available, it handles the callback automatically via the provider
      // We just need to wait for it to complete and then redirect
      if (isAvailable && YouVersionAPIUsers) {
        try {
          // The YouVersionAuthProvider in providers.tsx already calls handleAuthCallback
          // But we call it here as well to ensure it's processed
          await YouVersionAPIUsers.handleAuthCallback();
          setAuthState("success");
          
          // Redirect after a brief delay to show success
          setTimeout(() => {
            router.replace("/");
          }, 1500);
        } catch (err) {
          setAuthState("error");
          setErrorMessage(
            err instanceof Error ? err.message : "Authentication failed"
          );
        }
      } else {
        // YouVersion not available, redirect home
        router.replace("/");
      }
    }

    handleCallback();
  }, [router, isAvailable]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="relative">
        {/* Ambient glow effect */}
        <div className="absolute inset-0 blur-3xl opacity-30">
          <div className="w-64 h-64 bg-gradient-to-r from-amber-500 to-orange-600 rounded-full" />
        </div>

        {/* Main card */}
        <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-12 shadow-2xl">
          <div className="flex flex-col items-center gap-6 text-center">
            {authState === "processing" && (
              <>
                <div className="relative">
                  <Loader2 className="w-16 h-16 text-amber-500 animate-spin" />
                  <div className="absolute inset-0 blur-lg bg-amber-500/30 rounded-full animate-pulse" />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-slate-100 mb-2">
                    Completing Sign In
                  </h1>
                  <p className="text-slate-400">
                    Please wait while we finish authenticating...
                  </p>
                </div>
              </>
            )}

            {authState === "success" && (
              <>
                <div className="relative">
                  <CheckCircle2 className="w-16 h-16 text-emerald-500" />
                  <div className="absolute inset-0 blur-lg bg-emerald-500/30 rounded-full" />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-slate-100 mb-2">
                    Sign In Successful
                  </h1>
                  <p className="text-slate-400">
                    Redirecting you to your notes...
                  </p>
                </div>
              </>
            )}

            {authState === "error" && (
              <>
                <div className="relative">
                  <XCircle className="w-16 h-16 text-rose-500" />
                  <div className="absolute inset-0 blur-lg bg-rose-500/30 rounded-full" />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-slate-100 mb-2">
                    Authentication Failed
                  </h1>
                  <p className="text-slate-400 mb-4">{errorMessage}</p>
                  <button
                    onClick={() => router.replace("/")}
                    className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors"
                  >
                    Return Home
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

