"use client";

import * as React from "react";
import { SignIn } from "./sign-in";
import { SignUp } from "./sign-up";

interface AuthFormProps {
  defaultMode?: "signin" | "signup";
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string, confirmPassword: string) => Promise<void>;
  isLoading?: boolean;
}

export function AuthForm({
  defaultMode = "signin",
  onSignIn,
  onSignUp,
  isLoading = false,
}: AuthFormProps) {
  const [mode, setMode] = React.useState<"signin" | "signup">(defaultMode);

  return (
    <div className="w-full">
      {mode === "signin" ? (
        <SignIn
          onSubmit={onSignIn}
          onSwitchToSignUp={() => setMode("signup")}
          isLoading={isLoading}
        />
      ) : (
        <SignUp
          onSubmit={onSignUp}
          onSwitchToSignIn={() => setMode("signin")}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
