import { BriefcaseBusiness } from "lucide-react";
import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="grid size-14 place-items-center bg-appcena rounded-2xl text-white shadow-float">
            <BriefcaseBusiness size={26} strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-ink">
              Pro<span className="gradient-text">Move</span>
            </h1>
            <p className="text-sm font-semibold text-ink-soft">
              movimento profissional
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-card">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
