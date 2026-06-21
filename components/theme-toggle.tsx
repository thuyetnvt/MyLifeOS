"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type ThemeToggleProps = {
  compact?: boolean;
};

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("mylifeos-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const shouldUseDark = savedTheme ? savedTheme === "dark" : prefersDark;

    document.documentElement.classList.toggle("dark", shouldUseDark);
    setDarkMode(shouldUseDark);
  }, []);

  function toggleTheme() {
    const nextDarkMode = !darkMode;
    document.documentElement.classList.toggle("dark", nextDarkMode);
    window.localStorage.setItem("mylifeos-theme", nextDarkMode ? "dark" : "light");
    setDarkMode(nextDarkMode);
  }

  if (compact) {
    return (
      <button aria-label="Đổi giao diện" onClick={toggleTheme} className="grid h-10 w-10 place-items-center rounded-md border border-line bg-panel text-ink shadow-sm hover:border-brand/30 hover:bg-canvas">
        <span className="relative grid h-5 w-5 place-items-center overflow-hidden">
          {darkMode ? <Sun className="h-5 w-5 text-amber" /> : <Moon className="h-5 w-5 text-brand" />}
        </span>
      </button>
    );
  }

  return (
    <button onClick={toggleTheme} className="group flex h-10 w-full items-center justify-between rounded-md border border-line bg-panel px-3 text-sm font-semibold text-ink shadow-sm hover:border-brand/30 hover:bg-canvas">
      <span>{darkMode ? "Chế độ sáng" : "Chế độ tối"}</span>
      <span className="grid h-7 w-7 place-items-center rounded-md bg-canvas text-ink transition group-hover:bg-panel">
        {darkMode ? <Sun className="h-4 w-4 text-amber" /> : <Moon className="h-4 w-4 text-brand" />}
      </span>
    </button>
  );
}