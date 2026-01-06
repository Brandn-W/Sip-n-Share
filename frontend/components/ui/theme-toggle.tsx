"use client";

import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useSyncExternalStore } from "react";

const themes = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor }
] as const;

// Hydration-safe mounted check using useSyncExternalStore
const emptySubscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, getSnapshot, getServerSnapshot);

  if (!mounted) {
    return (
      <div className="flex gap-2">
        {themes.map((t) => (
          <Button key={t.value} variant="outline" size="sm" className="w-24" disabled>
            <t.icon className="mr-2 h-4 w-4" />
            {t.label}
          </Button>
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      {themes.map((t) => (
        <Button key={t.value} variant={theme === t.value ? "default" : "outline"} size="sm" onClick={() => setTheme(t.value)} className="w-24">
          <t.icon className="mr-2 h-4 w-4" />
          {t.label}
        </Button>
      ))}
    </div>
  );
}
