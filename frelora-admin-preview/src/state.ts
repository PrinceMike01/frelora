import { createContext, useContext } from "react";

/** What is chosen or typed right now. It lives in the open page only and is gone after a refresh. */
type Texts = Record<string, string>;
export interface ViewState { tabs: Texts; search: Texts; forms: Record<string, Texts> }
export const EMPTY: ViewState = { tabs: {}, search: {}, forms: {} };

interface Preview { view: ViewState; change: (part: Partial<ViewState>) => void; nothing: (what?: "saved" | "sent") => void; say: (message: string) => void }
export const PreviewContext = createContext<Preview | null>(null);
export function usePreview(): Preview {
  const preview = useContext(PreviewContext);
  if (!preview) throw new Error("PreviewContext is missing");
  return preview;
}
export const go = (page: string) => { location.hash = page; };
