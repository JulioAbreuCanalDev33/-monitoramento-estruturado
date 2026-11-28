"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("tema", next ? "escuro" : "claro");
    } catch {
      // Preferência não persistida em navegadores com armazenamento bloqueado.
    }
    setDark(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="app-btn-soft !px-3"
      title={dark ? "Ativar modo claro" : "Ativar modo escuro"}
      aria-label={dark ? "Ativar modo claro" : "Ativar modo escuro"}
    >
      {dark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
      <span className="hidden sm:inline">{dark ? "Claro" : "Escuro"}</span>
    </button>
  );
}
