"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { User, LogOut, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useYouVersionStatus } from "@/app/providers";

// Try to import YouVersion components
let YouVersionAuthButton: React.ComponentType<{
  permissions?: string[];
  redirectUrl?: string;
  mode?: "auto" | "signIn" | "signOut";
}> | null = null;

let useYVAuth: (() => {
  auth: { isAuthenticated: boolean; isLoading: boolean };
  userInfo: { name?: string; email?: string } | null;
  signOut: () => void;
}) | null = null;

let SignInWithYouVersionPermission: { bibles: string } | null = null;

// Dynamic import to handle cases where SDK isn't available
try {
  const yvUI = require("@youversion/platform-react-ui");
  YouVersionAuthButton = yvUI.YouVersionAuthButton;
  useYVAuth = yvUI.useYVAuth;
  SignInWithYouVersionPermission = yvUI.SignInWithYouVersionPermission;
} catch {
  // YouVersion SDK not available
}

function DemoModeButton() {
  return (
    <Button variant="outline" size="sm" disabled className="gap-2">
      <User className="h-4 w-4" />
      <span className="text-xs">Demo Mode</span>
    </Button>
  );
}

export function AuthButton() {
  const [mounted, setMounted] = useState(false);
  const { isAvailable } = useYouVersionStatus();
  const redirectUrl = process.env.NEXT_PUBLIC_REDIRECT_URI || "http://localhost:3000/callback";

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="sm" disabled>
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    );
  }

  // If YouVersion provider is not available (no app key), show demo mode
  if (!isAvailable || !YouVersionAuthButton || !useYVAuth || !SignInWithYouVersionPermission) {
    return <DemoModeButton />;
  }

  return <YouVersionAuthWrapper redirectUrl={redirectUrl} />;
}

function YouVersionAuthWrapper({ redirectUrl }: { redirectUrl: string }) {
  // Safe to call the hook since we've verified the provider is available
  const { auth, userInfo, signOut } = useYVAuth!();

  if (auth.isLoading) {
    return (
      <Button variant="ghost" size="sm" disabled>
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    );
  }

  if (!auth.isAuthenticated) {
    return (
      <YouVersionAuthButton
        permissions={[SignInWithYouVersionPermission!.bibles]}
        redirectUrl={redirectUrl}
        mode="signIn"
      />
    );
  }

  // User is authenticated - show dropdown
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <User className="h-4 w-4" />
          <span className="text-sm max-w-[120px] truncate">
            {userInfo?.name || "User"}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col">
            <span className="font-medium">{userInfo?.name || "User"}</span>
            {userInfo?.email && (
              <span className="text-xs text-muted-foreground font-normal">
                {userInfo.email}
              </span>
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut} className="text-destructive cursor-pointer">
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
