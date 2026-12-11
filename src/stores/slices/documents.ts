import {
  clampPage,
  clampZoom,
  type ProjectDocument,
  ZOOM_STEP,
} from "@/domain/documents";
import type { Slice } from "./types";

export type DocumentsSlice = {
  documentsOpen: boolean;
  /** The chosen document, or null for the current module's first document. */
  chosenDocument: number | null;
  documentPage: number;
  documentZoom: number;
  toggleDocuments: () => void;
  closeDocuments: () => void;
  chooseDocument: (index: number) => void;
  turnDocumentPage: (by: number, document: ProjectDocument) => void;
  zoomDocumentIn: () => void;
  zoomDocumentOut: () => void;
};

/** PROPOSED feature: the state of the document viewer panel. */
export const createDocumentsSlice: Slice<DocumentsSlice> = (set) => ({
  documentsOpen: false,
  chosenDocument: null,
  documentPage: 1,
  documentZoom: 100,
  toggleDocuments: () =>
    set(({ documentsOpen }) => ({
      documentsOpen: !documentsOpen,
      documentPage: 1,
    })),
  closeDocuments: () => set({ documentsOpen: false, documentPage: 1 }),
  chooseDocument: (index) => set({ chosenDocument: index, documentPage: 1 }),
  turnDocumentPage: (by, document) =>
    set(({ documentPage }) => ({
      documentPage: clampPage(documentPage + by, document),
    })),
  zoomDocumentIn: () =>
    set(({ documentZoom }) => ({
      documentZoom: clampZoom(documentZoom + ZOOM_STEP),
    })),
  zoomDocumentOut: () =>
    set(({ documentZoom }) => ({
      documentZoom: clampZoom(documentZoom - ZOOM_STEP),
    })),
});
