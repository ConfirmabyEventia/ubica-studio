"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

type SeatingZoomContextType = {
  zoom: number;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
};

const SeatingZoomContext =
  createContext<SeatingZoomContextType | null>(null);

const ZOOM_LEVELS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export function SeatingZoomProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [zoom, setZoom] = useState(1);

  function zoomIn() {
    setZoom((current) => {
      const currentIndex = ZOOM_LEVELS.indexOf(current);

      if (
        currentIndex === -1 ||
        currentIndex >= ZOOM_LEVELS.length - 1
      ) {
        return current;
      }

      return ZOOM_LEVELS[currentIndex + 1];
    });
  }

  function zoomOut() {
    setZoom((current) => {
      const currentIndex = ZOOM_LEVELS.indexOf(current);

      if (
        currentIndex <= 0
      ) {
        return current;
      }

      return ZOOM_LEVELS[currentIndex - 1];
    });
  }

  function resetZoom() {
    setZoom(1);
  }

  return (
    <SeatingZoomContext.Provider
      value={{
        zoom,
        zoomIn,
        zoomOut,
        resetZoom,
      }}
    >
      {children}
    </SeatingZoomContext.Provider>
  );
}

export function useSeatingZoom() {
  const context = useContext(
    SeatingZoomContext
  );

  if (!context) {
    throw new Error(
      "useSeatingZoom must be used inside SeatingZoomProvider"
    );
  }

  return context;
}