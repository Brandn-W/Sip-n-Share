"use client";

import * as React from "react";
import { SignIn } from "@/components/sign-in";
import { SignUp } from "@/components/sign-up";

export default function LoginPage() {
  const [mode, setMode] = React.useState<"signin" | "signup">("signin");
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSignIn = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // TODO: Implement sign in logic
      console.log("Sign in:", email, password);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (email: string, password: string, confirmPassword: string) => {
    setIsLoading(true);
    try {
      // TODO: Implement sign up logic
      console.log("Sign up:", email, password, confirmPassword);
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
