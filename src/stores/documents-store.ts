import { create } from "zustand";
import {
  clampPage,
  clampZoom,
  type ProjectDocument,
  ZOOM_STEP,
} from "@/domain/documents";

type DocumentsState = {
  open: boolean;
  /** The chosen document, or null for the current module's first document. */
  chosen: number | null;
  page: number;
  zoom: number;
  toggle: () => void;
  close: () => void;
  choose: (index: number) => void;
  turnPage: (by: number, document: ProjectDocument) => void;
  zoomIn: () => void;
  zoomOut: () => void;
};

/** PROPOSED feature: the state of the document viewer panel. */
export const useDocumentsStore = create<DocumentsState>()((set) => ({
  open: false,
  chosen: null,
  page: 1,
  zoom: 100,
  toggle: () => set(({ open }) => ({ open: !open, page: 1 })),
  close: () => set({ open: false, page: 1 }),
  choose: (index) => set({ chosen: index, page: 1 }),
  turnPage: (by, document) =>
    set(({ page }) => ({ page: clampPage(page + by, document) })),
  zoomIn: () => set(({ zoom }) => ({ zoom: clampZoom(zoom + ZOOM_STEP) })),
  zoomOut: () => set(({ zoom }) => ({ zoom: clampZoom(zoom - ZOOM_STEP) })),
}));
