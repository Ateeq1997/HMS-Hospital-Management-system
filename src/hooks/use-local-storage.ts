"use client";

import { useEffect, useState } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const canUseStorage = typeof window !== "undefined";
  const [ready] = useState(canUseStorage);
  const [value, setValue] = useState<T>(() => {
    if (!canUseStorage) {
      return initialValue;
    }
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    if (!ready) {
      return;
    }
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, ready, value]);

  return { value, setValue, ready };
}
