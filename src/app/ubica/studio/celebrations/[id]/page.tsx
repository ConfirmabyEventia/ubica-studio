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
    <main className="min-h-screen bg-[#FAF9F6] text-[#35342F]">

      {/* ====================================== */}
      {/* HEADER */}
      {/* ====================================== */}

      <header className="border-b border-[#E9E7E2] bg-[#FFFFFF]">

        <div className="mx-auto max-w-[1200px] px-8 py-7">

          <div className="flex items-start justify-between">

            <div>

              <div className="font-serif text-xl tracking-[0.04em] text-[#788870]">
                UBICA
              </div>

              <p className="mt-0.5 text-[9px] uppercase tracking-[0.13em] text-[#8D8C86]">
                Studio
              </p>

              {/* BREADCRUMB */}

              <div className="mt-7 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em]">

                <Link
                  href="/ubica/studio"
                  className="text-[#788870] transition hover:opacity-70"
                >
                  ← MIS CELEBRACIONES
                </Link>

                <span className="text-[#B8B7B1]">
                  /
                </span>

                <span className="text-[#8D8C86]">
                  {celebration.name}
                </span>

                <span className="text-[#B8B7B1]">
                  /
                </span>

                <span className="text-[#8D8C86]">
                  INVITADOS
                </span>

              </div>

            </div>

            <div className="flex items-center gap-5">

              <div className="text-right">

                <h1 className="font-serif text-3xl leading-none text-[#35342F]">
                  {celebration.name}
                </h1>

                <p className="mt-2 text-[12px] text-[#8B80A8]">
                  {formatDate(
                    celebration.event_date
                  )}
                </p>

              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C9D2C5] bg-[#EEF1EC] text-xs font-serif text-[#8B80A8]">
                {getInitials(
                  celebration.name
                )}
              </div>

              {/* USER MENU */}

              <UserMenu />

            </div>

          </div>

          {/* TABS */}

          <div className="mt-7 flex items-center gap-7 border-b border-[#E8E6E0]">

            <Link
              href={`/ubica/studio/celebrations/${id}/seating`}
              className="border-b-2 border-transparent pb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8D8C86] transition hover:text-[#788870]"
            >
              SEATING
            </Link>

            <span className="border-b-2 border-[#788870] pb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#788870]">
              INVITADOS
            </span>

            <span className="border-b-2 border-transparent pb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#B8B7B1]">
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

          <h2 className="font-serif text-[42px] leading-[1.08] tracking-[-0.025em] text-[#35342F]">
            Invitados
          </h2>

          <p className="mt-3 text-[15px] leading-6 text-[#777670]">
            Gestiona y consulta las personas de tu celebración.
          </p>

        </div>

        {/* MÉTRICAS */}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">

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

        <div className="mt-4 rounded-[16px] border border-[#E8E6E0] bg-[#FFFFFF] p-4 shadow-[0_8px_24px_rgba(60,56,48,0.025)]">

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
              className="h-9 flex-1 rounded-[7px] border border-[#E5E3DD] bg-[#FFFFFF] px-3 text-[12px] text-[#35342F] outline-none placeholder:text-[#B0AAA1]"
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

          <div className="mt-3 flex flex-wrap items-center gap-2">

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

        <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_280px]">

          {/* LISTADO */}

          <div className="overflow-hidden rounded-[16px] border border-[#E8E6E0] bg-[#FFFFFF]">

            <div className="grid grid-cols-[1.2fr_0.8fr_1.2fr_0.8fr_0.9fr_0.8fr] border-b border-[#ECEAE5] bg-[#FAF9F6] px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#8D8C86]">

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
                <div className="p-10 text-center text-xs text-[#8D8C86]">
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
                      className={`grid grid-cols-[1.2fr_0.8fr_1.2fr_0.8fr_0.9fr_0.8fr] items-center border-b border-[#EFEDE8] px-4 py-3 text-[11px] transition last:border-b-0 hover:bg-[#F7F8F5] ${
                        selectedGuest &&
                        asString(
                          selectedGuest.id
                        ) ===
                          asString(
                            guest.id
                          )
                          ? "bg-[#F3F6F1]"
                          : ""
                      }`}
                    >

                      <span className="font-medium text-[#35342F]">
                        {name}
                      </span>

                      <span className="text-[#777670]">
                        {type}
                      </span>

                      <span className="text-[#777670]">
                        {invitation}
                      </span>

                      <span
                        className={
                          located
                            ? "font-medium text-[#788870]"
                            : "text-[#8D8C86]"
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

                      <span className="truncate text-[#8D8C86]">
                        {observation}
                      </span>

                    </Link>
                  );
                }
              )}

          </div>

          {/* DETALLE */}

          <aside className="rounded-[16px] border border-[#E8E6E0] bg-[#FFFFFF] p-5">

            {selectedGuest ? (
              <>

                <p className="font-serif text-xl text-[#35342F]">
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

                <div className="mt-6 border-t border-[#ECEAE5] pt-4">

                  <p className="text-[9px] uppercase tracking-[0.1em] text-[#8D8C86]">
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
              <p className="text-xs text-[#8D8C86]">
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
          : "text-[#35342F]";

  return (
    <div className="rounded-[16px] border border-[#E8E6E0] bg-[#FFFFFF] px-5 py-5 shadow-[0_8px_24px_rgba(60,56,48,0.03)]">

      <p
        className={`font-serif text-2xl ${accentClass}`}
      >
        {value}
      </p>

      <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#8D8C86]">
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
          : "bg-transparent text-[#777670] hover:bg-[#F0F3EE]"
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

      <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#8D8C86]">
        {label}
      </p>

      <p className="mt-1 text-[11px] leading-4 text-[#595951]">
        {value}
      </p>

    </div>
  );
}