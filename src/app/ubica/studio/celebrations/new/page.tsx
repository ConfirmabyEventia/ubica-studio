"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NewCelebrationPage() {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [venue, setVenue] = useState("");
  const [city, setCity] = useState("");

  const [clientEmail, setClientEmail] = useState("");

  const [venueWidth, setVenueWidth] = useState("");
  const [venueHeight, setVenueHeight] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/ubica/studio/login");
      return;
    }

    const width = Number(venueWidth);
    const height = Number(venueHeight);

    if (!width || width <= 0 || !height || height <= 0) {
      setError("Ingresa dimensiones válidas para el espacio.");
      setLoading(false);
      return;
    }

    const normalizedEmail = clientEmail.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Ingresa el correo de acceso de los novios.");
      setLoading(false);
      return;
    }

    const {
      data: profile,
      error: profileError,
    } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      setError("No encontramos tu perfil.");
      setLoading(false);
      return;
    }

    // Crear/invitar la cuenta de los novios
    const inviteResponse = await fetch(
      "/api/ubica/invite-client",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
        }),
      }
    );

    const inviteResult = await inviteResponse.json();

    if (!inviteResponse.ok) {
      console.error(inviteResult);

      setError(
        inviteResult.error ||
          "No pudimos crear la cuenta de los novios."
      );

      setLoading(false);
      return;
    }

    const clientProfileId = inviteResult.profileId;

    if (!clientProfileId) {
      setError(
        "No pudimos obtener el perfil de los novios."
      );

      setLoading(false);
      return;
    }

    // Crear celebración
    const {
      data: celebration,
      error: celebrationError,
    } = await supabase
      .from("celebrations")
      .insert({
        profile_id: profile.id,
        client_profile_id: clientProfileId,
        name,
        event_date: eventDate || null,
        venue: venue || null,
        city: city || null,
        venue_width: width,
        venue_height: height,
        grid_size: 0.5,
      })
      .select()
      .single();

    if (celebrationError) {
      console.error(celebrationError);

      setError(
        "La cuenta de los novios fue creada, pero no pudimos crear la celebración."
      );

      setLoading(false);
      return;
    }

    router.push(
      `/ubica/studio/celebrations/${celebration.id}`
    );

    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#F7F3EB] px-5 py-10">
      <div className="mx-auto max-w-2xl">

        <button
          type="button"
          onClick={() => router.push("/ubica/studio")}
          className="text-[10px] font-semibold tracking-[0.08em] text-[#788870] hover:underline"
        >
          ← VOLVER A MIS CELEBRACIONES
        </button>

        <div className="mt-8">
          <p className="text-xs uppercase tracking-[0.15em] text-[#788870]">
            UBICA by EVENSSE
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#45453F]">
            NUEVA CELEBRACIÓN
          </h1>

          <p className="mt-2 text-sm text-[#77756D]">
            Crea una celebración para comenzar a organizarla.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-[#E4DED3] bg-[#FCFAF5] p-7 shadow-[0_10px_30px_rgba(76,70,58,0.05)]"
        >
          <div className="space-y-6">

            {/* Nombre */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#66665E]"
              >
                Nombre de la celebración
              </label>

              <input
                id="name"
                type="text"
                placeholder="Ej. María & Juan"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                required
                className="h-12 w-full rounded-[7px] border border-[#E4DED3] bg-[#FEFCF8] px-4 text-sm text-[#45453F] outline-none focus:border-[#7B896F] focus:ring-1 focus:ring-[#7B896F]"
              />
            </div>

            {/* Correo de los novios */}
            <div>
              <label
                htmlFor="clientEmail"
                className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#66665E]"
              >
                Correo de acceso de los novios
              </label>

              <input
                id="clientEmail"
                type="email"
                placeholder="Ej. maria.juan@email.com"
                value={clientEmail}
                onChange={(event) =>
                  setClientEmail(event.target.value)
                }
                required
                className="h-12 w-full rounded-[7px] border border-[#E4DED3] bg-[#FEFCF8] px-4 text-sm text-[#45453F] outline-none focus:border-[#7B896F] focus:ring-1 focus:ring-[#7B896F]"
              />

              <p className="mt-2 text-[10px] leading-4 text-[#77756D]">
                Los novios recibirán una invitación para crear
                su contraseña y acceder a su celebración.
              </p>
            </div>

            {/* Fecha */}
            <div>
              <label
                htmlFor="eventDate"
                className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#66665E]"
              >
                Fecha
              </label>

              <input
                id="eventDate"
                type="date"
                value={eventDate}
                onChange={(event) =>
                  setEventDate(event.target.value)
                }
                className="h-12 w-full rounded-[7px] border border-[#E4DED3] bg-[#FEFCF8] px-4 text-sm text-[#45453F] outline-none focus:border-[#7B896F] focus:ring-1 focus:ring-[#7B896F]"
              />
            </div>

            {/* Lugar */}
            <div>
              <label
                htmlFor="venue"
                className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#66665E]"
              >
                Lugar
              </label>

              <input
                id="venue"
                type="text"
                placeholder="Ej. Hotel Las Palmas"
                value={venue}
                onChange={(event) =>
                  setVenue(event.target.value)
                }
                className="h-12 w-full rounded-[7px] border border-[#E4DED3] bg-[#FEFCF8] px-4 text-sm text-[#45453F] outline-none focus:border-[#7B896F] focus:ring-1 focus:ring-[#7B896F]"
              />
            </div>

            {/* Ciudad */}
            <div>
              <label
                htmlFor="city"
                className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#66665E]"
              >
                Ciudad
              </label>

              <input
                id="city"
                type="text"
                placeholder="Ej. Medellín"
                value={city}
                onChange={(event) =>
                  setCity(event.target.value)
                }
                className="h-12 w-full rounded-[7px] border border-[#E4DED3] bg-[#FEFCF8] px-4 text-sm text-[#45453F] outline-none focus:border-[#7B896F] focus:ring-1 focus:ring-[#7B896F]"
              />
            </div>

            {/* Dimensiones */}
            <div className="border-t border-[#E4DED3] pt-6">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#788870]">
                DIMENSIONES DEL ESPACIO
              </p>

              <p className="mt-2 text-xs leading-5 text-[#77756D]">
                Ingresa las medidas reales del salón o espacio
                donde se realizará la celebración.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-4">

                {/* Ancho */}
                <div>
                  <label
                    htmlFor="venueWidth"
                    className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#66665E]"
                  >
                    Ancho (m)
                  </label>

                  <input
                    id="venueWidth"
                    type="number"
                    min="0.1"
                    step="0.1"
                    placeholder="20"
                    value={venueWidth}
                    onChange={(event) =>
                      setVenueWidth(event.target.value)
                    }
                    required
                    className="h-12 w-full rounded-[7px] border border-[#E4DED3] bg-[#FEFCF8] px-4 text-sm text-[#45453F] outline-none focus:border-[#7B896F] focus:ring-1 focus:ring-[#7B896F]"
                  />
                </div>

                {/* Largo */}
                <div>
                  <label
                    htmlFor="venueHeight"
                    className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#66665E]"
                  >
                    Largo (m)
                  </label>

                  <input
                    id="venueHeight"
                    type="number"
                    min="0.1"
                    step="0.1"
                    placeholder="12"
                    value={venueHeight}
                    onChange={(event) =>
                      setVenueHeight(event.target.value)
                    }
                    required
                    className="h-12 w-full rounded-[7px] border border-[#E4DED3] bg-[#FEFCF8] px-4 text-sm text-[#45453F] outline-none focus:border-[#7B896F] focus:ring-1 focus:ring-[#7B896F]"
                  />
                </div>
              </div>

              <div className="mt-4 rounded-[7px] bg-[#F3EFE7] px-4 py-3 text-[10px] leading-4 text-[#77756D]">
                La cuadrícula inicial será de{" "}
                <strong>0,5 m × 0,5 m</strong>. Más adelante
                podrás ajustar la visualización del plano.
              </div>
            </div>

            {error && (
              <div className="rounded-[7px] border border-[#E5D8CC] bg-[#F8F1EA] px-4 py-3 text-[11px] text-[#765F50]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-[7px] bg-[#788870] text-[10px] font-semibold tracking-[0.08em] text-white transition hover:bg-[#697961] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "CREANDO CELEBRACIÓN..."
                : "CREAR CELEBRACIÓN"}
            </button>

          </div>
        </form>
      </div>
    </main>
  );
}