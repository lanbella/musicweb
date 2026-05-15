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

function readAdminSecret(): string | null {
  if (typeof window === "undefined") return null;
  const s = sessionStorage.getItem(ADMIN_SECRET_SESSION_KEY);
  return s?.trim() ? s.trim() : null;
}

type SyncError = "auth" | "network" | "admin_not_configured" | null;

type AlbumsContextValue = {
  albums: Album[];
  hydrated: boolean;
  cloudEnabled: boolean;
  /** 云端模式下为 true：访客只读，需管理员登录才能改 */
  adminRequired: boolean;
  isAdmin: boolean;
  canEdit: boolean;
  lastSyncError: SyncError;
  loginAsAdmin: (secret: string) => Promise<boolean>;
  logoutAdmin: () => void;
  saveAdminSecretAndRetry: (secret: string) => Promise<boolean>;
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
  const [adminRequired, setAdminRequired] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [lastSyncError, setLastSyncError] = useState<SyncError>(null);

  const albumsRef = useRef<Album[]>([]);
  useEffect(() => {
    albumsRef.current = albums;
  }, [albums]);

  const cloudRef = useRef(false);
  useEffect(() => {
    cloudRef.current = cloudEnabled;
  }, [cloudEnabled]);

  const adminRequiredRef = useRef(false);
  useEffect(() => {
    adminRequiredRef.current = adminRequired;
  }, [adminRequired]);

  const isAdminRef = useRef(false);
  useEffect(() => {
    isAdminRef.current = isAdmin;
  }, [isAdmin]);

  const authHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const secret = readAdminSecret();
    if (secret) {
      headers.Authorization = `Bearer ${secret}`;
    }
    return headers;
  }, []);

  const syncPut = useCallback(async (next: Album[]): Promise<boolean> => {
    if (!cloudRef.current) return true;
    if (adminRequiredRef.current && !isAdminRef.current) {
      setLastSyncError("auth");
      return false;
    }
    try {
      const res = await fetch("/api/albums", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ albums: next }),
      });
      if (res.status === 401) {
        setLastSyncError("auth");
        setIsAdmin(false);
        if (typeof window !== "undefined") {
          sessionStorage.removeItem(ADMIN_SECRET_SESSION_KEY);
        }
        return false;
      }
      if (res.status === 503) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (data.error === "ADMIN_NOT_CONFIGURED") {
          setLastSyncError("admin_not_configured");
        } else {
          setLastSyncError("network");
        }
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
  }, [authHeaders]);

  const verifyAdminSecret = useCallback(async (secret: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/albums/verify", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secret.trim()}`,
        },
      });
      return res.ok;
    } catch {
      return false;
    }
  }, []);

  const loginAsAdmin = useCallback(
    async (secret: string): Promise<boolean> => {
      const trimmed = secret.trim();
      if (!trimmed) return false;

      if (cloudRef.current || adminRequiredRef.current) {
        const ok = await verifyAdminSecret(trimmed);
        if (!ok) return false;
      }

      if (typeof window !== "undefined") {
        sessionStorage.setItem(ADMIN_SECRET_SESSION_KEY, trimmed);
      }
      setIsAdmin(true);
      setLastSyncError(null);
      return true;
    },
    [verifyAdminSecret],
  );

  const logoutAdmin = useCallback(() => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(ADMIN_SECRET_SESSION_KEY);
    }
    setIsAdmin(false);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const res = await fetch("/api/albums", { cache: "no-store" });
        const data = (await res.json()) as {
          albums?: Album[];
          cloud?: boolean;
          adminRequired?: boolean;
        };

        if (cancelled) return;

        const cloud = Boolean(data.cloud);
        const requireAdmin = Boolean(data.adminRequired);
        setCloudEnabled(cloud);
        setAdminRequired(requireAdmin);

        if (cloud && Array.isArray(data.albums)) {
          setAlbums(data.albums);
          persist(data.albums);
          setHydrated(true);

          const stored = readAdminSecret();
          if (stored) {
            const ok = await verifyAdminSecret(stored);
            if (!cancelled) setIsAdmin(ok);
            if (!ok && typeof window !== "undefined") {
              sessionStorage.removeItem(ADMIN_SECRET_SESSION_KEY);
            }
          }
          return;
        }

        const raw =
          typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
        if (raw) {
          const parsed = parseAlbums(raw);
          if (parsed) {
            setAlbums(parsed);
            setHydrated(true);
            return;
          }
        }

        const fallback = Array.isArray(data.albums) ? data.albums : defaultAlbums;
        setAlbums(fallback);
        setHydrated(true);
      } catch {
        if (cancelled) return;
        const raw =
          typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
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
      }
    }

    void init();
    return () => {
      cancelled = true;
    };
  }, [verifyAdminSecret]);

  const canEdit = !adminRequired || isAdmin;

  const addAlbum = useCallback(
    (draft: Omit<Album, "id">) => {
      if (!canEdit && adminRequired) return;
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
    [canEdit, adminRequired, syncPut],
  );

  const updateAlbum = useCallback(
    (album: Album) => {
      if (!canEdit && adminRequired) return;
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
    [canEdit, adminRequired, syncPut],
  );

  const deleteAlbum = useCallback(
    (id: string) => {
      if (!canEdit && adminRequired) return;
      setAlbums((prev) => {
        const next = prev.filter((a) => a.id !== id);
        persist(next);
        void syncPut(next);
        return next;
      });
    },
    [canEdit, adminRequired, syncPut],
  );

  const resetToDefaults = useCallback(() => {
    if (!canEdit && adminRequired) return;
    const next = [...defaultAlbums];
    setAlbums(next);
    persist(next);
    void syncPut(next);
  }, [canEdit, adminRequired, syncPut]);

  const saveAdminSecretAndRetry = useCallback(
    async (secret: string): Promise<boolean> => {
      const ok = await loginAsAdmin(secret);
      if (!ok) return false;
      return syncPut(albumsRef.current);
    },
    [loginAsAdmin, syncPut],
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
      adminRequired,
      isAdmin,
      canEdit,
      lastSyncError,
      loginAsAdmin,
      logoutAdmin,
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
      adminRequired,
      isAdmin,
      canEdit,
      lastSyncError,
      loginAsAdmin,
      logoutAdmin,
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
