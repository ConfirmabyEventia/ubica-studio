"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function UserMenu() {
  const supabase = createClient();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleChangeEmail() {
    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.updateUser({
        email: "laura@evensse.com",
      });

      if (error) {
        console.error(
          "Error cambiando correo:",
          error
        );

        setMessage(
          "No pudimos solicitar el cambio de correo."
        );

        setLoading(false);
        return;
      }

      setMessage(
        "Te enviamos un correo de confirmación a laura@evensse.com."
      );

      setLoading(false);
    } catch (error) {
      console.error(
        "Error cambiando correo:",
        error
      );

      setMessage(
        "Ocurrió un error. Intenta nuevamente."
      );

      setLoading(false);
    }
  }

  async function handleLogout() {
    setLoading(true);

    try {
      await supabase.auth.signOut();

      window.location.href =
        "/ubica/studio/login";
    } catch (error) {
      console.error(
        "Error cerrando sesión:",
        error
      );

      setLoading(false);
    }
  }

  return (
    <div className="relative">

      <button
        type="button"
        onClick={() =>
          setOpen((value) => !value)
        }
        className="flex items-center gap-2 rounded-full border border-[#E0D8CB] bg-[#FEFCF8] px-4 py-2 text-[9px] font-semibold tracking-[0.08em] text-[#687461] transition hover:bg-[#F5F1E8]"
      >
        LAURA

        <span
          className={`text-[8px] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        >
          ▾
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-56 rounded-xl border border-[#E0D8CB] bg-[#FCFAF5] p-2 shadow-[0_12px_30px_rgba(70,65,55,0.16)]">

          <div className="border-b border-[#E9E3D9] px-3 py-2">

            <p className="text-[8px] uppercase tracking-[0.1em] text-[#99958B]">
              SESIÓN ACTIVA
            </p>

            <p className="mt-1 text-[10px] font-medium text-[#45453F]">
              LAURA
            </p>

          </div>

          <button
            type="button"
            onClick={handleChangeEmail}
            disabled={loading}
            className="mt-1 flex w-full items-center rounded-lg px-3 py-2.5 text-left text-[9px] font-semibold tracking-[0.05em] text-[#687461] transition hover:bg-[#F1F4EE] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "PROCESANDO..."
              : "USAR CORREO EVENSSE"}
          </button>

          {message && (
            <div className="mx-2 my-2 rounded-lg bg-[#F1F4EE] px-3 py-2 text-[9px] leading-4 text-[#687461]">
              {message}
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loading}
            className="mt-1 flex w-full items-center rounded-lg px-3 py-2.5 text-left text-[9px] font-semibold tracking-[0.05em] text-[#8A665A] transition hover:bg-[#F7EEE9] disabled:cursor-not-allowed disabled:opacity-50"
          >
            CERRAR SESIÓN
          </button>

        </div>
      )}

    </div>
  );
}