import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import UserMenu from "@/app/ubica/studio/components/UserMenu";

type CelebrationPageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams?: Promise<{
    q?: string;
    filter?: string;
    guest?: string;
  }>;
};

type GuestRow = Record<
  string,
  unknown
>;

function asString(
  value: unknown
): string {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  return String(value);
}

function firstString(
  row: GuestRow,
  keys: string[]
): string {
  for (const key of keys) {
    const value = row[key];

    if (
      value !== null &&
      value !== undefined &&
      String(value).trim() !== ""
    ) {
      return String(value);
    }
  }

  return "";
}

function getGuestName(
  guest: GuestRow
) {
  return (
    firstString(guest, [
      "full_name",
      "name",
      "guest_name",
      "nombre",
    ]) ||
    "Invitado"
  );
}

function getGuestType(
  guest: GuestRow
) {
  const value =
    firstString(
      guest,
      [
        "guest_type",
        "type",
        "role",
        "tipo",
      ]
    );

  if (!value) {
    return "Titular";
  }

  const normalized =
    value.toLowerCase();

  if (
    normalized.includes(
      "companion"
    ) ||
    normalized.includes(
      "acompañ"
    )
  ) {
    return "Acompañante";
  }

  return "Titular";
}

function getInvitation(
  guest: GuestRow
) {
  return (
    firstString(guest, [
      "invitation",
      "invitation_name",
      "invitation_group",
      "invitation_group_name",
      "group_name",
      "group",
    ]) ||
    "—"
  );
}

function getTableName(
  guest: GuestRow
) {
  return (
    firstString(guest, [
      "table_name",
      "assigned_table_name",
      "mesa",
    ]) ||
    "Sin ubicar"
  );
}

function getObservation(
  guest: GuestRow
) {
  return (
    firstString(guest, [
      "observations",
      "observation",
      "notes",
      "note",
      "comentarios",
    ]) ||
    "—"
  );
}

function isLocated(
  guest: GuestRow
) {
  const explicitStatus =
    firstString(
      guest,
      [
        "seating_status",
        "status",
        "estado",
      ]
    ).toLowerCase();

  if (
    explicitStatus.includes(
      "ubic"
    ) ||
    explicitStatus.includes(
      "assigned"
    ) ||
    explicitStatus.includes(
      "confirmed"
    )
  ) {
    return true;
  }

  if (
    explicitStatus.includes(
      "pend"
    ) ||
    explicitStatus.includes(
      "unassigned"
    ) ||
    explicitStatus.includes(
      "sin ubicar"
    )
  ) {
    return false;
  }

  const booleanCandidates = [
    "located",
    "is_located",
    "assigned",
    "is_assigned",
  ];

  for (
    const key of
      booleanCandidates
  ) {
    if (
      typeof guest[key] ===
      "boolean"
    ) {
      return Boolean(
        guest[key]
      );
    }
  }

  const tableCandidates = [
    "table_id",
    "assigned_table_id",
    "seating_table_id",
    "mesa_id",
  ];

  for (
    const key of
      tableCandidates
  ) {
    const value =
      guest[key];

    if (
      value !== null &&
      value !== undefined &&
      String(value).trim() !==
        ""
    ) {
      return true;
    }
  }

  const tableName =
    getTableName(
      guest
    );

  return (
    tableName !==
    "Sin ubicar"
  );
}

function getInitials(
  name: string
) {
  const parts =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  if (
    parts.length ===
    0
  ) {
    return "?";
  }

  if (
    parts.length ===
    1
  ) {
    return parts[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return (
    parts[0].charAt(0) +
    parts[
      parts.length - 1
    ].charAt(0)
  ).toUpperCase();
}

function formatDate(
  value: unknown
) {
  const dateValue =
    asString(value);

  if (!dateValue) {
    return "";
  }

  const date =
    new Date(
      `${dateValue}T12:00:00`
    );

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return dateValue;
  }

  return new Intl.DateTimeFormat(
    "es-CO",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  ).format(date);
}

export default async function CelebrationPage({
  params,
  searchParams,
}: CelebrationPageProps) {
  const { id } =
    await params;

  const resolvedSearchParams =
    searchParams
      ? await searchParams
      : {};

  const search =
    (
      resolvedSearchParams.q ||
      ""
    ).trim();

  const filter =
    resolvedSearchParams.filter ||
    "todos";

  const selectedGuestId =
    resolvedSearchParams.guest ||
    "";

  const supabase =
    await createClient();

  const {
    data: {
      user,
    },
  } =
    await supabase.auth.getUser();

  if (!user) {
    redirect(
      "/ubica/studio/login"
    );
  }

  /*
   * ==========================================
   * CELEBRACIÓN
   * ==========================================
   */

  const {
    data: celebration,
    error:
      celebrationError,
  } =
    await supabase
      .from("celebrations")
      .select("*")
      .eq(
        "id",
        id
      )
      .eq(
        "profile_id",
        user.id
      )
      .single();

  if (
    celebrationError ||
    !celebration
  ) {
    notFound();
  }

  /*
   * ==========================================
   * INVITADOS
   * ==========================================
   */

  const {
    data:
      guestData,
    error:
      guestsError,
  } =
    await supabase
      .from("guests")
      .select("*")
      .eq(
        "celebration_id",
        id
      );

  const guests =
    (guestData ||
      []) as GuestRow[];

  /*
   * ==========================================
   * MESAS
   * ==========================================
   */

  const {
    data:
      tablesData,
  } =
    await supabase
      .from("tables")
      .select("id")
      .eq(
        "celebration_id",
        id
      );

  const tableCount =
    tablesData?.length ||
    0;

  /*
   * ==========================================
   * FILTROS
   * ==========================================
   */

  const filteredGuests =
    guests.filter(
      (guest) => {
        const name =
          getGuestName(
            guest
          ).toLowerCase();

        const invitation =
          getInvitation(
            guest
          ).toLowerCase();

        const type =
          getGuestType(
            guest
          ).toLowerCase();

        const located =
          isLocated(
            guest
          );

        const matchesSearch =
          !search ||
          name.includes(
            search.toLowerCase()
          ) ||
          invitation.includes(
            search.toLowerCase()
          );

        if (
          !matchesSearch
        ) {
          return false;
        }

        if (
          filter ===
          "titulares"
        ) {
          return (
            type ===
            "titular"
          );
        }

        if (
          filter ===
          "acompañantes"
        ) {
          return (
            type ===
            "acompañante"
          );
        }

        if (
          filter ===
          "ubicados"
        ) {
          return located;
        }

        if (
          filter ===
          "sin-ubicar"
        ) {
          return !located;
        }

        return true;
      }
    );

  /*
   * ==========================================
   * MÉTRICAS
   * ==========================================
   */

  const guestCount =
    guests.length;

  const locatedCount =
    guests.filter(
      isLocated
    ).length;

  const pendingCount =
    guestCount -
    locatedCount;

  /*
   * ==========================================
   * INVITADO SELECCIONADO
   * ==========================================
   */

  const selectedGuest =
    guests.find(
      (guest) =>
        asString(
          guest.id
        ) ===
        selectedGuestId
    ) ||
    filteredGuests[0] ||
    guests[0];

  /*
   * ==========================================
   * RENDER
   * ==========================================
   */

  return (
    <main className="min-h-screen bg-[#F7F4EC] text-[#45453F]">

      {/* ====================================== */}
      {/* HEADER */}
      {/* ====================================== */}

      <header className="border-b border-[#E2DBCE] bg-[#FCFAF5]">

        <div className="mx-auto max-w-[1200px] px-8 py-7">

          <div className="flex items-start justify-between">

            <div>

              <div className="font-serif text-xl tracking-[0.04em] text-[#687461]">
                UBICA
              </div>

              <p className="mt-0.5 text-[9px] uppercase tracking-[0.13em] text-[#99958B]">
                by EVENSSÉ
              </p>

              {/* BREADCRUMB */}

              <div className="mt-7 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em]">

                <Link
                  href="/ubica/studio"
                  className="text-[#788870] transition hover:opacity-70"
                >
                  ← MIS CELEBRACIONES
                </Link>

                <span className="text-[#B2ACA2]">
                  /
                </span>

                <span className="text-[#99958B]">
                  {celebration.name}
                </span>

                <span className="text-[#B2ACA2]">
                  /
                </span>

                <span className="text-[#99958B]">
                  INVITADOS
                </span>

              </div>

            </div>

            <div className="flex items-center gap-5">

              <div className="text-right">

                <h1 className="font-serif text-3xl leading-none text-[#45453F]">
                  {celebration.name}
                </h1>

                <p className="mt-2 text-[12px] text-[#8B80A8]">
                  {formatDate(
                    celebration.event_date
                  )}
                </p>

              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D2C5A4] bg-[#F0EAF7] text-xs font-serif text-[#8B80A8]">
                {getInitials(
                  celebration.name
                )}
              </div>

              {/* USER MENU */}

              <UserMenu />

            </div>

          </div>

          {/* TABS */}

          <div className="mt-7 flex items-center gap-7 border-b border-[#E3DDD2]">

            <Link
              href={`/ubica/studio/celebrations/${id}/seating`}
              className="border-b-2 border-transparent pb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#99958B] transition hover:text-[#788870]"
            >
              SEATING
            </Link>

            <span className="border-b-2 border-[#788870] pb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#788870]">
              INVITADOS
            </span>

            <span className="border-b-2 border-transparent pb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#B2ACA2]">
              REPORTES
            </span>

          </div>

        </div>

      </header>

      {/* ====================================== */}
      {/* CONTENIDO */}
      {/* ====================================== */}

      <div className="mx-auto max-w-[1200px] px-8 pb-14 pt-8">

        {/* TITULO */}

        <div className="mb-7">

          <h2 className="font-serif text-5xl leading-none text-[#45453F]">
            INVITADOS
          </h2>

          <p className="mt-2 text-sm text-[#77756D]">
            Gestiona y consulta las
            personas de tu celebración.
          </p>

        </div>

        {/* MÉTRICAS */}

        <div className="grid grid-cols-4 gap-3">

          <MetricCard
            value={
              guestCount
            }
            label="INVITADOS"
          />

          <MetricCard
            value={
              locatedCount
            }
            label="UBICADOS"
            accent="sage"
          />

          <MetricCard
            value={
              pendingCount
            }
            label="PENDIENTES"
            accent="gold"
          />

          <MetricCard
            value={
              tableCount
            }
            label="MESAS"
            accent="lavender"
          />

        </div>

        {/* BÚSQUEDA */}

        <div className="mt-4 rounded-[10px] border border-[#E3DDD2] bg-[#FCFAF5] p-3">

          <form
            method="get"
            className="flex items-center gap-2"
          >

            <input
              type="text"
              name="q"
              defaultValue={
                search
              }
              placeholder="Buscar invitado..."
              className="h-9 flex-1 rounded-[7px] border border-[#E0D9CE] bg-[#FEFCF8] px-3 text-[12px] text-[#45453F] outline-none placeholder:text-[#B0AAA1]"
            />

            <input
              type="hidden"
              name="filter"
              value={
                filter
              }
            />

            <button
              type="submit"
              className="rounded-[7px] bg-[#788870] px-4 py-2.5 text-[11px] font-semibold tracking-[0.08em] text-white"
            >
              BUSCAR
            </button>

          </form>

          <div className="mt-3 flex items-center gap-2">

            <FilterLink
              href={`/ubica/studio/celebrations/${id}?filter=todos`}
              active={
                filter ===
                "todos"
              }
            >
              TODOS
            </FilterLink>

            <FilterLink
              href={`/ubica/studio/celebrations/${id}?filter=titulares`}
              active={
                filter ===
                "titulares"
              }
            >
              TITULARES
            </FilterLink>

            <FilterLink
              href={`/ubica/studio/celebrations/${id}?filter=acompañantes`}
              active={
                filter ===
                "acompañantes"
              }
            >
              ACOMPAÑANTES
            </FilterLink>

            <FilterLink
              href={`/ubica/studio/celebrations/${id}?filter=ubicados`}
              active={
                filter ===
                "ubicados"
              }
            >
              UBICADOS
            </FilterLink>

            <FilterLink
              href={`/ubica/studio/celebrations/${id}?filter=sin-ubicar`}
              active={
                filter ===
                "sin-ubicar"
              }
            >
              SIN UBICAR
            </FilterLink>

          </div>

        </div>

        {/* LISTADO + DETALLE */}

        <div className="mt-4 grid grid-cols-[1fr_250px] gap-4">

          {/* LISTADO */}

          <div className="overflow-hidden rounded-[10px] border border-[#E3DDD2] bg-[#FCFAF5]">

            <div className="grid grid-cols-[1.2fr_0.8fr_1.2fr_0.8fr_0.9fr_0.8fr] border-b border-[#E5DED2] bg-[#F5F1E8] px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#99958B]">

              <span>
                NOMBRE
              </span>

              <span>
                TIPO
              </span>

              <span>
                INVITACIÓN
              </span>

              <span>
                MESA
              </span>

              <span>
                ESTADO
              </span>

              <span>
                OBSERVACIONES
              </span>

            </div>

            {guestsError && (
              <div className="p-8 text-center text-xs text-[#9A6658]">
                No pudimos cargar los
                invitados.
              </div>
            )}

            {!guestsError &&
              filteredGuests.length ===
                0 && (
                <div className="p-10 text-center text-xs text-[#99958B]">
                  No encontramos
                  invitados con esos
                  criterios.
                </div>
              )}

            {!guestsError &&
              filteredGuests.map(
                (guest) => {
                  const name =
                    getGuestName(
                      guest
                    );

                  const type =
                    getGuestType(
                      guest
                    );

                  const invitation =
                    getInvitation(
                      guest
                    );

                  const table =
                    getTableName(
                      guest
                    );

                  const located =
                    isLocated(
                      guest
                    );

                  const observation =
                    getObservation(
                      guest
                    );

                  const href =
                    `/ubica/studio/celebrations/${id}?guest=${encodeURIComponent(
                      asString(
                        guest.id
                      )
                    )}&filter=${encodeURIComponent(
                      filter
                    )}${
                      search
                        ? `&q=${encodeURIComponent(
                            search
                          )}`
                        : ""
                    }`;

                  return (
                    <Link
                      key={asString(
                        guest.id
                      )}
                      href={
                        href
                      }
                      className={`grid grid-cols-[1.2fr_0.8fr_1.2fr_0.8fr_0.9fr_0.8fr] items-center border-b border-[#EEE8DE] px-4 py-3 text-[11px] transition last:border-b-0 hover:bg-[#F8F5EF] ${
                        selectedGuest &&
                        asString(
                          selectedGuest.id
                        ) ===
                          asString(
                            guest.id
                          )
                          ? "bg-[#F7F3EA]"
                          : ""
                      }`}
                    >

                      <span className="font-medium text-[#45453F]">
                        {name}
                      </span>

                      <span className="text-[#77756D]">
                        {type}
                      </span>

                      <span className="text-[#77756D]">
                        {invitation}
                      </span>

                      <span
                        className={
                          located
                            ? "font-medium text-[#788870]"
                            : "text-[#99958B]"
                        }
                      >
                        {table}
                      </span>

                      <span
                        className={
                          located
                            ? "text-[#788870]"
                            : "text-[#9A6658]"
                        }
                      >
                        •{" "}
                        {located
                          ? "Ubicado"
                          : "Pendiente"}
                      </span>

                      <span className="truncate text-[#99958B]">
                        {observation}
                      </span>

                    </Link>
                  );
                }
              )}

          </div>

          {/* DETALLE */}

          <aside className="rounded-[10px] border border-[#E3DDD2] bg-[#FCFAF5] p-5">

            {selectedGuest ? (
              <>

                <p className="font-serif text-xl text-[#45453F]">
                  {getGuestName(
                    selectedGuest
                  )}
                </p>

                <p className="mt-2 text-[11px] text-[#788870]">
                  {getGuestType(
                    selectedGuest
                  )}
                </p>

                <Detail
                  label="INVITACIÓN"
                  value={getInvitation(
                    selectedGuest
                  )}
                />

                <Detail
                  label="MESA"
                  value={getTableName(
                    selectedGuest
                  )}
                />

                <Detail
                  label="ESTADO"
                  value={
                    isLocated(
                      selectedGuest
                    )
                      ? "Ubicado"
                      : "Pendiente"
                  }
                />

                <Detail
                  label="OBSERVACIONES"
                  value={getObservation(
                    selectedGuest
                  )}
                />

                <div className="mt-6 border-t border-[#E5DED2] pt-4">

                  <p className="text-[9px] uppercase tracking-[0.1em] text-[#99958B]">
                    ACCIONES
                  </p>

                  <Link
                    href={`/ubica/studio/celebrations/${id}/seating`}
                    className="mt-3 inline-block text-[10px] font-semibold tracking-[0.06em] text-[#788870]"
                  >
                    VER EN SEATING →
                  </Link>

                </div>

              </>
            ) : (
              <p className="text-xs text-[#99958B]">
                Selecciona un invitado.
              </p>
            )}

          </aside>

        </div>

      </div>

    </main>
  );
}

/*
 * ==========================================
 * COMPONENTES DE APOYO
 * ==========================================
 */

function MetricCard({
  value,
  label,
  accent = "neutral",
}: {
  value: number;
  label: string;
  accent?: string;
}) {
  const accentClass =
    accent === "sage"
      ? "text-[#788870]"
      : accent === "gold"
        ? "text-[#B19A62]"
        : accent ===
            "lavender"
          ? "text-[#8B80A8]"
          : "text-[#45453F]";

  return (
    <div className="rounded-[9px] border border-[#E3DDD2] bg-[#FCFAF5] px-4 py-4">

      <p
        className={`font-serif text-2xl ${accentClass}`}
      >
        {value}
      </p>

      <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#99958B]">
        {label}
      </p>

    </div>
  );
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.06em] ${
        active
          ? "bg-[#788870] text-white"
          : "bg-transparent text-[#77756D] hover:bg-[#F1ECE3]"
      }`}
    >
      {children}
    </Link>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="mt-5">

      <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#99958B]">
        {label}
      </p>

      <p className="mt-1 text-[11px] leading-4 text-[#595951]">
        {value}
      </p>

    </div>
  );
}