import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SeatingStudio from "./SeatingStudio";

type SeatingPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function SeatingPage({
  params,
}: SeatingPageProps) {
  const { id } =
    await params;

  const supabase =
    await createClient();

  const {
    data: { user },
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
  } = await supabase
    .from("celebrations")
    .select("*")
    .eq("id", id)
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
   * MESAS
   * ==========================================
   */

  const {
    data: tables,
    error: tablesError,
  } = await supabase
    .from("tables")
    .select("*")
    .eq(
      "celebration_id",
      celebration.id
    )
    .order(
      "created_at",
      {
        ascending: true,
      }
    );

  if (tablesError) {
    console.error(
      "Error loading tables:",
      tablesError
    );
  }

  /*
   * ==========================================
   * OBJETOS AUXILIARES
   * ==========================================
   */

  const {
    data: seatingObjects,
    error:
      objectsError,
  } = await supabase
    .from(
      "seating_objects"
    )
    .select("*")
    .eq(
      "celebration_id",
      celebration.id
    )
    .order(
      "created_at",
      {
        ascending: true,
      }
    );

  if (objectsError) {
    console.error(
      "Error loading seating objects:",
      objectsError
    );
  }

  /*
   * ==========================================
   * DIMENSIONES DEL SALÓN
   * ==========================================
   */

  const venueWidth =
    Number(
      celebration.venue_width
    ) || 20;

  const venueHeight =
    Number(
      celebration.venue_height
    ) || 12;

  const gridSize =
    Number(
      celebration.grid_size
    ) || 0.5;

  /*
   * ==========================================
   * MESAS NORMALIZADAS
   * ==========================================
   */

  const tableData =
    (tables ?? []).map(
      (table) => ({
        id:
          table.id,

        name:
          table.name,

        shape:
          table.shape,

        capacity:
          table.capacity,

        chair_count:
          table.chair_count ??
          10,

        chairs:
          Array.isArray(
            table.chairs
          )
            ? table.chairs
            : [],

        x_m:
          table.x_m,

        y_m:
          table.y_m,

        width_m:
          table.width_m,

        height_m:
          table.height_m,

        diameter_m:
          table.diameter_m,

        rotation:
          table.rotation ??
          0,
      })
    );

  /*
   * ==========================================
   * OBJETOS NORMALIZADOS
   * ==========================================
   */

  const objectData =
    (seatingObjects ?? []).map(
      (object) => ({
        id:
          object.id,

        type:
          object.type,

        name:
          object.name,

        shape:
          object.shape,

        x_m:
          object.x_m,

        y_m:
          object.y_m,

        width_m:
          object.width_m,

        height_m:
          object.height_m,

        diameter_m:
          object.diameter_m,

        rotation:
          object.rotation ??
          0,
      })
    );

  /*
   * ==========================================
   * RENDER
   * ==========================================
   */

  return (
    <main className="h-screen overflow-hidden bg-[#F3EFE7] text-[#45453F]">

      <SeatingStudio
        celebrationId={
          celebration.id
        }

        celebrationName={
          celebration.name
        }

        venueWidth={
          venueWidth
        }

        venueHeight={
          venueHeight
        }

        gridSize={
          gridSize
        }

        initialTables={
          tableData
        }

        initialObjects={
          objectData
        }
      />

    </main>
  );
}