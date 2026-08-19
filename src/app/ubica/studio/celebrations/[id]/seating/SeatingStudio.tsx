"use client";

import { useState } from "react";
import SeatingCanvas from "./SeatingCanvas";
import {
  createClient,
} from "@/lib/supabase/client";
import UserMenu from "@/app/ubica/studio/components/UserMenu";
import {
  SeatingZoomProvider,
  useSeatingZoom,
} from "./SeatingZoomContext";

type Chair = {
  id: string;
  x_m: number;
  y_m: number;
  rotation: number;
};

type Table = {
  id: string;
  name: string;
  shape: string;
  capacity: number;
  chair_count?:
    | number
    | string;
  chairs?: Chair[];
  x_m: number | string;
  y_m: number | string;
  width_m:
    | number
    | string
    | null;
  height_m:
    | number
    | string
    | null;
  diameter_m:
    | number
    | string
    | null;
  rotation:
    | number
    | string;
  isNew?: boolean;
};

type SeatingObject = {
  id: string;
  type: string;
  name: string;
  shape: string;
  x_m: number | string;
  y_m: number | string;
  width_m:
    | number
    | string
    | null;
  height_m:
    | number
    | string
    | null;
  diameter_m:
    | number
    | string
    | null;
  rotation:
    | number
    | string;
  isNew?: boolean;
};

type SeatingStudioProps = {
  celebrationId: string;
  celebrationName: string;
  venueWidth: number;
  venueHeight: number;
  gridSize: number;
  initialTables: Table[];
  initialObjects: SeatingObject[];
};

function SeatingStudioContent({
  celebrationId,
  celebrationName,
  venueWidth,
  venueHeight,
  gridSize,
  initialTables,
  initialObjects,
}: SeatingStudioProps) {
  const { zoom, zoomIn, zoomOut, resetZoom } = useSeatingZoom();

  const supabase =
    createClient();

  const pixelsPerMeter =
    80;

  /*
   * ==========================================
   * GENERAR SILLAS INICIALES
   * ==========================================
   */

  function generateInitialChairs(
    table: Table
  ): Chair[] {
    const chairCount =
      Math.max(
        0,
        Number(
          table.chair_count
        ) || 10
      );

    if (
      chairCount === 0
    ) {
      return [];
    }

    const diameterM =
      Number(
        table.diameter_m
      ) || 1.8;

    const widthM =
      Number(
        table.width_m
      ) ||
      (table.shape ===
      "round"
        ? diameterM
        : table.shape ===
            "square"
          ? 1.8
          : 2.4);

    const heightM =
      Number(
        table.height_m
      ) ||
      (table.shape ===
      "round"
        ? diameterM
        : table.shape ===
            "square"
          ? 1.8
          : 1.0);

    const chairOffset =
      0.30;

    /*
     * MESA CIRCULAR
     */

    if (
      table.shape ===
      "round"
    ) {
      const chairs: Chair[] =
        [];

      const radiusX =
        widthM / 2 +
        chairOffset;

      const radiusY =
        heightM / 2 +
        chairOffset;

      for (
        let index = 0;
        index <
        chairCount;
        index++
      ) {
        const angle =
          (2 *
            Math.PI *
            index) /
          chairCount;

        chairs.push({
          id: crypto.randomUUID(),

          x_m:
            Math.cos(angle) *
            radiusX,

          y_m:
            Math.sin(angle) *
            radiusY,

          rotation:
            (angle * 180) /
              Math.PI +
            90,
        });
      }

      return chairs;
    }

    /*
     * CUADRADA / RECTANGULAR
     */

    const sideLengths = [
      widthM,
      heightM,
      widthM,
      heightM,
    ];

    const totalLength =
      sideLengths.reduce(
        (sum, value) =>
          sum + value,
        0
      );

    const rawCounts =
      sideLengths.map(
        (length) =>
          (length /
            totalLength) *
          chairCount
      );

    const sideCounts =
      rawCounts.map(
        (value) =>
          Math.floor(
            value
          )
      );

    let assigned =
      sideCounts.reduce(
        (sum, value) =>
          sum + value,
        0
      );

    const remainders =
      rawCounts
        .map(
          (
            value,
            index
          ) => ({
            index,
            remainder:
              value -
              sideCounts[
                index
              ],
          })
        )
        .sort(
          (
            a,
            b
          ) =>
            b.remainder -
            a.remainder
        );

    let remainderIndex =
      0;

    while (
      assigned <
      chairCount
    ) {
      const side =
        remainders[
          remainderIndex %
            remainders.length
        ].index;

      sideCounts[
        side
      ] += 1;

      assigned += 1;
      remainderIndex +=
        1;
    }

    const [
      topCount,
      rightCount,
      bottomCount,
      leftCount,
    ] = sideCounts;

    const chairs: Chair[] =
      [];

    const halfWidth =
      widthM / 2;

    const halfHeight =
      heightM / 2;

    /*
     * ARRIBA
     */

    for (
      let index = 0;
      index <
      topCount;
      index++
    ) {
      const ratio =
        (index + 1) /
        (topCount + 1);

      chairs.push({
        id: crypto.randomUUID(),

        x_m:
          -halfWidth +
          widthM * ratio,

        y_m:
          -halfHeight -
          chairOffset,

        rotation: 0,
      });
    }

    /*
     * DERECHA
     */

    for (
      let index = 0;
      index <
      rightCount;
      index++
    ) {
      const ratio =
        (index + 1) /
        (rightCount + 1);

      chairs.push({
        id: crypto.randomUUID(),

        x_m:
          halfWidth +
          chairOffset,

        y_m:
          -halfHeight +
          heightM * ratio,

        rotation: 90,
      });
    }

    /*
     * ABAJO
     */

    for (
      let index = 0;
      index <
      bottomCount;
      index++
    ) {
      const ratio =
        (index + 1) /
        (bottomCount + 1);

      chairs.push({
        id: crypto.randomUUID(),

        x_m:
          halfWidth -
          widthM * ratio,

        y_m:
          halfHeight +
          chairOffset,

        rotation: 180,
      });
    }

    /*
     * IZQUIERDA
     */

    for (
      let index = 0;
      index <
      leftCount;
      index++
    ) {
      const ratio =
        (index + 1) /
        (leftCount + 1);

      chairs.push({
        id: crypto.randomUUID(),

        x_m:
          -halfWidth -
          chairOffset,

        y_m:
          halfHeight -
          heightM * ratio,

        rotation: 270,
      });
    }

    return chairs;
  }

  /*
   * ==========================================
   * NORMALIZAR MESAS
   * ==========================================
   */

  const normalizedTables =
    initialTables.map(
      (table) => {
        const chairCount =
          Math.max(
            0,
            Number(
              table.chair_count
            ) || 10
          );

        const existingChairs =
          Array.isArray(
            table.chairs
          )
            ? table.chairs
            : [];

        return {
          ...table,
          chair_count:
            chairCount,
          chairs:
            existingChairs.length >
            0
              ? existingChairs
              : generateInitialChairs(
                  {
                    ...table,
                    chair_count:
                      chairCount,
                  }
                ),
        };
      }
    );

  const hadTablesWithoutChairPositions =
    initialTables.some(
      (table) => {
        const count =
          Math.max(
            0,
            Number(
              table.chair_count
            ) || 10
          );

        const chairs =
          Array.isArray(
            table.chairs
          )
            ? table.chairs
            : [];

        return (
          count > 0 &&
          chairs.length === 0
        );
      }
    );

  /*
   * ==========================================
   * ESTADOS
   * ==========================================
   */

  const [
    tables,
    setTables,
  ] =
    useState<Table[]>(
      normalizedTables
    );

  const [
    seatingObjects,
    setSeatingObjects,
  ] =
    useState<
      SeatingObject[]
    >(initialObjects);

  const [
    selectedId,
    setSelectedId,
  ] =
    useState<
      string | null
    >(
      normalizedTables[0]
        ?.id ??
        initialObjects[0]
          ?.id ??
        null
    );

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    saved,
    setSaved,
  ] = useState(
    !hadTablesWithoutChairPositions
  );

  const [
    saveError,
    setSaveError,
  ] = useState("");

  const [
    showTableMenu,
    setShowTableMenu,
  ] = useState(false);

  const [
    showObjectMenu,
    setShowObjectMenu,
  ] = useState(false);

  const [
    leftPanelOpen,
    setLeftPanelOpen,
  ] = useState(true);

  const [
    rightPanelOpen,
    setRightPanelOpen,
  ] = useState(true);

  /*
   * ==========================================
   * CAMBIOS DE MESAS
   * ==========================================
   */

  function handleTablesChange(
    updatedTables: Table[]
  ) {
    setTables(
      updatedTables
    );

    setSaved(false);
    setSaveError("");
  }

  /*
   * ==========================================
   * CAMBIOS DE OBJETOS
   * ==========================================
   */

  function handleObjectsChange(
    updatedObjects:
      SeatingObject[]
  ) {
    setSeatingObjects(
      updatedObjects
    );

    setSaved(false);
    setSaveError("");
  }

  /*
   * ==========================================
   * SIGUIENTE NOMBRE MESA
   * ==========================================
   */

  function getNextTableName() {
    const existingNumbers =
      tables
        .map((table) => {
          const match =
            table.name.match(
              /^Mesa (\d+)$/
            );

          return match
            ? Number(
                match[1]
              )
            : 0;
        })
        .filter(Boolean);

    const next =
      existingNumbers.length >
      0
        ? Math.max(
            ...existingNumbers
          ) + 1
        : 1;

    return `Mesa ${next}`;
  }

  /*
   * ==========================================
   * SIGUIENTE NOMBRE AUXILIAR
   * ==========================================
   */

  function getNextAuxiliaryName() {
    const existingNumbers =
      seatingObjects
        .filter(
          (object) =>
            object.type ===
            "auxiliary_table"
        )
        .map((object) => {
          const match =
            object.name.match(
              /^Mesa auxiliar (\d+)$/
            );

          return match
            ? Number(
                match[1]
              )
            : 0;
        })
        .filter(Boolean);

    const next =
      existingNumbers.length >
      0
        ? Math.max(
            ...existingNumbers
          ) + 1
        : 1;

    return `Mesa auxiliar ${next}`;
  }

  /*
   * ==========================================
   * CREAR MESA
   * ==========================================
   */

  function createTable(
    shape:
      | "round"
      | "square"
      | "rectangle"
  ) {
    const centerX =
      Math.round(
        (venueWidth / 2) /
          gridSize
      ) * gridSize;

    const centerY =
      Math.round(
        (venueHeight / 2) /
          gridSize
      ) * gridSize;

    const newTable: Table =
      {
        id: crypto.randomUUID(),

        name:
          getNextTableName(),

        shape,

        capacity: 10,

        chair_count: 10,

        chairs: [],

        x_m: centerX,

        y_m: centerY,

        width_m:
          shape ===
          "rectangle"
            ? 2.4
            : shape ===
                "square"
              ? 1.8
              : null,

        height_m:
          shape ===
          "rectangle"
            ? 1.0
            : shape ===
                "square"
              ? 1.8
              : null,

        diameter_m:
          shape ===
          "round"
            ? 1.8
            : null,

        rotation: 0,

        isNew: true,
      };

    newTable.chairs =
      generateInitialChairs(
        newTable
      );

    setTables(
      (current) => [
        ...current,
        newTable,
      ]
    );

    setSelectedId(
      newTable.id
    );

    setSaved(false);
    setShowTableMenu(
      false
    );
  }

  /*
   * ==========================================
   * CREAR MESA AUXILIAR
   * ==========================================
   */

  function createAuxiliaryTable(
    shape:
      | "round"
      | "square"
      | "rectangle"
  ) {
    const centerX =
      Math.round(
        (venueWidth / 2) /
          gridSize
      ) * gridSize;

    const centerY =
      Math.round(
        (venueHeight / 2) /
          gridSize
      ) * gridSize;

    const newObject: SeatingObject =
      {
        id: crypto.randomUUID(),

        type:
          "auxiliary_table",

        name:
          getNextAuxiliaryName(),

        shape,

        x_m: centerX,

        y_m: centerY,

        width_m:
          shape ===
          "rectangle"
            ? 2.0
            : shape ===
                "square"
              ? 1.5
              : null,

        height_m:
          shape ===
          "rectangle"
            ? 0.8
            : shape ===
                "square"
              ? 1.5
              : null,

        diameter_m:
          shape ===
          "round"
            ? 1.2
            : null,

        rotation: 0,

        isNew: true,
      };

    setSeatingObjects(
      (current) => [
        ...current,
        newObject,
      ]
    );

    setSelectedId(
      newObject.id
    );

    setSaved(false);
    setShowObjectMenu(
      false
    );
  }

  /*
   * ==========================================
   * CREAR ELEMENTOS
   * ==========================================
   */

  function getNextElementName(
    prefix: string
  ) {
    const existingNumbers =
      seatingObjects
        .filter(
          (object) =>
            object.name.startsWith(
              prefix
            )
        )
        .map((object) => {
          const match =
            object.name.match(
              new RegExp(
                `^${prefix} (\\d+)$`
              )
            );

          return match
            ? Number(
                match[1]
              )
            : 0;
        })
        .filter(Boolean);

    const next =
      existingNumbers.length >
      0
        ? Math.max(
            ...existingNumbers
          ) + 1
        : 1;

    return `${prefix} ${next}`;
  }

  function createElement(
    type:
      | "dance_floor"
      | "bar"
      | "stage"
      | "entrance"
  ) {
    const centerX =
      Math.round(
        (venueWidth / 2) /
          gridSize
      ) * gridSize;

    const centerY =
      Math.round(
        (venueHeight / 2) /
          gridSize
      ) * gridSize;

    const config = {
      dance_floor: {
        prefix: "Pista de baile",
        width_m: 4.0,
        height_m: 4.0,
      },
      bar: {
        prefix: "Bar",
        width_m: 2.4,
        height_m: 0.9,
      },
      stage: {
        prefix: "Escenario",
        width_m: 4.0,
        height_m: 1.2,
      },
      entrance: {
        prefix: "Entrada",
        width_m: 1.2,
        height_m: 0.5,
      },
    }[type];

    const newObject: SeatingObject =
      {
        id: crypto.randomUUID(),
        type,
        name:
          getNextElementName(
            config.prefix
          ),
        shape: "rectangle",
        x_m: centerX,
        y_m: centerY,
        width_m:
          config.width_m,
        height_m:
          config.height_m,
        diameter_m: null,
        rotation: 0,
        isNew: true,
      };

    setSeatingObjects(
      (current) => [
        ...current,
        newObject,
      ]
    );

    setSelectedId(
      newObject.id
    );

    setSaved(false);
    setSaveError("");
  }

  /*
   * ==========================================
   * ACTUALIZAR MESA
   * ==========================================
   */

  function updateTable(
    id: string,
    changes: Partial<Table>
  ) {
    setTables(
      (current) =>
        current.map(
          (table) =>
            table.id === id
              ? {
                  ...table,
                  ...changes,
                }
              : table
        )
    );

    setSaved(false);
    setSaveError("");
  }

  /*
   * ==========================================
   * ACTUALIZAR OBJETO
   * ==========================================
   */

  function updateObject(
    id: string,
    changes:
      Partial<SeatingObject>
  ) {
    setSeatingObjects(
      (current) =>
        current.map(
          (object) =>
            object.id === id
              ? {
                  ...object,
                  ...changes,
                }
              : object
        )
    );

    setSaved(false);
    setSaveError("");
  }

  /*
   * ==========================================
   * CAMBIAR NÚMERO SILLAS
   * ==========================================
   */

  function updateChairCount(
    tableId: string,
    newCount: number
  ) {
    const safeCount =
      Math.max(
        0,
        Number(
          newCount
        ) || 0
      );

    setTables(
      (current) =>
        current.map(
          (table) => {
            if (
              table.id !==
              tableId
            ) {
              return table;
            }

            const currentChairs =
              table.chairs ??
              [];

            /*
             * REDUCIR
             */

            if (
              safeCount <
              currentChairs.length
            ) {
              return {
                ...table,

                chair_count:
                  safeCount,

                chairs:
                  currentChairs.slice(
                    0,
                    safeCount
                  ),
              };
            }

            /*
             * IGUAL
             */

            if (
              safeCount ===
              currentChairs.length
            ) {
              return {
                ...table,
                chair_count:
                  safeCount,
              };
            }

            /*
             * AUMENTAR
             */

            const generated =
              generateInitialChairs(
                {
                  ...table,
                  chair_count:
                    safeCount,
                }
              );

            const extraChairs =
              generated.slice(
                currentChairs.length
              );

            return {
              ...table,

              chair_count:
                safeCount,

              chairs: [
                ...currentChairs,
                ...extraChairs,
              ],
            };
          }
        )
    );

    setSaved(false);
    setSaveError("");
  }

  /*
   * ==========================================
   * ROTAR ELEMENTO 90°
   * ==========================================
   */

  function rotateSelected() {
    if (selectedTable && selectedTable.shape !== "round") {
      const currentRotation = Number(selectedTable.rotation) || 0;

      updateTable(selectedTable.id, {
        rotation: (currentRotation + 90) % 180,
      });

      return;
    }

    if (selectedObject && selectedObject.shape !== "round") {
      const currentRotation = Number(selectedObject.rotation) || 0;

      updateObject(selectedObject.id, {
        rotation: (currentRotation + 90) % 180,
      });
    }
  }

  /*
   * ==========================================
   * GUARDAR
   * ==========================================
   */

  async function handleSave() {
    setSaving(true);
    setSaveError("");

    try {
      /*
       * MESAS
       */

      for (
        const table of tables
      ) {
        const tablePayload =
          {
            celebration_id:
              celebrationId,

            name:
              table.name,

            shape:
              table.shape,

            capacity:
              Number(
                table.capacity
              ) || 0,

            chair_count:
              Number(
                table.chair_count
              ) || 0,

            chairs:
              table.chairs ??
              [],

            x_m:
              Number(
                table.x_m
              ),

            y_m:
              Number(
                table.y_m
              ),

            width_m:
              table.width_m !==
              null
                ? Number(
                    table.width_m
                  )
                : null,

            height_m:
              table.height_m !==
              null
                ? Number(
                    table.height_m
                  )
                : null,

            diameter_m:
              table.diameter_m !==
              null
                ? Number(
                    table.diameter_m
                  )
                : null,

            rotation:
              Number(
                table.rotation
              ) || 0,
          };

        if (
          table.isNew
        ) {
          const {
            error,
          } =
            await supabase
              .from(
                "tables"
              )
              .insert(
                tablePayload
              );

          if (error) {
            throw error;
          }
        } else {
          const {
            error,
          } =
            await supabase
              .from(
                "tables"
              )
              .update({
                name:
                  tablePayload.name,

                shape:
                  tablePayload.shape,

                capacity:
                  tablePayload.capacity,

                chair_count:
                  tablePayload.chair_count,

                chairs:
                  tablePayload.chairs,

                x_m:
                  tablePayload.x_m,

                y_m:
                  tablePayload.y_m,

                width_m:
                  tablePayload.width_m,

                height_m:
                  tablePayload.height_m,

                diameter_m:
                  tablePayload.diameter_m,

                rotation:
                  tablePayload.rotation,
              })
              .eq(
                "id",
                table.id
              )
              .eq(
                "celebration_id",
                celebrationId
              );

          if (error) {
            throw error;
          }
        }
      }

      /*
       * OBJETOS AUXILIARES
       */

      for (
        const object of
          seatingObjects
      ) {
        const objectPayload =
          {
            celebration_id:
              celebrationId,

            type:
              object.type,

            name:
              object.name,

            shape:
              object.shape,

            x_m:
              Number(
                object.x_m
              ),

            y_m:
              Number(
                object.y_m
              ),

            width_m:
              object.width_m !==
              null
                ? Number(
                    object.width_m
                  )
                : null,

            height_m:
              object.height_m !==
              null
                ? Number(
                    object.height_m
                  )
                : null,

            diameter_m:
              object.diameter_m !==
              null
                ? Number(
                    object.diameter_m
                  )
                : null,

            rotation:
              Number(
                object.rotation
              ) || 0,

            updated_at:
              new Date().toISOString(),
          };

        if (
          object.isNew
        ) {
          const {
            error,
          } =
            await supabase
              .from(
                "seating_objects"
              )
              .insert(
                objectPayload
              );

          if (error) {
            throw error;
          }
        } else {
          const {
            error,
          } =
            await supabase
              .from(
                "seating_objects"
              )
              .update(
                objectPayload
              )
              .eq(
                "id",
                object.id
              )
              .eq(
                "celebration_id",
                celebrationId
              );

          if (error) {
            throw error;
          }
        }
      }

      /*
       * GUARDADO CORRECTO
       */

      setTables(
        (current) =>
          current.map(
            (table) => ({
              ...table,
              isNew: false,
            })
          )
      );

      setSeatingObjects(
        (current) =>
          current.map(
            (object) => ({
              ...object,
              isNew: false,
            })
          )
      );

      setSaved(true);
    } catch (
      error
    ) {
      console.error(
        "Error saving seating:",
        error
      );

      setSaveError(
        "No pudimos guardar los cambios."
      );
    } finally {
      setSaving(
        false
      );
    }
  }

  /*
   * ==========================================
   * SELECCIONADOS
   * ==========================================
   */

  const selectedTable =
    tables.find(
      (table) =>
        table.id ===
        selectedId
    );

  const selectedObject =
    seatingObjects.find(
      (object) =>
        object.id ===
        selectedId
    );

  /*
   * ==========================================
   * RENDER
   * ==========================================
   */

  return (
    <>
      {/* ====================================== */}
      {/* HEADER */}
      {/* ====================================== */}

      <header className="flex h-[72px] items-center justify-between border-b border-[#DDD6C9] bg-[#FCFAF5] px-6">

        <div className="flex items-center gap-6">

          <a
            href={`/ubica/studio/celebrations/${celebrationId}`}
            className="text-[12px] font-semibold tracking-[0.08em] text-[#788870] hover:underline"
          >
            ← CELEBRACIÓN
          </a>

          <div className="h-7 w-px bg-[#DDD6C9]" />

          <div>

            <p className="text-[11px] uppercase tracking-[0.14em] text-[#788870]">
              SEATING STUDIO
            </p>

            <h1 className="font-serif text-xl">
              {celebrationName}
            </h1>

          </div>

        </div>

        <div className="flex items-center gap-4">

          <div className="text-right">

            <p className="text-[11px] uppercase tracking-[0.1em] text-[#99958B]">
              ESPACIO
            </p>

            <p className="text-[13px] font-medium text-[#595951]">
              {venueWidth}{" "}
              m ×{" "}
              {venueHeight}{" "}
              m
            </p>

          </div>

          <div className="h-7 w-px bg-[#DDD6C9]" />

          <span className="text-[12px] text-[#77756D]">
            {tables.length}{" "}
            mesas
          </span>

          <button
            type="button"
            onClick={
              handleSave
            }
            disabled={
              saving ||
              saved
            }
            className="rounded-[7px] bg-[#788870] px-4 py-2.5 text-[11px] font-semibold tracking-[0.08em] text-white transition hover:bg-[#697961] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "GUARDANDO..."
              : saved
                ? "GUARDADO"
                : "GUARDAR"}
          </button>

          <UserMenu />

        </div>

      </header>

      {/* ====================================== */}
      {/* TOOLBAR */}
      {/* ====================================== */}

      <div className="relative flex h-[58px] items-center gap-2 border-b border-[#DDD6C9] bg-[#FCFAF5] px-6">

        <div className="relative">

          <button
            type="button"
            onClick={() =>
              setShowTableMenu(
                (
                  value
                ) =>
                  !value
              )
            }
            className="rounded-[6px] bg-[#788870] px-4 py-2 text-[11px] font-semibold tracking-[0.08em] text-white"
          >
            + MESA
          </button>

          {showTableMenu && (
            <div className="absolute left-0 top-11 z-50 w-56 rounded-xl border border-[#DDD6C9] bg-[#FCFAF5] p-2 shadow-[0_12px_30px_rgba(70,65,55,0.16)]">

              <button
                type="button"
                onClick={() =>
                  createTable(
                    "round"
                  )
                }
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-[#F3EFE7]"
              >

                <div className="h-8 w-8 rounded-full border-2 border-[#788870]" />

                <div>

                  <p className="text-sm font-medium text-[#45453F]">
                    Mesa circular
                  </p>

                  <p className="text-[12px] text-[#77756D]">
                    Ø 1,80 m
                  </p>

                </div>

              </button>

              <button
                type="button"
                onClick={() =>
                  createTable(
                    "square"
                  )
                }
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-[#F3EFE7]"
              >

                <div className="h-8 w-8 border-2 border-[#788870]" />

                <div>

                  <p className="text-sm font-medium text-[#45453F]">
                    Mesa cuadrada
                  </p>

                  <p className="text-[12px] text-[#77756D]">
                    1,80 × 1,80 m
                  </p>

                </div>

              </button>

              <button
                type="button"
                onClick={() =>
                  createTable(
                    "rectangle"
                  )
                }
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-[#F3EFE7]"
              >

                <div className="h-5 w-9 border-2 border-[#788870]" />

                <div>

                  <p className="text-sm font-medium text-[#45453F]">
                    Mesa rectangular
                  </p>

                  <p className="text-[12px] text-[#77756D]">
                    2,40 × 1,00 m
                  </p>

                </div>

              </button>

            </div>
          )}

        </div>

        <button
          type="button"
          className="rounded-[6px] border border-[#D8D0C3] px-4 py-2 text-[11px] font-semibold tracking-[0.08em] text-[#687461]"
        >
          ELEMENTOS
        </button>

        <div className="mx-3 h-6 w-px bg-[#DDD6C9]" />

        <button
          type="button"
          onClick={zoomOut}
          disabled={zoom <= 0.5}
          aria-label="Alejar"
          className="rounded-[6px] border border-[#D8D0C3] px-3 py-2 text-[11px] text-[#687461] transition hover:bg-[#F3EFE7] disabled:cursor-not-allowed disabled:opacity-40"
        >
          −
        </button>

        <button
          type="button"
          onClick={resetZoom}
          aria-label="Restablecer zoom"
          className="min-w-[55px] rounded-[6px] px-2 py-2 text-center text-[11px] font-medium text-[#77756D] transition hover:bg-[#F3EFE7]"
        >
          {Math.round(zoom * 100)}%
        </button>

        <button
          type="button"
          onClick={zoomIn}
          disabled={zoom >= 2}
          aria-label="Acercar"
          className="rounded-[6px] border border-[#D8D0C3] px-3 py-2 text-[11px] text-[#687461] transition hover:bg-[#F3EFE7] disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>

        <div className="ml-auto flex items-center gap-3">

          <span className="text-[11px] text-[#99958B]">
            CUADRÍCULA{" "}
            {gridSize}{" "}
            m
          </span>

          {saveError && (
            <span className="text-[11px] text-[#9A6658]">
              {
                saveError
              }
            </span>
          )}

          <button
            type="button"
            className="rounded-[6px] border border-[#D8D0C3] px-4 py-2 text-[11px] text-[#687461]"
          >
            DESHACER
          </button>

          <button
            type="button"
            className="rounded-[6px] border border-[#D8D0C3] px-4 py-2 text-[11px] text-[#687461]"
          >
            REHACER
          </button>

        </div>

      </div>

      {/* ====================================== */}
      {/* WORKSPACE */}

      <div className="flex h-[calc(100vh-130px)] min-w-0">

        {/* LEFT PANEL */}

        <aside
          className={
            leftPanelOpen
              ? "w-[220px] shrink-0 border-r border-[#DDD6C9] bg-[#FCFAF5] p-4 transition-[width] duration-200"
              : "w-[44px] shrink-0 border-r border-[#DDD6C9] bg-[#FCFAF5] transition-[width] duration-200"
          }
        >

          {leftPanelOpen ? (
            <>
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#788870]">
                  ELEMENTOS
                </p>

                <button
                  type="button"
                  onClick={() => setLeftPanelOpen(false)}
                  aria-label="Colapsar elementos"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD6C9] bg-[#FCFAF5] text-lg leading-none text-[#687461] transition hover:bg-[#F3EFE7]"
                >
                  ‹
                </button>
              </div>

              <div className="mt-4">

          <div className="mt-4 space-y-2">

            <div className="relative">

              <button
                type="button"
                onClick={() =>
                  setShowObjectMenu(
                    (
                      value
                    ) =>
                      !value
                  )
                }
                className="flex w-full items-center justify-between rounded-[7px] border border-[#E3DDD2] bg-[#FEFCF8] px-3 py-3 text-left text-[12px] text-[#66665E] transition hover:border-[#B9C1B0] hover:bg-[#F5F1E8]"
              >

                <span>
                  Mesa auxiliar
                </span>

                <span>
                  +
                </span>

              </button>

              {showObjectMenu && (
                <div className="absolute left-full top-0 z-50 ml-2 w-52 rounded-xl border border-[#DDD6C9] bg-[#FCFAF5] p-2 shadow-[0_12px_30px_rgba(70,65,55,0.16)]">

                  <p className="px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-[#99958B]">
                    FORMA
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      createAuxiliaryTable(
                        "round"
                      )
                    }
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-[#F3EFE7]"
                  >

                    <div className="h-7 w-7 rounded-full border-2 border-[#9A8068]" />

                    <div>

                      <p className="text-sm text-[#45453F]">
                        Circular
                      </p>

                      <p className="text-[11px] text-[#99958B]">
                        Ø 1,20 m
                      </p>

                    </div>

                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      createAuxiliaryTable(
                        "square"
                      )
                    }
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-[#F3EFE7]"
                  >

                    <div className="h-7 w-7 border-2 border-[#9A8068]" />

                    <div>

                      <p className="text-sm text-[#45453F]">
                        Cuadrada
                      </p>

                      <p className="text-[11px] text-[#99958B]">
                        1,50 × 1,50 m
                      </p>

                    </div>

                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      createAuxiliaryTable(
                        "rectangle"
                      )
                    }
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-[#F3EFE7]"
                  >

                    <div className="h-5 w-9 border-2 border-[#9A8068]" />

                    <div>

                      <p className="text-sm text-[#45453F]">
                        Rectangular
                      </p>

                      <p className="text-[11px] text-[#99958B]">
                        2,00 × 0,80 m
                      </p>

                    </div>

                  </button>

                </div>
              )}

            </div>

            <button
              type="button"
              onClick={() =>
                createElement(
                  "dance_floor"
                )
              }
              className="flex w-full items-center rounded-[7px] border border-[#E3DDD2] bg-[#FEFCF8] px-3 py-3 text-left text-[12px] text-[#66665E] transition hover:border-[#B9C1B0] hover:bg-[#F5F1E8]"
            >
              Pista de baile
            </button>

            <button
              type="button"
              onClick={() =>
                createElement(
                  "bar"
                )
              }
              className="flex w-full items-center rounded-[7px] border border-[#E3DDD2] bg-[#FEFCF8] px-3 py-3 text-left text-[12px] text-[#66665E] transition hover:border-[#B9C1B0] hover:bg-[#F5F1E8]"
            >
              Bar
            </button>

            <button
              type="button"
              onClick={() =>
                createElement(
                  "stage"
                )
              }
              className="flex w-full items-center rounded-[7px] border border-[#E3DDD2] bg-[#FEFCF8] px-3 py-3 text-left text-[12px] text-[#66665E] transition hover:border-[#B9C1B0] hover:bg-[#F5F1E8]"
            >
              Escenario
            </button>

            <button
              type="button"
              onClick={() =>
                createElement(
                  "entrance"
                )
              }
              className="flex w-full items-center rounded-[7px] border border-[#E3DDD2] bg-[#FEFCF8] px-3 py-3 text-left text-[12px] text-[#66665E] transition hover:border-[#B9C1B0] hover:bg-[#F5F1E8]"
            >
              Entrada
            </button>

          </div>

          <div className="mt-8 rounded-[8px] bg-[#F3EFE7] p-4">

            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#788870]">
              ESCALA
            </p>

            <p className="mt-2 text-[13px] text-[#77756D]">
              1 m ={" "}
              {pixelsPerMeter}px
            </p>

            <p className="mt-1 text-[12px] text-[#99958B]">
              Cada cuadrícula ={" "}
              {gridSize} m
            </p>

          </div>
            </div>
          </>
          ) : (
            <div className="flex h-full items-start justify-center pt-3">
              <button
                type="button"
                onClick={() => setLeftPanelOpen(true)}
                aria-label="Mostrar elementos"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD6C9] bg-[#FCFAF5] text-lg leading-none text-[#687461] transition hover:bg-[#F3EFE7]"
              >
                ›
              </button>
            </div>
          )}

        </aside>


        {/* CANVAS */}

        <SeatingCanvas
          tables={tables}
          seatingObjects={
            seatingObjects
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
          pixelsPerMeter={
            pixelsPerMeter
          }
          zoom={zoom}
          onTablesChange={
            handleTablesChange
          }
          onObjectsChange={
            handleObjectsChange
          }
          onSelectionChange={(
            id
          ) =>
            setSelectedId(
              id
            )
          }
        />


        {/* RIGHT PANEL */}

        <aside
          className={
            rightPanelOpen
              ? "w-[300px] shrink-0 overflow-y-auto border-l border-[#DDD6C9] bg-[#FCFAF5] p-5 transition-[width] duration-200"
              : "w-[44px] shrink-0 border-l border-[#DDD6C9] bg-[#FCFAF5] transition-[width] duration-200"
          }
        >

          {rightPanelOpen ? (
            <>
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#788870]">
                  PROPIEDADES
                </p>

                <button
                  type="button"
                  onClick={() => setRightPanelOpen(false)}
                  aria-label="Colapsar propiedades"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD6C9] bg-[#FCFAF5] text-lg leading-none text-[#687461] transition hover:bg-[#F3EFE7]"
                >
                  ›
                </button>
              </div>

          {/* MESA SELECCIONADA */}

          {selectedTable && (
            <div className="mt-6 rounded-[8px] border border-[#E3DDD2] bg-[#FEFCF8] p-4">

              <p className="text-[11px] uppercase tracking-[0.12em] text-[#99958B]">
                MESA
              </p>

              {/* NOMBRE */}

              <label className="mt-4 block text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                NOMBRE
              </label>

              <input
                value={
                  selectedTable.name
                }
                onChange={(
                  event
                ) =>
                  updateTable(
                    selectedTable.id,
                    {
                      name:
                        event
                          .target
                          .value,
                    }
                  )
                }
                className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs text-[#45453F] outline-none"
              />

              {/* FORMA */}

              <label className="mt-3 block text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                FORMA
              </label>

              <select
                value={
                  selectedTable.shape
                }
                onChange={(
                  event
                ) => {
                  const newShape =
                    event
                      .target
                      .value;

                  const updatedTable =
                    {
                      ...selectedTable,
                      shape:
                        newShape,
                    };

                  updateTable(
                    selectedTable.id,
                    {
                      shape:
                        newShape,

                      chairs:
                        generateInitialChairs(
                          updatedTable
                        ),
                    }
                  );
                }}
                className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs text-[#45453F] outline-none"
              >

                <option value="round">
                  Circular
                </option>

                <option value="square">
                  Cuadrada
                </option>

                <option value="rectangle">
                  Rectangular
                </option>

              </select>

              {/* CAPACIDAD / SILLAS */}

              <div className="mt-3 grid grid-cols-2 gap-2">

                <div>

                  <label className="text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                    CAPACIDAD
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={
                      selectedTable.capacity
                    }
                    onChange={(
                      event
                    ) =>
                      updateTable(
                        selectedTable.id,
                        {
                          capacity:
                            Number(
                              event
                                .target
                                .value
                            ),
                        }
                      )
                    }
                    className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs outline-none"
                  />

                </div>

                <div>

                  <label className="text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                    SILLAS
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={
                      Number(
                        selectedTable.chair_count
                      ) || 0
                    }
                    onChange={(
                      event
                    ) =>
                      updateChairCount(
                        selectedTable.id,
                        Number(
                          event
                            .target
                            .value
                        )
                      )
                    }
                    className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs outline-none"
                  />

                </div>

              </div>

              {/* MEDIDAS */}

              {selectedTable.shape ===
              "round" ? (
                <div className="mt-3">

                  <label className="text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                    DIÁMETRO · M
                  </label>

                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={
                      selectedTable.diameter_m ??
                      1.8
                    }
                    onChange={(
                      event
                    ) =>
                      updateTable(
                        selectedTable.id,
                        {
                          diameter_m:
                            Number(
                              event
                                .target
                                .value
                            ),
                          width_m:
                            null,
                          height_m:
                            null,
                        }
                      )
                    }
                    className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs outline-none"
                  />

                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2">

                  <div>

                    <label className="text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                      ANCHO · M
                    </label>

                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={
                        selectedTable.width_m ??
                        1.8
                      }
                      onChange={(
                        event
                      ) =>
                        updateTable(
                          selectedTable.id,
                          {
                            width_m:
                              Number(
                                event
                                  .target
                                  .value
                              ),
                          }
                        )
                      }
                      className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs outline-none"
                    />

                  </div>

                  <div>

                    <label className="text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                      FONDO · M
                    </label>

                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={
                        selectedTable.height_m ??
                        1.0
                      }
                      onChange={(
                        event
                      ) =>
                        updateTable(
                          selectedTable.id,
                          {
                            height_m:
                              Number(
                                event
                                  .target
                                  .value
                              ),
                          }
                        )
                      }
                      className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs outline-none"
                    />

                  </div>

                </div>
              )}

              {/* POSICIÓN */}

              <div className="mt-4 rounded bg-[#F3EFE7] p-3">

                <p className="text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                  POSICIÓN
                </p>

                <p className="mt-1 text-[12px] text-[#77756D]">
                  X{" "}
                  {Number(
                    selectedTable.x_m
                  ).toFixed(
                    2
                  )}{" "}
                  m
                </p>

                <p className="mt-1 text-[12px] text-[#77756D]">
                  Y{" "}
                  {Number(
                    selectedTable.y_m
                  ).toFixed(
                    2
                  )}{" "}
                  m
                </p>

              </div>

              {selectedTable.shape !== "round" && (
                <button
                  type="button"
                  onClick={rotateSelected}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-[7px] border border-[#D8D0C3] bg-[#FCFAF5] px-3 py-2.5 text-[11px] font-semibold tracking-[0.08em] text-[#687461] transition hover:bg-[#F3EFE7]"
                >
                  ↻ ROTAR 90°
                </button>
              )}

              {/* SILLAS */}

              <div className="mt-4 rounded bg-[#F3EFE7] p-3">

                <p className="text-[10px] uppercase tracking-[0.1em] text-[#788870]">
                  SILLAS
                </p>

                <p className="mt-1 text-[12px] text-[#77756D]">
                  {
                    selectedTable
                      .chairs
                      ?.length ??
                    0
                  }{" "}
                  sillas configuradas
                </p>

                <p className="mt-2 text-[11px] leading-4 text-[#99958B]">
                  Puedes arrastrar cada silla directamente sobre el plano.
                </p>

              </div>

            </div>
          )}

          {/* OBJETO AUXILIAR */}

          {selectedObject && (
            <div className="mt-6 rounded-[8px] border border-[#E3DDD2] bg-[#FEFCF8] p-4">

              <p className="text-[11px] uppercase tracking-[0.12em] text-[#99958B]">
                ELEMENTO
              </p>

              <label className="mt-4 block text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                NOMBRE
              </label>

              <input
                value={
                  selectedObject.name
                }
                onChange={(
                  event
                ) =>
                  updateObject(
                    selectedObject.id,
                    {
                      name:
                        event
                          .target
                          .value,
                    }
                  )
                }
                className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs text-[#45453F] outline-none"
              />

              <label className="mt-3 block text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                FORMA
              </label>

              <select
                value={
                  selectedObject.shape
                }
                onChange={(event) =>
                  updateObject(
                    selectedObject.id,
                    {
                      shape:
                        event.target.value,
                    }
                  )
                }
                className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs text-[#45453F] outline-none"
              >

                <option value="round">
                  Circular
                </option>

                <option value="square">
                  Cuadrada
                </option>

                <option value="rectangle">
                  Rectangular
                </option>

              </select>

              {selectedObject.shape ===
              "round" ? (
                <div className="mt-3">

                  <label className="text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                    DIÁMETRO · M
                  </label>

                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={
                      selectedObject.diameter_m ??
                      1.2
                    }
                    onChange={(event) =>
                      updateObject(
                        selectedObject.id,
                        {
                          diameter_m:
                            Number(
                              event.target.value
                            ),
                          width_m:
                            null,
                          height_m:
                            null,
                        }
                      )
                    }
                    className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs outline-none"
                  />

                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2">

                  <div>
                    <label className="text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                      ANCHO · M
                    </label>

                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={
                        selectedObject.width_m ??
                        2.0
                      }
                      onChange={(event) =>
                        updateObject(
                          selectedObject.id,
                          {
                            width_m:
                              Number(
                                event.target.value
                              ),
                          }
                        )
                      }
                      className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-[0.1em] text-[#99958B]">
                      FONDO · M
                    </label>

                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={
                        selectedObject.height_m ??
                        1.0
                      }
                      onChange={(event) =>
                        updateObject(
                          selectedObject.id,
                          {
                            height_m:
                              Number(
                                event.target.value
                              ),
                          }
                        )
                      }
                      className="mt-1 w-full rounded border border-[#E3DDD2] bg-[#FCFAF5] px-2 py-1.5 text-xs outline-none"
                    />
                  </div>

                </div>
              )}

              {selectedObject.shape !== "round" && (
                <button
                  type="button"
                  onClick={rotateSelected}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-[7px] border border-[#D8D0C3] bg-[#FCFAF5] px-3 py-2.5 text-[11px] font-semibold tracking-[0.08em] text-[#687461] transition hover:bg-[#F3EFE7]"
                >
                  ↻ ROTAR 90°
                </button>
              )}

              <div className="mt-3 rounded bg-[#F3EFE7] p-3">

                <p className="text-[11px] text-[#77756D]">
                  Posición
                </p>

                <p className="mt-1 text-[11px] text-[#99958B]">
                  X{" "}
                  {Number(
                    selectedObject.x_m
                  ).toFixed(
                    2
                  )}{" "}
                  m · Y{" "}
                  {Number(
                    selectedObject.y_m
                  ).toFixed(
                    2
                  )}{" "}
                  m
                </p>

              </div>

            </div>
          )}

          </>
          ) : (
            <div className="flex h-full items-start justify-center pt-3">
              <button
                type="button"
                onClick={() => setRightPanelOpen(true)}
                aria-label="Mostrar propiedades"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD6C9] bg-[#FCFAF5] text-lg leading-none text-[#687461] transition hover:bg-[#F3EFE7]"
              >
                ‹
              </button>
            </div>
          )}

        </aside>

      </div>
    </>
  );
}

export default function SeatingStudio(props: SeatingStudioProps) {
  return (
    <SeatingZoomProvider>
      <SeatingStudioContent {...props} />
    </SeatingZoomProvider>
  );
}