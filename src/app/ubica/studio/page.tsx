import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import UserMenu from "@/app/ubica/studio/components/UserMenu";

export default async function UbicaStudioPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/ubica/studio/login");
  }

  const {
    data: celebrations,
    error,
  } = await supabase
    .from("celebrations")
    .select("*")
    .eq("profile_id", user.id)
    .order("event_date", {
      ascending: true,
    });

  if (error) {
    console.error("Error loading celebrations:", error);
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6] text-[#35342F]">
      <div className="flex min-h-screen">

        {/* ===================================================== */}
        {/* SIDEBAR */}
        {/* ===================================================== */}

        <aside className="hidden w-[280px] shrink-0 border-r border-[#E9E5DE] bg-white lg:flex lg:flex-col">

          {/* Logo */}
          <div className="px-7 pt-10 pb-8">
            <div className="font-serif text-[31px] leading-none tracking-[-0.02em] text-[#35342F]">
              Ubica
            </div>

            <div className="mt-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#788870]">
              Studio
            </div>
          </div>

          {/* Navigation */}
          <nav className="px-5">

            <Link
              href="/ubica/studio"
              className="flex h-[52px] items-center gap-3 rounded-[16px] bg-[#EEF1EC] px-4 text-[14px] font-medium text-[#788870]"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>

              Mis celebraciones
            </Link>

          </nav>

          {/* Bottom */}
          <div className="mt-auto px-7 pb-8">
            <p className="text-[9px] uppercase tracking-[0.16em] text-[#B1AEA7]">
              EVENSSE
            </p>

            <p className="mt-2 text-[11px] leading-5 text-[#A09D96]">
              Seating para celebraciones.
            </p>
          </div>

        </aside>

        {/* ===================================================== */}
        {/* MAIN */}
        {/* ===================================================== */}

        <section className="min-w-0 flex-1">

          {/* =================================================== */}
          {/* MOBILE / TOP HEADER */}
          {/* =================================================== */}

          <header className="border-b border-[#E9E5DE] bg-white/80 px-6 py-5 backdrop-blur lg:border-b-0 lg:bg-transparent lg:px-12 lg:pt-10">

            <div className="mx-auto flex max-w-[1180px] items-center justify-between">

              {/* Mobile logo */}
              <div className="lg:hidden">
                <div className="font-serif text-[26px] leading-none text-[#35342F]">
                  Ubica
                </div>

                <div className="mt-1 text-[9px] font-medium uppercase tracking-[0.2em] text-[#788870]">
                  Studio
                </div>
              </div>

              <div className="hidden lg:block" />

              <div className="flex items-center gap-3">

                <Link
                  href="/ubica/studio/celebrations/new"
                  className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[#788870] px-5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#697961]"
                >
                  + Nueva celebración
                </Link>

                <UserMenu />

              </div>

            </div>

          </header>

          {/* =================================================== */}
          {/* CONTENT */}
          {/* =================================================== */}

          <div className="mx-auto max-w-[1180px] px-6 pb-16 pt-10 lg:px-12 lg:pt-5">

            {/* Intro */}
            <div>

              <h1 className="font-serif text-[42px] leading-[1.08] tracking-[-0.025em] text-[#35342F] md:text-[48px]">
                Bienvenida a Ubica Studio
              </h1>

              <p className="mt-4 text-[15px] leading-6 text-[#77756D]">
                Gestiona y organiza el seating de tus celebraciones.
              </p>

            </div>

            {/* ================================================= */}
            {/* ERROR */}
            {/* ================================================= */}

            {error && (
              <div className="mt-10 rounded-[18px] border border-[#E8DCD2] bg-[#FCF7F2] px-6 py-5 text-sm text-[#765F50]">
                No pudimos cargar tus celebraciones.
              </div>
            )}

            {/* ================================================= */}
            {/* EMPTY STATE */}
            {/* ================================================= */}

            {!error && celebrations?.length === 0 && (
              <div className="mt-12 rounded-[22px] border border-[#E8E5DF] bg-white px-8 py-14 text-center shadow-[0_12px_35px_rgba(60,56,48,0.035)]">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF1EC] text-[#788870]">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="17" rx="2" />
                    <path d="M16 2v4" />
                    <path d="M8 2v4" />
                    <path d="M3 10h18" />
                  </svg>
                </div>

                <h2 className="mt-6 font-serif text-[28px] tracking-[-0.015em] text-[#35342F]">
                  Aún no tienes celebraciones
                </h2>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#77756D]">
                  Crea tu primera celebración para comenzar a organizar
                  el seating de tus invitados.
                </p>

                <Link
                  href="/ubica/studio/celebrations/new"
                  className="mt-7 inline-flex h-11 items-center justify-center rounded-[10px] bg-[#788870] px-6 text-[10px] font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#697961]"
                >
                  + Nueva celebración
                </Link>

              </div>
            )}

            {/* ================================================= */}
            {/* CELEBRATIONS */}
            {/* ================================================= */}

            {!error &&
              celebrations &&
              celebrations.length > 0 && (
                <section className="mt-12">

                  <div className="mb-6 flex items-end justify-between">

                    <div>
                      <h2 className="font-serif text-[30px] tracking-[-0.02em] text-[#35342F]">
                        Mis celebraciones
                      </h2>

                      <p className="mt-2 text-[13px] text-[#8A8780]">
                        Tus celebraciones y espacios de seating.
                      </p>
                    </div>

                  </div>

                  <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

                    {celebrations.map((celebration) => (

                      <article
                        key={celebration.id}
                        className="group overflow-hidden rounded-[22px] border border-[#E8E5DF] bg-white shadow-[0_12px_35px_rgba(60,56,48,0.04)] transition duration-200 hover:-translate-y-[2px] hover:shadow-[0_16px_40px_rgba(60,56,48,0.07)]"
                      >

                        {/* Card top */}
                        <div className="relative p-7">

                          {/* Botanical accent */}
                          <div className="pointer-events-none absolute right-0 top-0 h-[125px] w-[110px] overflow-hidden opacity-[0.16]">

                            <svg
                              viewBox="0 0 120 150"
                              className="h-full w-full text-[#788870]"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.2"
                              aria-hidden="true"
                            >
                              <path
                                d="M104 150C100 111 84 78 58 50C43 34 28 21 8 8"
                              />

                              <path
                                d="M76 108C88 91 101 82 117 80"
                              />

                              <path
                                d="M65 92C55 76 42 68 26 67"
                              />

                              <path
                                d="M51 74C59 57 70 47 85 42"
                              />

                              <path
                                d="M39 59C28 47 18 43 5 44"
                              />

                              <path
                                d="M84 119C96 108 108 104 119 105"
                              />

                              <path
                                d="M43 61C35 50 29 42 27 32"
                              />
                            </svg>

                          </div>

                          {/* Label */}
                          <p className="relative text-[9px] font-semibold uppercase tracking-[0.16em] text-[#788870]">
                            Celebración
                          </p>

                          {/* Name */}
                          <h3 className="relative mt-4 max-w-[80%] font-serif text-[28px] leading-[1.12] tracking-[-0.02em] text-[#35342F]">
                            {celebration.name}
                          </h3>

                          {/* Date */}
                          {celebration.event_date && (
                            <p className="relative mt-3 text-[13px] text-[#77756D]">
                              {celebration.event_date}
                            </p>
                          )}

                          {/* Divider */}
                          <div className="relative mt-5 h-px w-20 bg-[#CDBB91]" />

                          {/* Details */}
                          <div className="relative mt-5 space-y-3">

                            {celebration.venue && (
                              <div className="flex items-start gap-3">

                                <svg
                                  width="17"
                                  height="17"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="mt-[1px] shrink-0 text-[#8A8780]"
                                  aria-hidden="true"
                                >
                                  <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                                  <circle cx="12" cy="10" r="2.5" />
                                </svg>

                                <div>
                                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#A09D96]">
                                    Lugar
                                  </p>

                                  <p className="mt-1 text-[13px] text-[#595951]">
                                    {celebration.venue}
                                  </p>
                                </div>

                              </div>
                            )}

                            {celebration.city && (
                              <div className="flex items-start gap-3">

                                <svg
                                  width="17"
                                  height="17"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="mt-[1px] shrink-0 text-[#8A8780]"
                                  aria-hidden="true"
                                >
                                  <path d="M3 21h18" />
                                  <path d="M5 21V9l7-4 7 4v12" />
                                  <path d="M9 21v-6h6v6" />
                                  <path d="M9 11h.01" />
                                  <path d="M15 11h.01" />
                                </svg>

                                <div>
                                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#A09D96]">
                                    Ciudad
                                  </p>

                                  <p className="mt-1 text-[13px] text-[#595951]">
                                    {celebration.city}
                                  </p>
                                </div>

                              </div>
                            )}

                          </div>

                        </div>

                        {/* Card footer */}
                        <div className="border-t border-[#EEEAE3] bg-[#FCFBF8] px-7 py-5">

                          <Link
                            href={`/ubica/studio/celebrations/${celebration.id}`}
                            className="flex h-11 w-full items-center justify-center gap-3 rounded-[10px] bg-[#788870] text-[10px] font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#697961]"
                          >
                            Abrir celebración

                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M5 12h14" />
                              <path d="m13 6 6 6-6 6" />
                            </svg>

                          </Link>

                        </div>

                      </article>

                    ))}

                  </div>

                </section>
              )}

          </div>

        </section>

      </div>
    </main>
  );
}