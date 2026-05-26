"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { MAX_COMPARE_COLLEGES } from "@/constants/app";

type CompareContextValue = {
  selectedIds: string[];
  setSelectedIds: (ids: string[]) => void;
  toggleCollege: (id: string) => void;
  removeCollege: (id: string) => void;
  clear: () => void;
  isSelected: (id: string) => boolean;
};

const STORAGE_KEY = "campuscompass_compare_ids";
const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) setSelectedIds(JSON.parse(stored));
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedIds));
  }, [selectedIds]);

  const setUniqueSelectedIds = useCallback((ids: string[]) => {
    setSelectedIds(Array.from(new Set(ids)).slice(0, MAX_COMPARE_COLLEGES));
  }, []);

  const toggleCollege = useCallback((id: string) => {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= MAX_COMPARE_COLLEGES) return current;
      return [...current, id];
    });
  }, []);

  const removeCollege = useCallback((id: string) => {
    setSelectedIds((current) => current.filter((item) => item !== id));
  }, []);

  const clear = useCallback(() => setSelectedIds([]), []);

  const value = useMemo<CompareContextValue>(
    () => ({
      selectedIds,
      setSelectedIds: setUniqueSelectedIds,
      toggleCollege,
      removeCollege,
      clear,
      isSelected: (id) => selectedIds.includes(id)
    }),
    [clear, removeCollege, selectedIds, setUniqueSelectedIds, toggleCollege]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) throw new Error("useCompare must be used inside CompareProvider");
  return context;
}
