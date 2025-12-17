"use client";

import { ReactNode, createContext, useContext } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { YouVersionProvider } from "@youversion/platform-react-ui";

// Context to track if YouVersion is available
const YouVersionStatusContext = createContext<{ isAvailable: boolean }>({ isAvailable: false });

export function useYouVersionStatus() {
  return useContext(YouVersionStatusContext);
}

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const appKey = process.env.NEXT_PUBLIC_YV_APP_KEY || "";
  const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_URI || "http://localhost:3000/callback";
console.log(appKey, redirectUri);
  // If no app key, render without YouVersion provider (fallback mode)
  if (!appKey) {
    return (
      <YouVersionStatusContext.Provider value={{ isAvailable: false }}>
        <TooltipProvider delayDuration={300}>
          {children}
        </TooltipProvider>
      </YouVersionStatusContext.Provider>
    );
  }

  return (
    <YouVersionProvider
      appKey={appKey}
      includeAuth={true}
      authRedirectUrl={redirectUri}
    >
      <YouVersionStatusContext.Provider value={{ isAvailable: true }}>
        <TooltipProvider delayDuration={300}>
          {children}
        </TooltipProvider>
      </YouVersionStatusContext.Provider>
    </YouVersionProvider>
  );
}
