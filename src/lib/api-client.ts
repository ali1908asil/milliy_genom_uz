"use client";
// Typed fetch wrappers for API routes
import { useApp } from "./store";

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `So'rov xatosi (${res.status})`;
    try {
      const data = await res.json();
      msg = data.error || msg;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  async get<T>(path: string): Promise<T> {
    const res = await fetch(path, { method: "GET" });
    return handle<T>(res);
  },
  async post<T>(path: string, body?: unknown): Promise<T> {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    return handle<T>(res);
  },
  async put<T>(path: string, body?: unknown): Promise<T> {
    const res = await fetch(path, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    return handle<T>(res);
  },
  async del<T>(path: string): Promise<T> {
    const res = await fetch(path, { method: "DELETE" });
    return handle<T>(res);
  },
  async upload<T>(path: string, formData: FormData): Promise<T> {
    const res = await fetch(path, { method: "POST", body: formData });
    return handle<T>(res);
  },
};

// Session bootstrap — called once on app mount
export async function bootstrapSession() {
  try {
    const s = await api.get<{ session: import("@/lib/types").SessionUser | null }>(
      "/api/auth/me"
    );
    useApp.getState().setSession(s.session);
    if (s.session) {
      // don't auto-redirect on bootstrap — keep landing visible
    }
    useApp.getState().setBootstrapped(true);
  } catch {
    useApp.getState().setBootstrapped(true);
  }
}
