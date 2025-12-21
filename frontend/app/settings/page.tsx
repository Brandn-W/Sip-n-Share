"use client";

import * as React from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/feed";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useSetAtom } from "jotai/react";
import { authAtom } from "@/atoms/auth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MOCK_API_URL } from "@/config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut } from "lucide-react";
import { useState } from "react";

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
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* Header */}
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold">Settings</h1>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-auto p-4">
          <div className="mx-auto max-w-2xl">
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
      </SidebarInset>
    </SidebarProvider>
  );
}
