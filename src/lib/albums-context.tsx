"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Album } from "@/data/albums";
import { defaultAlbums } from "@/data/albums";

const STORAGE_KEY = "record-shelf-albums-v1";

function newId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `album-${Date.now()}`;
}

function parseAlbums(raw: string): Album[] | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return parsed as Album[];
  } catch {
    return null;
  }
}

function persist(next: Album[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota */
  }
}

type AlbumsContextValue = {
  albums: Album[];
  hydrated: boolean;
  addAlbum: (draft: Omit<Album, "id">) => void;
  updateAlbum: (album: Album) => void;
  deleteAlbum: (id: string) => void;
  resetToDefaults: () => void;
  getById: (id: string) => Album | undefined;
};

const AlbumsContext = createContext<AlbumsContextValue | null>(null);

export function AlbumsProvider({ children }: { children: ReactNode }) {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      const parsed = parseAlbums(raw);
      if (parsed) {
        setAlbums(parsed);
        setHydrated(true);
        return;
      }
    }
    setAlbums(defaultAlbums);
    setHydrated(true);
  }, []);

  const addAlbum = useCallback((draft: Omit<Album, "id">) => {
    const album: Album = {
      ...draft,
      id: newId(),
      label: draft.label?.trim() ? draft.label.trim() : undefined,
      coverUrl: draft.coverUrl?.trim() || defaultAlbums[0].coverUrl,
    };
    setAlbums((prev) => {
      const next = [...prev, album];
      persist(next);
      return next;
    });
  }, []);

  const updateAlbum = useCallback((album: Album) => {
    const normalized: Album = {
      ...album,
      label: album.label?.trim() ? album.label.trim() : undefined,
      coverUrl: album.coverUrl?.trim() || defaultAlbums[0].coverUrl,
    };
    setAlbums((prev) => {
      const next = prev.map((a) => (a.id === normalized.id ? normalized : a));
      persist(next);
      return next;
    });
  }, []);

  const deleteAlbum = useCallback((id: string) => {
    setAlbums((prev) => {
      const next = prev.filter((a) => a.id !== id);
      persist(next);
      return next;
    });
  }, []);

  const resetToDefaults = useCallback(() => {
    const next = [...defaultAlbums];
    setAlbums(next);
    persist(next);
  }, []);

  const getById = useCallback(
    (id: string) => albums.find((a) => a.id === id),
    [albums],
  );

  const value = useMemo<AlbumsContextValue>(
    () => ({
      albums,
      hydrated,
      addAlbum,
      updateAlbum,
      deleteAlbum,
      resetToDefaults,
      getById,
    }),
    [albums, hydrated, addAlbum, updateAlbum, deleteAlbum, resetToDefaults, getById],
  );

  return <AlbumsContext.Provider value={value}>{children}</AlbumsContext.Provider>;
}

export function useAlbums() {
  const ctx = useContext(AlbumsContext);
  if (!ctx) {
    throw new Error("useAlbums must be used within AlbumsProvider");
  }
  return ctx;
}
