"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function UbicaLoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("El correo electrónico o la contraseña no son correctos.");
      setLoading(false);
      return;
    }

    router.push("/ubica/studio");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#F7F3EB] flex items-center justify-center px-5 py-10">
      <section className="w-full max-w-[430px] rounded-[18px] bg-[#FCFAF5] px-8 py-9 shadow-[0_18px_50px_rgba(76,70,58,0.08)]">
        
        {/* Logo */}
        <div className="flex flex-col items-center mb-7">
          <div className="text-center">
            <div className="text-[25px] tracking-[0.18em] text-[#6F7E68] font-serif">
              UBICA
            </div>

            <div className="mt-1 text-[9px] tracking-[0.18em] text-[#6F7E68] font-medium">
              by EVENSSE
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-7">
          <h1 className="font-serif text-[30px] tracking-[0.04em] text-[#45453F]">
            UBICA STUDIO
          </h1>

          <p className="mt-3 text-[13px] leading-5 text-[#77756D]">
            Organiza y visualiza el seating
            <br />
            de tus celebraciones.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#66665E]"
            >
              Correo electrónico
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="h-12 w-full rounded-[7px] border border-[#E4DED3] bg-[#FEFCF8] px-4 text-sm text-[#45453F] outline-none transition placeholder:text-[#AAA69D] focus:border-[#7B896F] focus:ring-1 focus:ring-[#7B896F]"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#66665E]"
            >
              Contraseña
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="h-12 w-full rounded-[7px] border border-[#E4DED3] bg-[#FEFCF8] px-4 pr-12 text-sm text-[#45453F] outline-none transition placeholder:text-[#AAA69D] focus:border-[#7B896F] focus:ring-1 focus:ring-[#7B896F]"
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={
                  showPassword
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B896F] hover:text-[#5F6D59]"
              >
                {showPassword ? "◉" : "◌"}
              </button>
            </div>
          </div>

          {/* Forgot password */}
          <div>
            <Link
              href="/ubica/studio/forgot-password"
              className="text-[10px] font-medium text-[#6F7E68] hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="rounded-[7px] border border-[#E5D8CC] bg-[#F8F1EA] px-4 py-3 text-[11px] leading-4 text-[#765F50]"
            >
              {error}
            </div>
          )}

          {/* Login button */}
          <button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-[7px] bg-[#788870] text-[10px] font-semibold tracking-[0.08em] text-white transition hover:bg-[#697961] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "INICIANDO..." : "INICIAR SESIÓN"}
          </button>
        </form>

        {/* Create account */}
        <div className="mt-7 text-center text-[10px] text-[#77756D]">
          ¿Aún no tienes una cuenta?{" "}
          <Link
            href="/ubica/studio/create-account"
            className="font-semibold text-[#6F7E68] hover:underline"
          >
            CREAR CUENTA
          </Link>
        </div>
      </section>
    </main>
  );
}