import type { SearchHistoryItem } from "./types";

const HISTORY_KEY = "lmis-catalog-history";

const canUseStorage = () => typeof window !== "undefined" && Boolean(window.localStorage);

export const readHistory = (): SearchHistoryItem[] => {
  if (!canUseStorage()) return [];

  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as SearchHistoryItem[]) : [];
  } catch {
    return [];
  }
};

export const saveHistoryItem = (item: SearchHistoryItem) => {
  if (!canUseStorage()) return;
  const next = [item, ...readHistory().filter((history) => history.nsn !== item.nsn)].slice(0, 25);
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
};

export const clearHistory = () => {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(HISTORY_KEY);
};
