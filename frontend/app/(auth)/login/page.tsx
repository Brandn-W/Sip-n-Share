"use client";

import * as React from "react";
import { SignIn } from "@/components/sign-in";
import { SignUp } from "@/components/sign-up";
import { authAtom } from "@/atoms/auth";
import { useSetAtom } from "jotai/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BACKEND_URL } from "@/config";

export default function LoginPage() {
  const [mode, setMode] = React.useState<"signin" | "signup">("signin");
  const [isLoading, setIsLoading] = React.useState(false);
  const setAuth = useSetAtom(authAtom);
  const router = useRouter();
  const handleSignIn = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      console.log("[Login] data:", data);
      if (data.result === true) {
        setAuth(data.body);
        router.push("/");
      } else {
        toast.error(data.msg);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (username: string, password: string, confirmPassword: string) => {
    setIsLoading(true);

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/user/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      console.log("[Register] data:", data);

      if (data.result === true) {
        setAuth(data.body);
        router.push("/");
      } else {
        toast.error(data.msg);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex flex-col items-center justify-center gap-8 p-8 min-h-screen">
      <div className="w-full max-w-md">
        {mode === "signin" ? (
          <SignIn
            onSubmit={handleSignIn}
            onSwitchToSignUp={() => setMode("signup")}
            isLoading={isLoading}
          />
        ) : (
          <SignUp
            onSubmit={handleSignUp}
            onSwitchToSignIn={() => setMode("signin")}
            isLoading={isLoading}
          />
        )}
      </div>
    </main>
  );
}
