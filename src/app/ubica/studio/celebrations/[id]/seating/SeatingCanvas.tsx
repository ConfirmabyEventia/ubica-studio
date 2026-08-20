"use client";

import { useRef, useState } from "react";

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
  chair_count?: number | string;
  chairs?: Chair[];
  x_m: number | string;
  y_m: number | string;
  width_m: number | string | null;
  height_m: number | string | null;
  diameter_m: number | string | null;
  rotation: number | string;
  isNew?: boolean;
};

type SeatingObject = {
  id: string;
  type: string;
  name: string;
  shape: string;
  x_m: number | string;
  y_m: number | string;
  width_m: number | string | null;
  height_m: number | string | null;
  diameter_m: number | string | null;
  rotation: number | string;
  isNew?: boolean;
};

type SeatingCanvasProps = {
  tables: Table[];
  seatingObjects: SeatingObject[];
  venueWidth: number;
  venueHeight: number;
  gridSize: number;
  pixelsPerMeter: number;
  zoom: number;
  onTablesChange?: (tables: Table[]) => void;
  onObjectsChange?: (objects: SeatingObject[]) => void;
  onSelectionChange?: (
    id: string,
    type: "table" | "object"
  ) => void;
};

function normalizedRotation(
  value: number | string | null | undefined
) {
  return ((Number(value) || 0) % 360 + 360) % 360;
}

function rotatePoint(
  x: number,
  y: number,
  degrees: number
) {
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  return {
    x: x * cos - y * sin,
    y: x * sin + y * cos,
  };
}

export default function SeatingCanvas({
  tables,
  seatingObjects,
  venueWidth,
  venueHeight,
  gridSize,
  pixelsPerMeter,
  zoom,
  onTablesChange,
  onObjectsChange,
  onSelectionChange,
}: SeatingCanvasProps) {
  const [selectedId, setSelectedId] =
    useState<string | null>(
      tables[0]?.id ?? seatingObjects[0]?.id ?? null
    );

  const [selectedType, setSelectedType] =
    useState<"table" | "object">(
      tables.length > 0
        ? "table"
        : seatingObjects.length > 0
          ? "object"
          : "table"
    );

  const canvasRef = useRef<HTMLDivElement>(null);

  const chairGap = 0.3;
  const scaledPixelsPerMeter = pixelsPerMeter * zoom;

  const canvasWidth =
    venueWidth * scaledPixelsPerMeter;

  const canvasHeight =
    venueHeight * scaledPixelsPerMeter;

  const gridPixels =
    gridSize * scaledPixelsPerMeter;

  function selectItem(
    id: string,
    type: "table" | "object"
  ) {
    setSelectedId(id);
    setSelectedType(type);
    onSelectionChange?.(id, type);
  }

  function snapToGrid(value: number) {
    return Math.round(value / gridSize) * gridSize;
  }

  function getDimensions(
    item: Table | SeatingObject
  ) {
    const diameterM = Number(item.diameter_m) || 1.8;

    const widthM =
      Number(item.width_m) ||
      (item.shape === "round"
        ? diameterM
        : item.shape === "square"
          ? 1.8
          : 2.4);

    const heightM =
      Number(item.height_m) ||
      (item.shape === "round"
        ? diameterM
        : item.shape === "square"
          ? 1.8
          : 1.0);

    return {
      widthM,
      heightM,
      diameterM,
    };
  }

  function getOrientedHalfExtents(
    item: Table | SeatingObject
  ) {
    const { widthM, heightM } =
      getDimensions(item);

    const rotation = normalizedRotation(
      item.rotation
    );

    const rotated90 =
      Math.abs((rotation % 180) - 90) < 0.001;

    return {
      halfWidth: (rotated90 ? heightM : widthM) / 2,
      halfHeight: (rotated90 ? widthM : heightM) / 2,
    };
  }

  function normalizeChairPosition(
    table: Table,
    x: number,
    y: number
  ) {
    const { widthM, heightM } =
      getDimensions(table);

    if (table.shape === "round") {
      const radiusX = widthM / 2 + chairGap;
      const radiusY = heightM / 2 + chairGap;
      const distance = Math.sqrt(x * x + y * y);

      if (distance === 0) {
        return {
          x_m: radiusX,
          y_m: 0,
          rotation: 90,
        };
      }

      const nx = x / distance;
      const ny = y / distance;
      const angle = Math.atan2(ny, nx);

      return {
        x_m: nx * radiusX,
        y_m: ny * radiusY,
        rotation: (angle * 180) / Math.PI + 90,
      };
    }

    const halfWidth = widthM / 2;
    const halfHeight = heightM / 2;

    const distances = [
      {
        side: "top",
        distance: Math.abs(y - (-halfHeight - chairGap)),
      },
      {
        side: "right",
        distance: Math.abs(x - (halfWidth + chairGap)),
      },
      {
        side: "bottom",
        distance: Math.abs(y - (halfHeight + chairGap)),
      },
      {
        side: "left",
        distance: Math.abs(x - (-halfWidth - chairGap)),
      },
    ].sort((a, b) => a.distance - b.distance);

    switch (distances[0].side) {
      case "top":
        return {
          x_m: Math.max(-halfWidth, Math.min(halfWidth, x)),
          y_m: -halfHeight - chairGap,
          rotation: 0,
        };

      case "right":
        return {
          x_m: halfWidth + chairGap,
          y_m: Math.max(-halfHeight, Math.min(halfHeight, y)),
          rotation: 90,
        };

      case "bottom":
        return {
          x_m: Math.max(-halfWidth, Math.min(halfWidth, x)),
          y_m: halfHeight + chairGap,
          rotation: 180,
        };

      default:
        return {
          x_m: -halfWidth - chairGap,
          y_m: Math.max(-halfHeight, Math.min(halfHeight, y)),
          rotation: 270,
        };
    }
  }

  function handleItemPointerDown(
    event: React.PointerEvent<HTMLDivElement>,
    item: Table | SeatingObject,
    type: "table" | "object"
  ) {
    event.preventDefault();
    event.stopPropagation();

    if (!canvasRef.current) {
      return;
    }

    selectItem(item.id, type);

    const startPointerX = event.clientX;
    const startPointerY = event.clientY;
    const startX = Number(item.x_m);
    const startY = Number(item.y_m);

    const { halfWidth, halfHeight } =
      getOrientedHalfExtents(item);

    function handlePointerMove(moveEvent: PointerEvent) {
      const deltaX =
        (moveEvent.clientX - startPointerX) /
        scaledPixelsPerMeter;

      const deltaY =
        (moveEvent.clientY - startPointerY) /
        scaledPixelsPerMeter;

      let newX = snapToGrid(startX + deltaX);
      let newY = snapToGrid(startY + deltaY);

      newX = Math.max(
        halfWidth,
        Math.min(venueWidth - halfWidth, newX)
      );

      newY = Math.max(
        halfHeight,
        Math.min(venueHeight - halfHeight, newY)
      );

      if (type === "table") {
        onTablesChange?.(
          tables.map((current) =>
            current.id === item.id
              ? { ...current, x_m: newX, y_m: newY }
              : current
          )
        );
      } else {
        onObjectsChange?.(
          seatingObjects.map((current) =>
            current.id === item.id
              ? { ...current, x_m: newX, y_m: newY }
              : current
          )
        );
      }
    }

    function handlePointerUp() {
      window.removeEventListener(
        "pointermove",
        handlePointerMove
      );

      window.removeEventListener(
        "pointerup",
        handlePointerUp
      );
    }

    window.addEventListener(
      "pointermove",
      handlePointerMove
    );

    window.addEventListener(
      "pointerup",
      handlePointerUp
    );
  }

  function handleChairPointerDown(
    event: React.PointerEvent<HTMLDivElement>,
    table: Table,
    chair: Chair
  ) {
    event.preventDefault();
    event.stopPropagation();

    selectItem(table.id, "table");

    const startPointerX = event.clientX;
    const startPointerY = event.clientY;
    const startChairX = Number(chair.x_m);
    const startChairY = Number(chair.y_m);

    function handlePointerMove(moveEvent: PointerEvent) {
      const deltaX =
        (moveEvent.clientX - startPointerX) /
        scaledPixelsPerMeter;

      const deltaY =
        (moveEvent.clientY - startPointerY) /
        scaledPixelsPerMeter;

      const normalized = normalizeChairPosition(
        table,
        startChairX + deltaX,
        startChairY + deltaY
      );

      onTablesChange?.(
        tables.map((current) => {
          if (current.id !== table.id) {
            return current;
          }

          return {
            ...current,
            chairs: (current.chairs ?? []).map(
              (currentChair) =>
                currentChair.id === chair.id
                  ? {
                      ...currentChair,
                      x_m: normalized.x_m,
                      y_m: normalized.y_m,
                      rotation: normalized.rotation,
                    }
                  : currentChair
            ),
          };
        })
      );
    }

    function handlePointerUp() {
      window.removeEventListener(
        "pointermove",
        handlePointerMove
      );

      window.removeEventListener(
        "pointerup",
        handlePointerUp
      );
    }

    window.addEventListener(
      "pointermove",
      handlePointerMove
    );

    window.addEventListener(
      "pointerup",
      handlePointerUp
    );
  }

  const selectedTable = tables.find(
    (table) =>
      selectedType === "table" &&
      table.id === selectedId
  );

  const selectedObject = seatingObjects.find(
    (object) =>
      selectedType === "object" &&
      object.id === selectedId
  );

  const selectedItem =
    selectedTable ?? selectedObject;

  return (
    <section className="relative flex-1 overflow-auto bg-[#F3F2ED]">
      <div
        ref={canvasRef}
        className="absolute left-12 top-12 border-2 border-[#D7D9D1] bg-[#FBFAF7] shadow-[0_12px_35px_rgba(90,100,85,0.08)]"
        style={{
          width: canvasWidth,
          height: canvasHeight,
          backgroundImage: `
            linear-gradient(
              to right,
              rgba(120,132,116,0.16) 1px,
              transparent 1px
            ),
            linear-gradient(
              to bottom,
              rgba(120,132,116,0.16) 1px,
              transparent 1px
            )
          `,
          backgroundSize: `${gridPixels}px ${gridPixels}px`,
        }}
      >
        <div className="absolute -top-7 left-0 right-0 flex justify-between text-[9px] text-[#77756D]">
          <span>0 m</span>
          <span>{venueWidth / 2} m</span>
          <span>{venueWidth} m</span>
        </div>

        <div className="absolute -left-10 top-0 bottom-0 flex flex-col justify-between text-[9px] text-[#77756D]">
          <span>0 m</span>
          <span>{venueHeight / 2} m</span>
          <span>{venueHeight} m</span>
        </div>

        {/* MESAS */}

        {tables.map((table) => {
          const { widthM, heightM } =
            getDimensions(table);

          const rotation = normalizedRotation(
            table.rotation
          );

          const widthPx = widthM * scaledPixelsPerMeter;
          const heightPx = heightM * scaledPixelsPerMeter;
          const xPx = Number(table.x_m) * scaledPixelsPerMeter;
          const yPx = Number(table.y_m) * scaledPixelsPerMeter;

          const isSelected =
            selectedType === "table" &&
            selectedId === table.id;

          const isRound = table.shape === "round";

          return (
            <div
              key={table.id}
              onPointerDown={(event) =>
                handleItemPointerDown(
                  event,
                  table,
                  "table"
                )
              }
              className={`absolute z-10 flex cursor-grab touch-none select-none items-center justify-center bg-[#FCFBF8] shadow-[0_8px_20px_rgba(90,100,85,0.08)] active:cursor-grabbing ${
                isSelected
                  ? "border-[5px] border-[#788870] ring-2 ring-[#788870]/20"
                  : "border-[5px] border-[#AEB9A6]"
              }`}
              style={{
                left: xPx,
                top: yPx,
                width: widthPx,
                height: heightPx,
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                borderRadius: isRound
                  ? "9999px"
                  : "10px",
              }}
            >
              <div
                className="pointer-events-none text-center"
                style={{
                  transform: `rotate(${-rotation}deg)`,
                }}
              >
                <p className="font-serif text-sm text-[#45453F]">
                  {table.name}
                </p>

                <p className="mt-1 text-[9px] text-[#77756D]">
                  0 / {table.capacity}
                </p>

                <p className="mt-1 text-[8px] text-[#99958B]">
                  {isRound
                    ? `Ø ${widthM.toFixed(2)} m`
                    : `${widthM.toFixed(2)} × ${heightM.toFixed(2)} m`}
                </p>

                <p className="mt-1 text-[8px] text-[#99958B]">
                  {Number(table.chair_count) || 0} sillas
                </p>
              </div>
            </div>
          );
        })}

        {/* SILLAS */}

        {tables.map((table) => {
          const tableX = Number(table.x_m);
          const tableY = Number(table.y_m);
          const tableRotation = normalizedRotation(
            table.rotation
          );

          return (table.chairs ?? []).map((chair) => {
            const rotated = rotatePoint(
              Number(chair.x_m),
              Number(chair.y_m),
              tableRotation
            );

            const chairRotation =
              Number(chair.rotation) || 0;

            return (
              <div
                key={chair.id}
                onPointerDown={(event) =>
                  handleChairPointerDown(
                    event,
                    table,
                    chair
                  )
                }
                className="absolute z-20 h-[18px] w-[24px] cursor-grab touch-none select-none rounded-[5px] border border-[#C3C8BE] bg-[#EEF0EA] shadow-[0_3px_8px_rgba(90,100,85,0.08)] active:cursor-grabbing"
                style={{
                  left:
                    (tableX + rotated.x) *
                    scaledPixelsPerMeter,
                  top:
                    (tableY + rotated.y) *
                    scaledPixelsPerMeter,
                  transform:
                    `translate(-50%, -50%) rotate(${tableRotation + chairRotation}deg)`,
                }}
              />
            );
          });
        })}

        {/* ELEMENTOS */}

        {seatingObjects.map((object) => {
          const {
            widthM,
            heightM,
            diameterM,
          } = getDimensions(object);

          const rotation = normalizedRotation(
            object.rotation
          );

          const widthPx = widthM * scaledPixelsPerMeter;
          const heightPx = heightM * scaledPixelsPerMeter;
          const xPx = Number(object.x_m) * scaledPixelsPerMeter;
          const yPx = Number(object.y_m) * scaledPixelsPerMeter;

          const isSelected =
            selectedType === "object" &&
            selectedId === object.id;

          const isRound = object.shape === "round";

          return (
            <div
              key={object.id}
              onPointerDown={(event) =>
                handleItemPointerDown(
                  event,
                  object,
                  "object"
                )
              }
              className={`absolute z-30 flex cursor-grab touch-none select-none items-center justify-center bg-[#E9EDE5] shadow-[0_8px_20px_rgba(90,100,85,0.08)] active:cursor-grabbing ${
                isSelected
                  ? "border-[4px] border-[#87977F] ring-2 ring-[#87977F]/20"
                  : "border-[4px] border-[#B8C1B2]"
              }`}
              style={{
                left: xPx,
                top: yPx,
                width: widthPx,
                height: heightPx,
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                borderRadius: isRound
                  ? "9999px"
                  : "6px",
              }}
            >
              <div
                className="pointer-events-none text-center"
                style={{
                  transform: `rotate(${-rotation}deg)`,
                }}
              >
                <p className="font-serif text-sm text-[#41453F]">
                  {object.name}
                </p>

                <p className="mt-1 text-[8px] text-[#858A81]">
                  {isRound
                    ? `Ø ${diameterM.toFixed(2)} m`
                    : `${widthM.toFixed(2)} × ${heightM.toFixed(2)} m`}
                </p>
              </div>
            </div>
          );
        })}

        {tables.length === 0 &&
          seatingObjects.length === 0 && (
            <div className="absolute inset-0 z-0 flex items-center justify-center">
              <div className="rounded-full border border-[#D9DDD5] bg-[#FBFAF7]/95 px-5 py-2 text-[9px] text-[#77756D]">
                Agrega mesas y organiza los elementos de tu celebración
              </div>
            </div>
          )}
      </div>

      {selectedItem && (
        <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full border border-[#D9DDD5] bg-[#FBFAF7]/95 px-5 py-2 text-[9px] text-[#77756D] shadow-sm">
          {selectedItem.name} · X {Number(selectedItem.x_m).toFixed(2)} m · Y {Number(selectedItem.y_m).toFixed(2)} m
        </div>
      )}

      <div className="fixed bottom-6 right-[300px] z-40 rounded-full border border-[#D9DDD5] bg-[#FBFAF7]/95 px-5 py-2 text-[9px] text-[#77756D]">
        1 cuadrícula = {gridSize} m
      </div>
    </section>
  );
}