"use client";

import { useRequireAuth } from "@/hooks/use-require-auth";
import { useSetAtom } from "jotai/react";
import { authAtom } from "@/atoms/auth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MOCK_API_URL } from "@/config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut, Palette } from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const setAuth = useSetAtom(authAtom);
  const router = useRouter();
  useRequireAuth();

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${MOCK_API_URL}/user/logout`, {
        method: "POST",
      });

      const data = await response.json();
      if (data.result === true) {
        setAuth(null);
        toast.success("Signed out successfully");
        router.push("/login");
      } else {
        toast.error(data.msg || "Failed to sign out");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Header */}
      <div className="flex h-14 items-center gap-4 px-4">
        <h1 className="text-lg font-semibold">Settings</h1>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-auto p-4">
        <div className="mx-auto max-w-2xl space-y-4">
          {/* Appearance Card */}
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize how the app looks and feels</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <Palette className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm font-medium">Theme</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Choose your preferred color theme
                    </p>
                  </div>
                  <ThemeToggle />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Card */}
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
              <CardDescription>Manage your account settings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-medium">Sign Out</p>
                    <p className="text-sm text-muted-foreground">Sign out of your account</p>
                  </div>
                  <Button variant="outline" onClick={handleSignOut} disabled={isLoading}>
                    <LogOut className="mr-2 h-4 w-4" />
                    {isLoading ? "Signing out..." : "Sign Out"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
