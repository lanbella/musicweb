"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Album } from "@/data/albums";
import { defaultAlbums } from "@/data/albums";

const STORAGE_KEY = "record-shelf-albums-v1";
const ADMIN_SECRET_SESSION_KEY = "album-admin-secret";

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

type SyncError = "auth" | "network" | null;

type AlbumsContextValue = {
  albums: Album[];
  hydrated: boolean;
  /** 已连接 Upstash，保存会同步到云端 */
  cloudEnabled: boolean;
  lastSyncError: SyncError;
  saveAdminSecretAndRetry: (secret: string) => Promise<void>;
  dismissSyncError: () => void;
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
  const [cloudEnabled, setCloudEnabled] = useState(false);
  const [lastSyncError, setLastSyncError] = useState<SyncError>(null);

  const albumsRef = useRef<Album[]>([]);
  useEffect(() => {
    albumsRef.current = albums;
  }, [albums]);

  const cloudRef = useRef(false);
  useEffect(() => {
    cloudRef.current = cloudEnabled;
  }, [cloudEnabled]);

  const syncPut = useCallback(async (next: Album[]): Promise<boolean> => {
    if (!cloudRef.current) return true;
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (typeof window !== "undefined") {
        const secret = sessionStorage.getItem(ADMIN_SECRET_SESSION_KEY);
        if (secret) {
          headers.Authorization = `Bearer ${secret}`;
        }
      }
      const res = await fetch("/api/albums", {
        method: "PUT",
        headers,
        body: JSON.stringify({ albums: next }),
      });
      if (res.status === 401) {
        setLastSyncError("auth");
        return false;
      }
      if (!res.ok) {
        setLastSyncError("network");
        return false;
      }
      setLastSyncError(null);
      return true;
    } catch {
      setLastSyncError("network");
      return false;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const res = await fetch("/api/albums", { cache: "no-store" });
        const data = (await res.json()) as {
          albums?: Album[];
          cloud?: boolean;
        };

        if (cancelled) return;

        if (data.cloud && Array.isArray(data.albums)) {
          setAlbums(data.albums);
          persist(data.albums);
          setCloudEnabled(true);
          setHydrated(true);
          return;
        }

        const raw =
          typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
        if (raw) {
          const parsed = parseAlbums(raw);
          if (parsed) {
            setAlbums(parsed);
            setCloudEnabled(false);
            setHydrated(true);
            return;
          }
        }

        const fallback = Array.isArray(data.albums) ? data.albums : defaultAlbums;
        setAlbums(fallback);
        setCloudEnabled(false);
        setHydrated(true);
      } catch {
        if (cancelled) return;
        const raw =
          typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
        if (raw) {
          const parsed = parseAlbums(raw);
          if (parsed) {
            setAlbums(parsed);
            setCloudEnabled(false);
            setHydrated(true);
            return;
          }
        }
        setAlbums(defaultAlbums);
        setCloudEnabled(false);
        setHydrated(true);
      }
    }

    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  const addAlbum = useCallback(
    (draft: Omit<Album, "id">) => {
      const album: Album = {
        ...draft,
        id: newId(),
        label: draft.label?.trim() ? draft.label.trim() : undefined,
        coverUrl: draft.coverUrl?.trim() || defaultAlbums[0].coverUrl,
      };
      setAlbums((prev) => {
        const next = [...prev, album];
        persist(next);
        void syncPut(next);
        return next;
      });
    },
    [syncPut],
  );

  const updateAlbum = useCallback(
    (album: Album) => {
      const normalized: Album = {
        ...album,
        label: album.label?.trim() ? album.label.trim() : undefined,
        coverUrl: album.coverUrl?.trim() || defaultAlbums[0].coverUrl,
      };
      setAlbums((prev) => {
        const next = prev.map((a) => (a.id === normalized.id ? normalized : a));
        persist(next);
        void syncPut(next);
        return next;
      });
    },
    [syncPut],
  );

  const deleteAlbum = useCallback(
    (id: string) => {
      setAlbums((prev) => {
        const next = prev.filter((a) => a.id !== id);
        persist(next);
        void syncPut(next);
        return next;
      });
    },
    [syncPut],
  );

  const resetToDefaults = useCallback(() => {
    const next = [...defaultAlbums];
    setAlbums(next);
    persist(next);
    void syncPut(next);
  }, [syncPut]);

  const saveAdminSecretAndRetry = useCallback(
    async (secret: string) => {
      const trimmed = secret.trim();
      if (typeof window !== "undefined") {
        sessionStorage.setItem(ADMIN_SECRET_SESSION_KEY, trimmed);
      }
      await syncPut(albumsRef.current);
    },
    [syncPut],
  );

  const dismissSyncError = useCallback(() => {
    setLastSyncError(null);
  }, []);

  const getById = useCallback(
    (id: string) => albums.find((a) => a.id === id),
    [albums],
  );

  const value = useMemo<AlbumsContextValue>(
    () => ({
      albums,
      hydrated,
      cloudEnabled,
      lastSyncError,
      saveAdminSecretAndRetry,
      dismissSyncError,
      addAlbum,
      updateAlbum,
      deleteAlbum,
      resetToDefaults,
      getById,
    }),
    [
      albums,
      hydrated,
      cloudEnabled,
      lastSyncError,
      saveAdminSecretAndRetry,
      dismissSyncError,
      addAlbum,
      updateAlbum,
      deleteAlbum,
      resetToDefaults,
      getById,
    ],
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
