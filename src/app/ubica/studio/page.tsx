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
    console.error(
      "Error loading celebrations:",
      error
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F3EB] px-8 py-10">

      <div className="mx-auto max-w-6xl">

        {/* ====================================== */}
        {/* HEADER */}
        {/* ====================================== */}

        <header className="flex items-start justify-between">

          <div>

            <p className="text-xs uppercase tracking-[0.15em] text-[#788870]">
              UBICA by EVENSSE
            </p>

            <h1 className="mt-3 font-serif text-4xl text-[#45453F]">
              MIS CELEBRACIONES
            </h1>

            <p className="mt-2 text-sm text-[#77756D]">
              Gestiona y organiza el seating de tus celebraciones.
            </p>

          </div>

          <div className="flex items-center gap-3">

            <Link
              href="/ubica/studio/celebrations/new"
              className="rounded-[7px] bg-[#788870] px-5 py-3 text-[10px] font-semibold tracking-[0.08em] text-white transition hover:bg-[#697961]"
            >
              + NUEVA CELEBRACIÓN
            </Link>

            <UserMenu />

          </div>

        </header>

        {/* ====================================== */}
        {/* ERROR */}
        {/* ====================================== */}

        {error && (
          <div className="mt-8 rounded-xl border border-[#E5D8CC] bg-[#F8F1EA] px-5 py-4 text-sm text-[#765F50]">
            No pudimos cargar tus celebraciones.
          </div>
        )}

        {/* ====================================== */}
        {/* SIN CELEBRACIONES */}
        {/* ====================================== */}

        {!error &&
          celebrations?.length ===
            0 && (
            <div className="mt-10 rounded-2xl border border-[#E4DED3] bg-[#FCFAF5] p-10 text-center">

              <p className="font-serif text-2xl text-[#45453F]">
                Aún no tienes celebraciones
              </p>

              <p className="mt-2 text-sm text-[#77756D]">
                Crea tu primera celebración para comenzar a organizarla.
              </p>

              <Link
                href="/ubica/studio/celebrations/new"
                className="mt-6 inline-flex rounded-[7px] bg-[#788870] px-5 py-3 text-[10px] font-semibold tracking-[0.08em] text-white transition hover:bg-[#697961]"
              >
                + NUEVA CELEBRACIÓN
              </Link>

            </div>
          )}

        {/* ====================================== */}
        {/* CELEBRACIONES */}
        {/* ====================================== */}

        {!error &&
          celebrations &&
          celebrations.length >
            0 && (
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

              {celebrations.map(
                (celebration) => (
                  <article
                    key={
                      celebration.id
                    }
                    className="rounded-2xl border border-[#E4DED3] bg-[#FCFAF5] p-6 shadow-[0_10px_30px_rgba(76,70,58,0.05)]"
                  >

                    <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#788870]">
                      CELEBRACIÓN
                    </p>

                    <h2 className="mt-3 font-serif text-2xl text-[#45453F]">
                      {
                        celebration.name
                      }
                    </h2>

                    <div className="mt-5 space-y-2 text-sm text-[#77756D]">

                      {celebration.event_date && (
                        <p>
                          <span className="font-medium text-[#595951]">
                            Fecha:
                          </span>{" "}
                          {
                            celebration.event_date
                          }
                        </p>
                      )}

                      {celebration.venue && (
                        <p>
                          <span className="font-medium text-[#595951]">
                            Lugar:
                          </span>{" "}
                          {
                            celebration.venue
                          }
                        </p>
                      )}

                      {celebration.city && (
                        <p>
                          <span className="font-medium text-[#595951]">
                            Ciudad:
                          </span>{" "}
                          {
                            celebration.city
                          }
                        </p>
                      )}

                    </div>

                    <Link
                      href={`/ubica/studio/celebrations/${celebration.id}`}
                      className="mt-6 block w-full rounded-[7px] border border-[#CFC8BA] bg-transparent px-4 py-3 text-center text-[10px] font-semibold tracking-[0.08em] text-[#687461] transition hover:bg-[#F2EEE5]"
                    >
                      ABRIR CELEBRACIÓN
                    </Link>

                  </article>
                )
              )}

            </div>
          )}

      </div>

    </main>
  );
}