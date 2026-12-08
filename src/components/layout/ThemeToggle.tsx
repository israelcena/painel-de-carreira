"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

// O tema fica na classe `dark` do <html>. O layout a coloca a partir do cookie `theme`, que este
// botão grava; assim o servidor já desenha a página no tema escolhido.
const ONE_YEAR = 60 * 60 * 24 * 365;

function subscribe(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getSnapshot(): boolean {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot(): boolean {
  return false;
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `theme=${next ? "dark" : "light"}; path=/; max-age=${ONE_YEAR}; samesite=lax${secure}`;
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Ativar modo claro" : "Ativar modo escuro"}
      title={dark ? "Modo claro" : "Modo escuro"}
      className="rounded-full p-1.5 text-white/85 transition hover:bg-white/15 hover:text-white"
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
